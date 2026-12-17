"""
Success-Only Credit Engine
Cloud Dynasty Ω — SOABI Core

Rules:
1. Never final-charge before quality gate passes.
2. Never release while provider outcome may still be billable.
3. Immutable ledger + compensating entries only.
4. Idempotency keys on every financial mutation.
5. Optimistic concurrency on wallet balances.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Optional, Tuple
from uuid import uuid4

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import (
    Wallet, CreditReservation, LedgerEntry, GenerationJob,
    ReservationStatus, LedgerEntryType, JobStatus, utcnow, new_id
)
from app.config import settings


class CreditEngineError(Exception):
    """Base exception for credit operations."""
    pass


class InsufficientCreditsError(CreditEngineError):
    pass


class ReservationNotFoundError(CreditEngineError):
    pass


class InvalidStateError(CreditEngineError):
    pass


class ConcurrentModificationError(CreditEngineError):
    pass


class CreditEngine:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_wallet(self, user_id: str) -> Wallet:
        result = await self.session.execute(
            select(Wallet).where(Wallet.user_id == user_id)
        )
        wallet = result.scalar_one_or_none()
        if not wallet:
            raise CreditEngineError(f"Wallet not found for user {user_id}")
        return wallet

    async def ensure_wallet(self, user_id: str, initial_credits: float = 0.0) -> Wallet:
        result = await self.session.execute(
            select(Wallet).where(Wallet.user_id == user_id)
        )
        wallet = result.scalar_one_or_none()
        if wallet:
            return wallet
        wallet = Wallet(user_id=user_id, available_credits=initial_credits, reserved_credits=0.0)
        self.session.add(wallet)
        await self.session.flush()
        return wallet

    async def _append_ledger(
        self,
        *,
        wallet_id: Optional[str],
        job_id: Optional[str],
        entry_type: LedgerEntryType,
        amount: float,
        balance_after: Optional[float],
        description: str,
        idempotency_key: str,
        metadata: Optional[dict] = None,
    ) -> LedgerEntry:
        # Check idempotency
        existing = await self.session.execute(
            select(LedgerEntry).where(LedgerEntry.idempotency_key == idempotency_key)
        )
        if existing.scalar_one_or_none():
            raise CreditEngineError(f"Duplicate ledger entry for key {idempotency_key}")

        entry = LedgerEntry(
            id=new_id(),
            wallet_id=wallet_id,
            job_id=job_id,
            entry_type=entry_type,
            amount=amount,
            balance_after=balance_after,
            description=description,
            idempotency_key=idempotency_key,
            metadata_json=metadata or {},
        )
        self.session.add(entry)
        return entry

    async def reserve_credits(
        self,
        *,
        user_id: str,
        job_id: str,
        amount: float,
        ttl_seconds: Optional[int] = None,
        idempotency_key: Optional[str] = None,
    ) -> CreditReservation:
        if amount <= 0:
            raise CreditEngineError("Reservation amount must be positive")

        wallet = await self.get_wallet(user_id)
        if wallet.available_credits < amount:
            raise InsufficientCreditsError(
                f"Insufficient credits: available={wallet.available_credits}, required={amount}"
            )

        # Optimistic concurrency
        old_version = wallet.version
        new_available = wallet.available_credits - amount
        new_reserved = wallet.reserved_credits + amount

        result = await self.session.execute(
            update(Wallet)
            .where(Wallet.id == wallet.id, Wallet.version == old_version)
            .values(
                available_credits=new_available,
                reserved_credits=new_reserved,
                version=old_version + 1,
                updated_at=utcnow(),
            )
        )
        if result.rowcount == 0:
            raise ConcurrentModificationError("Wallet was modified concurrently; retry")

        await self.session.refresh(wallet)

        ttl = ttl_seconds or settings.default_reservation_ttl_seconds
        expires_at = utcnow() + timedelta(seconds=ttl)

        reservation = CreditReservation(
            id=new_id(),
            wallet_id=wallet.id,
            job_id=job_id,
            amount=amount,
            status=ReservationStatus.ACTIVE,
            expires_at=expires_at,
        )
        self.session.add(reservation)

        await self._append_ledger(
            wallet_id=wallet.id,
            job_id=job_id,
            entry_type=LedgerEntryType.RESERVE,
            amount=amount,
            balance_after=new_available,
            description=f"Reserved {amount} credits for job {job_id}",
            idempotency_key=idempotency_key or f"reserve:{job_id}:{uuid4().hex[:8]}",
        )

        await self.session.flush()
        return reservation

    async def commit_reservation(
        self,
        *,
        job_id: str,
        amount: Optional[float] = None,
        idempotency_key: Optional[str] = None,
    ) -> Tuple[CreditReservation, float]:
        """Commit (final charge) a reservation after quality PASS."""
        result = await self.session.execute(
            select(CreditReservation)
            .where(CreditReservation.job_id == job_id)
            .options(selectinload(CreditReservation.wallet))
        )
        reservation = result.scalar_one_or_none()
        if not reservation:
            raise ReservationNotFoundError(f"No reservation for job {job_id}")
        if reservation.status != ReservationStatus.ACTIVE:
            raise InvalidStateError(f"Reservation status is {reservation.status}, expected ACTIVE")

        charge_amount = amount if amount is not None else reservation.amount
        if charge_amount > reservation.amount:
            raise CreditEngineError("Cannot charge more than reserved")

        wallet = reservation.wallet
        old_version = wallet.version

        # Move from reserved → permanently deducted (available already reduced at reserve time)
        new_reserved = wallet.reserved_credits - reservation.amount
        # If partial charge, return difference to available
        refund_to_available = reservation.amount - charge_amount
        new_available = wallet.available_credits + refund_to_available

        result = await self.session.execute(
            update(Wallet)
            .where(Wallet.id == wallet.id, Wallet.version == old_version)
            .values(
                available_credits=new_available,
                reserved_credits=new_reserved,
                version=old_version + 1,
                updated_at=utcnow(),
            )
        )
        if result.rowcount == 0:
            raise ConcurrentModificationError("Wallet concurrent modification on commit")

        reservation.status = ReservationStatus.COMMITTED
        reservation.settled_at = utcnow()

        await self._append_ledger(
            wallet_id=wallet.id,
            job_id=job_id,
            entry_type=LedgerEntryType.COMMIT,
            amount=charge_amount,
            balance_after=new_available,
            description=f"Committed {charge_amount} credits for successful job {job_id}",
            idempotency_key=idempotency_key or f"commit:{job_id}",
            metadata={"original_reserved": reservation.amount, "charged": charge_amount},
        )

        await self.session.flush()
        return reservation, charge_amount

    async def release_reservation(
        self,
        *,
        job_id: str,
        reason: str = "quality_failed",
        idempotency_key: Optional[str] = None,
    ) -> CreditReservation:
        """Release reserved credits (no final charge) after quality FAIL or cancel."""
        result = await self.session.execute(
            select(CreditReservation)
            .where(CreditReservation.job_id == job_id)
            .options(selectinload(CreditReservation.wallet))
        )
        reservation = result.scalar_one_or_none()
        if not reservation:
            raise ReservationNotFoundError(f"No reservation for job {job_id}")
        if reservation.status != ReservationStatus.ACTIVE:
            # Idempotent: already settled is OK
            if reservation.status in (ReservationStatus.RELEASED, ReservationStatus.COMMITTED):
                return reservation
            raise InvalidStateError(f"Cannot release reservation in status {reservation.status}")

        wallet = reservation.wallet
        old_version = wallet.version
        new_available = wallet.available_credits + reservation.amount
        new_reserved = wallet.reserved_credits - reservation.amount

        result = await self.session.execute(
            update(Wallet)
            .where(Wallet.id == wallet.id, Wallet.version == old_version)
            .values(
                available_credits=new_available,
                reserved_credits=new_reserved,
                version=old_version + 1,
                updated_at=utcnow(),
            )
        )
        if result.rowcount == 0:
            raise ConcurrentModificationError("Wallet concurrent modification on release")

        reservation.status = ReservationStatus.RELEASED
        reservation.settled_at = utcnow()

        await self._append_ledger(
            wallet_id=wallet.id,
            job_id=job_id,
            entry_type=LedgerEntryType.RELEASE,
            amount=reservation.amount,
            balance_after=new_available,
            description=f"Released {reservation.amount} credits for job {job_id}: {reason}",
            idempotency_key=idempotency_key or f"release:{job_id}",
            metadata={"reason": reason},
        )

        await self.session.flush()
        return reservation

    async def record_infra_cost(
        self,
        *,
        job_id: str,
        amount: float,
        cost_type: LedgerEntryType = LedgerEntryType.PROVIDER_COST,
        description: str = "",
        idempotency_key: Optional[str] = None,
    ) -> LedgerEntry:
        """Record infrastructure cost (does not affect user credits)."""
        return await self._append_ledger(
            wallet_id=None,
            job_id=job_id,
            entry_type=cost_type,
            amount=amount,
            balance_after=None,
            description=description or f"Infra cost {amount} for job {job_id}",
            idempotency_key=idempotency_key or f"infra:{job_id}:{cost_type.value}:{uuid4().hex[:6]}",
        )

    async def get_balance(self, user_id: str) -> dict:
        wallet = await self.get_wallet(user_id)
        return {
            "available_credits": wallet.available_credits,
            "reserved_credits": wallet.reserved_credits,
            "total_credits": wallet.available_credits + wallet.reserved_credits,
            "version": wallet.version,
        }
