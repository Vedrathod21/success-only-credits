"""
SUCCESS-ONLY CREDITS API
Cloud Dynasty Ω — SOABI MVP v1.0

Philosophy: Generate → Validate → Approve → Charge
NO QUALITY APPROVAL = NO FINAL USER CREDIT CHARGE
"""

from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.config import settings
from app.database import init_db, AsyncSessionLocal, get_session
from app.models import User, Wallet, new_id
from app.schemas import (
    CreateUserRequest, UserResponse, GenerationRequest, GenerationResponse,
    BalanceResponse, HealthResponse
)
from app.job_service import JobService, JobServiceError
from app.credit_engine import CreditEngine, InsufficientCreditsError


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="SUCCESS-ONLY CREDITS API",
    description=(
        "Cloud Dynasty Ω — Quality-Gated AI Billing Infrastructure (SOABI)\n\n"
        "Core Principle: Users are charged only when AI output passes quality validation.\n"
        "Failed, incomplete, or invalid generations release reserved credits automatically."
    ),
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------

@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        status="ok",
        product=settings.app_name,
        brand=settings.brand,
        version=settings.app_version,
        philosophy="Generate → Validate → Approve → Charge",
    )


# ---------------------------------------------------------------------------
# Users & Wallets
# ---------------------------------------------------------------------------

@app.post("/v1/users", response_model=UserResponse)
async def create_user(req: CreateUserRequest, session: AsyncSession = Depends(get_session)):
    existing = await session.execute(select(User).where(User.email == req.email))
    if existing.scalar_one_or_none():
        raise HTTPException(400, "User already exists")

    user = User(id=new_id(), email=req.email, name=req.name)
    session.add(user)
    await session.flush()

    credits = CreditEngine(session)
    wallet = await credits.ensure_wallet(user.id, initial_credits=req.initial_credits)
    await session.commit()

    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        available_credits=wallet.available_credits,
        reserved_credits=wallet.reserved_credits,
    )


@app.get("/v1/credits/balance", response_model=BalanceResponse)
async def get_balance(user_id: str, session: AsyncSession = Depends(get_session)):
    credits = CreditEngine(session)
    try:
        bal = await credits.get_balance(user_id)
        return BalanceResponse(**bal)
    except Exception as e:
        raise HTTPException(404, str(e))


# ---------------------------------------------------------------------------
# Generations (core)
# ---------------------------------------------------------------------------

@app.post("/v1/generations", response_model=GenerationResponse)
async def create_generation(req: GenerationRequest, user_id: str, session: AsyncSession = Depends(get_session)):
    reservation = float(req.billing.get("reservation_credits", 10.0))
    service = JobService(session)

    try:
        job = await service.create_and_run_job(
            user_id=user_id,
            input_payload=req.input,
            reservation_credits=reservation,
            provider=req.provider,
            model=req.model,
            task_type=req.task_type,
            acceptance_policy=req.acceptance_policy,
            project_id=req.project_id,
            idempotency_key=req.idempotency_key,
            force_scenario=req.force_scenario,
        )
        await session.commit()
    except InsufficientCreditsError as e:
        await session.rollback()
        raise HTTPException(402, str(e))
    except Exception as e:
        await session.rollback()
        raise HTTPException(500, f"Internal error: {e}")

    return GenerationResponse(
        job_id=job.id,
        status=job.status.value,
        quality_status=job.quality_decision.value if job.quality_decision else None,
        credits_reserved=job.reserved_credits,
        credits_charged=job.charged_credits,
        credits_released=job.released_credits,
        failure_reason=job.failure_reason,
        output=job.output_payload,
        quality_report=job.quality_report,
        provider_request_id=job.provider_request_id,
        created_at=job.created_at,
        completed_at=job.completed_at,
    )


@app.get("/v1/generations/{job_id}", response_model=GenerationResponse)
async def get_generation(job_id: str, session: AsyncSession = Depends(get_session)):
    service = JobService(session)
    job = await service.get_job(job_id)
    if not job:
        raise HTTPException(404, "Job not found")

    return GenerationResponse(
        job_id=job.id,
        status=job.status.value,
        quality_status=job.quality_decision.value if job.quality_decision else None,
        credits_reserved=job.reserved_credits,
        credits_charged=job.charged_credits,
        credits_released=job.released_credits,
        failure_reason=job.failure_reason,
        output=job.output_payload,
        quality_report=job.quality_report,
        provider_request_id=job.provider_request_id,
        created_at=job.created_at,
        completed_at=job.completed_at,
    )


@app.post("/v1/generations/{job_id}/reconcile", response_model=GenerationResponse)
async def reconcile_generation(job_id: str, session: AsyncSession = Depends(get_session)):
    service = JobService(session)
    try:
        job = await service.reconcile_pending(job_id)
        await session.commit()
    except JobServiceError as e:
        raise HTTPException(400, str(e))

    return GenerationResponse(
        job_id=job.id,
        status=job.status.value,
        quality_status=job.quality_decision.value if job.quality_decision else None,
        credits_reserved=job.reserved_credits,
        credits_charged=job.charged_credits,
        credits_released=job.released_credits,
        failure_reason=job.failure_reason,
        output=job.output_payload,
        quality_report=job.quality_report,
        provider_request_id=job.provider_request_id,
        created_at=job.created_at,
        completed_at=job.completed_at,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
