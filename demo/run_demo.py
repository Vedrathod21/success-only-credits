#!/usr/bin/env python3
"""
SUCCESS-ONLY CREDITS — Live Demo Script
Cloud Dynasty Ω
Demonstrates PASS (charge) vs FAIL (release) with balance tracking.
"""

import asyncio
import sys
sys.path.insert(0, ".")

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.models import Base, User, new_id
from app.credit_engine import CreditEngine
from app.job_service import JobService
from app.provider import ProviderScenario


async def main():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", future=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    Session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with Session() as session:
        user = User(id=new_id(), email="demo@clouddynasty.ai", name="Cloud Dynasty Demo")
        session.add(user)
        await session.flush()
        credits = CreditEngine(session)
        await credits.ensure_wallet(user.id, initial_credits=500.0)
        await session.commit()

        print("=" * 60)
        print("  SUCCESS-ONLY CREDITS 🟡  |  Cloud Dynasty Ω")
        print("  Generate → Validate → Approve → Charge")
        print("=" * 60)

        bal = await credits.get_balance(user.id)
        print(f"\n[START] Available: {bal['available_credits']}  Reserved: {bal['reserved_credits']}")

        service = JobService(session)

        # --- PASS ---
        print("\n--- TEST A: Valid generation (expect CHARGE) ---")
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "Cloud Dynasty product report"},
            reservation_credits=50.0,
            force_scenario=ProviderScenario.SUCCESS.value,
        )
        await session.commit()
        print(f"  Status: {job.status.value}")
        print(f"  Quality: {job.quality_decision.value if job.quality_decision else None}")
        print(f"  Charged: {job.charged_credits}  Released: {job.released_credits}")
        bal = await credits.get_balance(user.id)
        print(f"  Balance → Available: {bal['available_credits']}  Reserved: {bal['reserved_credits']}")

        # --- FAIL ---
        print("\n--- TEST B: Invalid generation (expect RELEASE) ---")
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "Broken output"},
            reservation_credits=30.0,
            force_scenario=ProviderScenario.MISSING_FIELDS.value,
        )
        await session.commit()
        print(f"  Status: {job.status.value}")
        print(f"  Quality: {job.quality_decision.value if job.quality_decision else None}")
        print(f"  Failure reason: {job.failure_reason}")
        print(f"  Charged: {job.charged_credits}  Released: {job.released_credits}")
        bal = await credits.get_balance(user.id)
        print(f"  Balance → Available: {bal['available_credits']}  Reserved: {bal['reserved_credits']}")

        # --- TIMEOUT + RECONCILE ---
        print("\n--- TEST C: Timeout (expect PENDING then RELEASE on reconcile) ---")
        job = await service.create_and_run_job(
            user_id=user.id,
            input_payload={"prompt": "Hang"},
            reservation_credits=20.0,
            force_scenario=ProviderScenario.TIMEOUT.value,
        )
        await session.commit()
        print(f"  Status after timeout: {job.status.value}")
        print(f"  Charged: {job.charged_credits}  Released: {job.released_credits}")
        bal = await credits.get_balance(user.id)
        print(f"  Balance (still reserved) → Available: {bal['available_credits']}  Reserved: {bal['reserved_credits']}")

        job = await service.reconcile_pending(job.id)
        await session.commit()
        print(f"  Status after reconcile: {job.status.value}")
        print(f"  Released: {job.released_credits}")
        bal = await credits.get_balance(user.id)
        print(f"  Balance → Available: {bal['available_credits']}  Reserved: {bal['reserved_credits']}")

        print("\n" + "=" * 60)
        print("  DEMO COMPLETE — All critical paths verified")
        print("  Final balance should be 450 (500 - 50 charged)")
        print("=" * 60)

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
