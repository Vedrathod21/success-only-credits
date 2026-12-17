"""
Generation Job Orchestrator
Cloud Dynasty Ω — SOABI

Implements the full state machine:
CREATED → CREDITS_RESERVED → GENERATION_RUNNING → OUTPUT_RECEIVED
→ QUALITY_CHECKING → (PASS → CHARGE_COMMITTED → SUCCEEDED)
                  → (FAIL → CREDITS_RELEASED → FAILED)
"""

from __future__ import annotations

from typing import Any, Dict, Optional
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import (
    GenerationJob, QualityEvaluation, User, JobStatus, QualityDecision,
    LedgerEntryType, utcnow, new_id, AuditLog
)
from app.credit_engine import CreditEngine, InsufficientCreditsError
from app.quality_engine import evaluate_output
from app.provider import get_provider
from app.config import settings


class JobServiceError(Exception):
    pass


class JobService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.credits = CreditEngine(session)

    async def _audit(self, entity_type: str, entity_id: str, action: str, details: dict = None):
        log = AuditLog(
            entity_type=entity_type,
            entity_id=entity_id,
            action=action,
            details=details or {},
        )
        self.session.add(log)

    async def create_and_run_job(
        self,
        *,
        user_id: str,
        input_payload: Dict[str, Any],
        reservation_credits: float,
        provider: str = "mock",
        model: str = "mock-structured",
        task_type: str = "structured_text",
        acceptance_policy: Optional[Dict[str, Any]] = None,
        project_id: Optional[str] = None,
        idempotency_key: Optional[str] = None,
        force_scenario: Optional[str] = None,
    ) -> GenerationJob:
        """
        Full pipeline: reserve → generate → validate → settle.
        For MVP this runs synchronously (in production: Temporal / queue).
        """
        idem = idempotency_key or f"job:{uuid4().hex}"

        # Idempotency check
        result = await self.session.execute(
            select(GenerationJob).where(GenerationJob.idempotency_key == idem)
        )
        existing_job = result.scalar_one_or_none()
        if existing_job:
            return existing_job

        if force_scenario:
            input_payload = {**input_payload, "_scenario": force_scenario}

        job = GenerationJob(
            id=new_id(),
            user_id=user_id,
            project_id=project_id,
            provider=provider,
            model=model,
            task_type=task_type,
            input_payload=input_payload,
            acceptance_policy=acceptance_policy or {"schema_valid": True, "minimum_completeness": 1.0},
            status=JobStatus.CREATED,
            reserved_credits=0.0,
            charged_credits=0.0,
            released_credits=0.0,
            idempotency_key=idem,
        )
        self.session.add(job)
        await self.session.flush()
        await self._audit("job", job.id, "created")

        # Step 1: Reserve credits
        try:
            reservation = await self.credits.reserve_credits(
                user_id=user_id,
                job_id=job.id,
                amount=reservation_credits,
                idempotency_key=f"reserve:{job.id}",
            )
            job.status = JobStatus.CREDITS_RESERVED
            job.reserved_credits = reservation.amount
            await self._audit("job", job.id, "credits_reserved", {"amount": reservation.amount})
        except InsufficientCreditsError as e:
            job.status = JobStatus.FAILED
            job.failure_reason = str(e)
            await self.session.flush()
            raise

        # Step 2: Call provider
        job.status = JobStatus.GENERATION_RUNNING
        job.attempt_count += 1
        await self.session.flush()

        provider_client = get_provider(provider)
        try:
            response = await provider_client.generate(
                model=model,
                input_payload=input_payload,
                timeout_seconds=settings.provider_timeout_seconds,
            )
        except Exception as e:
            # Unexpected exception → treat as failure, release credits
            job.status = JobStatus.FAILED
            job.failure_reason = f"provider_exception: {e}"
            await self.credits.release_reservation(job_id=job.id, reason="provider_exception")
            job.released_credits = job.reserved_credits
            await self.credits.record_infra_cost(
                job_id=job.id,
                amount=0.5,
                cost_type=LedgerEntryType.PROVIDER_COST,
                description="Exception cost",
            )
            await self.session.flush()
            return job

        if response.timed_out:
            job.status = JobStatus.PROVIDER_PENDING
            job.failure_reason = "provider_timeout"
            job.provider_request_id = response.request_id
            # Do NOT release or charge yet — reconciliation required
            await self._audit("job", job.id, "provider_timeout", {"request_id": response.request_id})
            await self.session.flush()
            return job

        job.provider_request_id = response.request_id
        job.output_payload = response.output if isinstance(response.output, dict) else {"raw": response.output}
        job.status = JobStatus.OUTPUT_RECEIVED

        # Always record infra cost (even on failure)
        await self.credits.record_infra_cost(
            job_id=job.id,
            amount=response.cost,
            cost_type=LedgerEntryType.PROVIDER_COST,
            description=f"Provider cost for {response.request_id}",
            idempotency_key=f"provider_cost:{job.id}",
        )

        if not response.success:
            job.status = JobStatus.FAILED
            job.failure_reason = response.error or "provider_error"
            await self.credits.release_reservation(job_id=job.id, reason=job.failure_reason)
            job.released_credits = job.reserved_credits
            await self.session.flush()
            return job

        # Step 3: Quality validation
        job.status = JobStatus.QUALITY_CHECKING
        await self.session.flush()

        decision, report = evaluate_output(
            output=response.output,
            task_type=task_type,
            acceptance_policy=job.acceptance_policy,
        )

        evaluation = QualityEvaluation(
            id=new_id(),
            job_id=job.id,
            decision=decision,
            score=report.get("score"),
            report=report,
            evaluator="schema_validator_v1",
        )
        self.session.add(evaluation)
        job.quality_decision = decision
        job.quality_report = report

        if decision == QualityDecision.PASSED:
            job.status = JobStatus.QUALITY_PASSED
            _, charged = await self.credits.commit_reservation(
                job_id=job.id,
                idempotency_key=f"commit:{job.id}",
            )
            job.charged_credits = charged
            job.status = JobStatus.CHARGE_COMMITTED
            job.status = JobStatus.SUCCEEDED
            job.completed_at = utcnow()
            await self._audit("job", job.id, "succeeded", {"charged": charged})
        else:
            job.status = JobStatus.QUALITY_FAILED
            job.failure_reason = report.get("failure_reason", "quality_failed")
            await self.credits.release_reservation(
                job_id=job.id,
                reason=job.failure_reason,
                idempotency_key=f"release:{job.id}",
            )
            job.released_credits = job.reserved_credits
            job.status = JobStatus.FAILED
            job.completed_at = utcnow()
            await self._audit("job", job.id, "failed", {"reason": job.failure_reason})

        await self.session.flush()
        return job

    async def get_job(self, job_id: str) -> Optional[GenerationJob]:
        result = await self.session.execute(
            select(GenerationJob)
            .where(GenerationJob.id == job_id)
            .options(selectinload(GenerationJob.evaluations))
        )
        return result.scalar_one_or_none()

    async def reconcile_pending(self, job_id: str, force_fail: bool = True) -> GenerationJob:
        """
        Resolve PROVIDER_PENDING jobs.
        MVP: if force_fail, release credits. Production would query provider status.
        """
        job = await self.get_job(job_id)
        if not job or job.status != JobStatus.PROVIDER_PENDING:
            raise JobServiceError("Job is not in PROVIDER_PENDING state")

        if force_fail:
            await self.credits.release_reservation(job_id=job.id, reason="reconciled_timeout")
            job.released_credits = job.reserved_credits
            job.status = JobStatus.FAILED
            job.failure_reason = "reconciled_as_failed_timeout"
            job.completed_at = utcnow()
            await self._audit("job", job.id, "reconciled_failed")
        await self.session.flush()
        return job
