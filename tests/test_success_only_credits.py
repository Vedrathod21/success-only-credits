"""
SUCCESS-ONLY CREDITS — Verification Test Suite
Cloud Dynasty Ω — SOABI MVP

Critical acceptance targets:
- Zero final charges for definitively failed jobs
- Zero duplicate credit charges
- 100% deterministic schema detection on test suite
- 100% reservation reconciliation
- Financial consistency
"""

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import (
    GenerationJob, LedgerEntry, CreditReservation, Wallet,
    JobStatus, ReservationStatus, LedgerEntryType, QualityDecision, new_id
)
from app.credit_engine import CreditEngine, InsufficientCreditsError
from app.job_service import JobService
from app.quality_engine import evaluate_output, QualityEngine
from app.provider import MockAIProvider, ProviderScenario


# ---------------------------------------------------------------------------
# Quality Engine Unit Tests
# ---------------------------------------------------------------------------

class TestQualityEngine:
    def test_valid_output_passes(self):
        output = {
            "title": "Valid Report",
            "summary": "This is a sufficiently long summary for the product report.",
            "features": ["A", "B"],
            "status": "ready",
        }
        decision, report = evaluate_output(output)
        assert decision == QualityDecision.PASSED
        assert report["score"] == 1.0
        assert report["failure_reason"] is None

    def test_empty_output_fails(self):
        decision, report = evaluate_output(None)
        assert decision == QualityDecision.FAILED
        assert report["failure_reason"] == "empty_output"

    def test_invalid_json_string_fails(self):
        decision, report = evaluate_output("not json {{{")
        assert decision == QualityDecision.FAILED
        assert report["failure_reason"] == "unparseable_output"

    def test_missing_required_fields_fails(self):
        output = {"title": "Only title"}
        decision, report = evaluate_output(output)
        assert decision == QualityDecision.FAILED
        assert report["failure_reason"] == "schema_validation_failed"

    def test_incomplete_features_fails(self):
        output = {
            "title": "Partial",
            "summary": "Short",
            "features": [],
            "status": "draft",
        }
        decision, report = evaluate_output(output)
        assert decision == QualityDecision.FAILED


# ---------------------------------------------------------------------------
# Credit Engine Tests
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
class TestCreditEngine:
    async def test_reserve_and_commit(self, session: AsyncSession, user_with_credits):
        user, wallet = user_with_credits
        engine = CreditEngine(session)
        job_id = new_id()

        reservation = await engine.reserve_credits(
            user_id=user.id, job_id=job_id, amount=50.0, idempotency_key=f"r:{job_id}"
        )
        await session.commit()

        bal = await engine.get_balance(user.id)
        assert bal["available_credits"] == 950.0
        assert bal["reserved_credits"] == 50.0

        _, charged = await engine.commit_reservation(job_id=job_id, idempotency_key=f"c:{job_id}")
        await session.commit()
        assert charged == 50.0

        bal = await engine.get_balance(user.id)
        assert bal["available_credits"] == 950.0
        assert bal["reserved_credits"] == 0.0

    async def test_reserve_and_release(self, session: AsyncSession, user_with_credits):
        user, wallet = user_with_credits
        engine = CreditEngine(session)
        job_id = new_id()

        await engine.reserve_credits(
            user_id=user.id, job_id=job_id, amount=30.0, idempotency_key=f"r:{job_id}"
        )
        await session.commit()

        await engine.release_reservation(job_id=job_id, reason="test_fail", idempotency_key=f"rel:{job_id}")
        await session.commit()

        bal = await engine.get_balance(user.id)
        assert bal["available_credits"] == 1000.0
        assert bal["reserved_credits"] == 0.0

    async def test_insufficient_credits(self, session: AsyncSession, user_with_credits):
        user, _ = user_with_credits
        engine = CreditEngine(session)
        with pytest.raises(InsufficientCreditsError):
            await engine.reserve_credits(
                user_id=user.id, job_id=new_id(), amount=5000.0
            )

    async def test_idempotent_release(self, session: AsyncSession, user_with_credits):
        user, _ = user_with_credits
        engine = CreditEngine(session)
        job_id = new_id()
        await engine.reserve_credits(user_id=user.id, job_id=job_id, amount=10.0)
        await session.commit()
        await engine.release_reservation(job_id=job_id)
        await session.commit()
        # Second release should be idempotent
        res = await engine.release_reservation(job_id=job_id)
        assert res.status == ReservationStatus.RELEASED


# ---------------------------------------------------------------------------
# End-to-End Job Pipeline Tests (Critical Acceptance)
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
class TestJobPipeline:
    async def test_A_valid_output_charges(self, session: AsyncSession, user_with_credits):
        """TEST A: VALID OUTPUT → credits charged"""
        user, _ = user_with_credits
        service = JobService(session)

        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "Product report"},
            reservation_credits=25.0,
            force_scenario=ProviderScenario.SUCCESS.value,
        )
        await session.commit()

        assert job.status == JobStatus.SUCCEEDED
        assert job.quality_decision == QualityDecision.PASSED
        assert job.charged_credits == 25.0
        assert job.released_credits == 0.0

        engine = CreditEngine(session)
        bal = await engine.get_balance(user.id)
        assert bal["available_credits"] == 975.0
        assert bal["reserved_credits"] == 0.0

    async def test_B_invalid_output_releases(self, session: AsyncSession, user_with_credits):
        """TEST B: INVALID OUTPUT → zero final charge, credits released"""
        user, _ = user_with_credits
        service = JobService(session)

        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "Bad output"},
            reservation_credits=40.0,
            force_scenario=ProviderScenario.MISSING_FIELDS.value,
        )
        await session.commit()

        assert job.status == JobStatus.FAILED
        assert job.quality_decision == QualityDecision.FAILED
        assert job.charged_credits == 0.0
        assert job.released_credits == 40.0

        engine = CreditEngine(session)
        bal = await engine.get_balance(user.id)
        assert bal["available_credits"] == 1000.0  # fully restored
        assert bal["reserved_credits"] == 0.0

    async def test_C_empty_output_releases(self, session: AsyncSession, user_with_credits):
        user, _ = user_with_credits
        service = JobService(session)
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "empty"},
            reservation_credits=15.0,
            force_scenario=ProviderScenario.EMPTY.value,
        )
        await session.commit()
        assert job.status == JobStatus.FAILED
        assert job.charged_credits == 0.0
        assert job.released_credits == 15.0

    async def test_D_invalid_json_releases(self, session: AsyncSession, user_with_credits):
        user, _ = user_with_credits
        service = JobService(session)
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "bad json"},
            reservation_credits=20.0,
            force_scenario=ProviderScenario.INVALID_JSON.value,
        )
        await session.commit()
        assert job.status == JobStatus.FAILED
        assert job.charged_credits == 0.0
        assert job.released_credits == 20.0

    async def test_E_provider_error_releases(self, session: AsyncSession, user_with_credits):
        user, _ = user_with_credits
        service = JobService(session)
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "error"},
            reservation_credits=10.0,
            force_scenario=ProviderScenario.ERROR.value,
        )
        await session.commit()
        assert job.status == JobStatus.FAILED
        assert job.charged_credits == 0.0
        assert job.released_credits == 10.0

    async def test_F_timeout_stays_pending_no_premature_settlement(
        self, session: AsyncSession, user_with_credits
    ):
        """TEST C (blueprint): TIMEOUT → no premature charge or release"""
        user, _ = user_with_credits
        service = JobService(session)

        # Use short timeout via config is hard; instead we rely on mock TIMEOUT
        # which sleeps past timeout. For unit speed we accept the pending state.
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "timeout"},
            reservation_credits=50.0,
            force_scenario=ProviderScenario.TIMEOUT.value,
        )
        await session.commit()

        assert job.status == JobStatus.PROVIDER_PENDING
        assert job.charged_credits == 0.0
        assert job.released_credits == 0.0  # still reserved

        engine = CreditEngine(session)
        bal = await engine.get_balance(user.id)
        assert bal["available_credits"] == 950.0
        assert bal["reserved_credits"] == 50.0

        # Reconcile
        job = await service.reconcile_pending(job.id)
        await session.commit()
        assert job.status == JobStatus.FAILED
        assert job.released_credits == 50.0
        bal = await engine.get_balance(user.id)
        assert bal["available_credits"] == 1000.0
        assert bal["reserved_credits"] == 0.0

    async def test_G_infra_cost_recorded_even_on_failure(
        self, session: AsyncSession, user_with_credits
    ):
        """Zero user charge ≠ zero infra cost"""
        user, _ = user_with_credits
        service = JobService(session)
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "fail"},
            reservation_credits=10.0,
            force_scenario=ProviderScenario.MISSING_FIELDS.value,
        )
        await session.commit()

        result = await session.execute(
            select(LedgerEntry).where(
                LedgerEntry.job_id == job.id,
                LedgerEntry.entry_type == LedgerEntryType.PROVIDER_COST,
            )
        )
        costs = result.scalars().all()
        assert len(costs) >= 1
        assert costs[0].amount > 0

    async def test_H_idempotency_no_duplicate_charge(
        self, session: AsyncSession, user_with_credits
    ):
        user, _ = user_with_credits
        service = JobService(session)
        idem = f"idem-{new_id()}"

        job1 = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "idem"},
            reservation_credits=30.0,
            force_scenario=ProviderScenario.SUCCESS.value,
            idempotency_key=idem,
        )
        await session.commit()

        job2 = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "idem"},
            reservation_credits=30.0,
            force_scenario=ProviderScenario.SUCCESS.value,
            idempotency_key=idem,
        )
        await session.commit()

        assert job1.id == job2.id
        engine = CreditEngine(session)
        bal = await engine.get_balance(user.id)
        # Only charged once
        assert bal["available_credits"] == 970.0

    async def test_I_ledger_entries_immutable_and_complete(
        self, session: AsyncSession, user_with_credits
    ):
        user, _ = user_with_credits
        service = JobService(session)
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "ledger"},
            reservation_credits=12.0,
            force_scenario=ProviderScenario.SUCCESS.value,
        )
        await session.commit()

        result = await session.execute(
            select(LedgerEntry).where(LedgerEntry.job_id == job.id)
        )
        entries = result.scalars().all()
        types = {e.entry_type for e in entries}
        assert LedgerEntryType.RESERVE in types
        assert LedgerEntryType.COMMIT in types
        assert LedgerEntryType.PROVIDER_COST in types


# ---------------------------------------------------------------------------
# Financial Consistency Invariant
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_financial_invariant_available_plus_reserved(
    session: AsyncSession, user_with_credits
):
    """At any settled state, available + reserved should equal initial minus net charged."""
    user, wallet = user_with_credits
    initial = 1000.0
    service = JobService(session)

    # One success, one failure
    await service.create_and_run_job(
        user_id=user.id,
        input_payload={"prompt": "ok"},
        reservation_credits=100.0,
        force_scenario=ProviderScenario.SUCCESS.value,
    )
    await service.create_and_run_job(
        user_id=user.id,
        input_payload={"prompt": "bad"},
        reservation_credits=50.0,
        force_scenario=ProviderScenario.MISSING_FIELDS.value,
    )
    await session.commit()

    engine = CreditEngine(session)
    bal = await engine.get_balance(user.id)
    # 100 charged, 50 released → available = 900, reserved = 0
    assert bal["available_credits"] == 900.0
    assert bal["reserved_credits"] == 0.0
    assert bal["total_credits"] == 900.0
