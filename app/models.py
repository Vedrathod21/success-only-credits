"""
SQLAlchemy models for Success-Only Credits (SOABI)
Dual-ledger architecture + Generation Job State Machine
"""

from __future__ import annotations

import enum
from datetime import datetime, timezone
from typing import Optional, Dict, Any
from uuid import uuid4

from sqlalchemy import (
    String, Float, Integer, Boolean, DateTime, Text, JSON,
    ForeignKey, UniqueConstraint, Index, Enum as SAEnum, CheckConstraint
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.sql import func


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def new_id() -> str:
    return str(uuid4())


class Base(DeclarativeBase):
    pass


# ---------------------------------------------------------------------------
# Enums
# ---------------------------------------------------------------------------

class JobStatus(str, enum.Enum):
    CREATED = "created"
    CREDITS_RESERVED = "credits_reserved"
    GENERATION_QUEUED = "generation_queued"
    GENERATION_RUNNING = "generation_running"
    OUTPUT_RECEIVED = "output_received"
    QUALITY_CHECKING = "quality_checking"
    QUALITY_PASSED = "quality_passed"
    QUALITY_FAILED = "quality_failed"
    CHARGE_COMMITTED = "charge_committed"
    CREDITS_RELEASED = "credits_released"
    SUCCEEDED = "succeeded"
    FAILED = "failed"
    PROVIDER_PENDING = "provider_pending"
    RETRY_SCHEDULED = "retry_scheduled"
    MANUAL_REVIEW = "manual_review"
    RECONCILIATION_REQUIRED = "reconciliation_required"
    CANCELLED = "cancelled"
    EXPIRED = "expired"


class ReservationStatus(str, enum.Enum):
    ACTIVE = "active"
    COMMITTED = "committed"
    RELEASED = "released"
    EXPIRED = "expired"


class LedgerEntryType(str, enum.Enum):
    # User Credit Ledger
    RESERVE = "reserve"
    COMMIT = "commit"
    RELEASE = "release"
    REFUND = "refund"
    ADJUSTMENT = "adjustment"
    # Infrastructure Cost Ledger
    PROVIDER_COST = "provider_cost"
    EVALUATION_COST = "evaluation_cost"
    INFRA_COST = "infra_cost"
    RETRY_COST = "retry_cost"


class QualityDecision(str, enum.Enum):
    PASSED = "passed"
    FAILED = "failed"
    PENDING = "pending"
    MANUAL = "manual"


# ---------------------------------------------------------------------------
# Core Entities
# ---------------------------------------------------------------------------

class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    name: Mapped[Optional[str]] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    wallet: Mapped["Wallet"] = relationship(back_populates="user", uselist=False)
    jobs: Mapped[list["GenerationJob"]] = relationship(back_populates="user")


class Wallet(Base):
    """User Credit Ledger — customer-facing balances."""
    __tablename__ = "wallets"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    available_credits: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    reserved_credits: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    version: Mapped[int] = mapped_column(Integer, default=1)  # optimistic concurrency
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    user: Mapped["User"] = relationship(back_populates="wallet")
    reservations: Mapped[list["CreditReservation"]] = relationship(back_populates="wallet")
    ledger_entries: Mapped[list["LedgerEntry"]] = relationship(back_populates="wallet")

    __table_args__ = (
        CheckConstraint("available_credits >= 0", name="ck_available_non_negative"),
        CheckConstraint("reserved_credits >= 0", name="ck_reserved_non_negative"),
    )


class CreditReservation(Base):
    __tablename__ = "credit_reservations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    wallet_id: Mapped[str] = mapped_column(String(36), ForeignKey("wallets.id"), nullable=False)
    job_id: Mapped[str] = mapped_column(String(36), ForeignKey("generation_jobs.id"), unique=True, nullable=False)
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    status: Mapped[ReservationStatus] = mapped_column(SAEnum(ReservationStatus), default=ReservationStatus.ACTIVE)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    settled_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    wallet: Mapped["Wallet"] = relationship(back_populates="reservations")
    job: Mapped["GenerationJob"] = relationship(back_populates="reservation")

    __table_args__ = (
        Index("ix_reservation_status_expires", "status", "expires_at"),
    )


class LedgerEntry(Base):
    """
    Dual-ledger support:
    - USER_CREDIT ledger for customer balances
    - INFRA_COST ledger for platform expenses
    Entries are immutable. Corrections use compensating entries.
    """
    __tablename__ = "ledger_entries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    wallet_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("wallets.id"), nullable=True)
    job_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("generation_jobs.id"), nullable=True)
    entry_type: Mapped[LedgerEntryType] = mapped_column(SAEnum(LedgerEntryType), nullable=False)
    amount: Mapped[float] = mapped_column(Float, nullable=False)  # positive = debit from user / cost to platform
    balance_after: Mapped[Optional[float]] = mapped_column(Float)
    description: Mapped[str] = mapped_column(Text, default="")
    idempotency_key: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    metadata_json: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    wallet: Mapped[Optional["Wallet"]] = relationship(back_populates="ledger_entries")

    __table_args__ = (
        Index("ix_ledger_job", "job_id"),
        Index("ix_ledger_type", "entry_type"),
    )


class GenerationJob(Base):
    """Generation Job State Machine."""
    __tablename__ = "generation_jobs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    project_id: Mapped[Optional[str]] = mapped_column(String(64))
    provider: Mapped[str] = mapped_column(String(64), default="mock")
    model: Mapped[str] = mapped_column(String(128), default="mock-structured")
    task_type: Mapped[str] = mapped_column(String(64), default="structured_text")
    input_payload: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    acceptance_policy: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    status: Mapped[JobStatus] = mapped_column(SAEnum(JobStatus), default=JobStatus.CREATED, index=True)
    reserved_credits: Mapped[float] = mapped_column(Float, default=0.0)
    charged_credits: Mapped[float] = mapped_column(Float, default=0.0)
    released_credits: Mapped[float] = mapped_column(Float, default=0.0)
    output_payload: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON)
    quality_decision: Mapped[Optional[QualityDecision]] = mapped_column(SAEnum(QualityDecision))
    quality_report: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON)
    failure_reason: Mapped[Optional[str]] = mapped_column(Text)
    provider_request_id: Mapped[Optional[str]] = mapped_column(String(128))
    attempt_count: Mapped[int] = mapped_column(Integer, default=0)
    idempotency_key: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    user: Mapped["User"] = relationship(back_populates="jobs")
    reservation: Mapped[Optional["CreditReservation"]] = relationship(back_populates="job", uselist=False)
    evaluations: Mapped[list["QualityEvaluation"]] = relationship(back_populates="job")

    __table_args__ = (
        Index("ix_job_status_created", "status", "created_at"),
    )


class QualityEvaluation(Base):
    __tablename__ = "quality_evaluations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    job_id: Mapped[str] = mapped_column(String(36), ForeignKey("generation_jobs.id"), nullable=False, index=True)
    policy_version: Mapped[str] = mapped_column(String(32), default="v1")
    decision: Mapped[QualityDecision] = mapped_column(SAEnum(QualityDecision), nullable=False)
    score: Mapped[Optional[float]] = mapped_column(Float)
    report: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    evaluator: Mapped[str] = mapped_column(String(64), default="schema_validator")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    job: Mapped["GenerationJob"] = relationship(back_populates="evaluations")


class IdempotencyRecord(Base):
    __tablename__ = "idempotency_records"

    key: Mapped[str] = mapped_column(String(64), primary_key=True)
    response_json: Mapped[Dict[str, Any]] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    entity_type: Mapped[str] = mapped_column(String(64), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(36), nullable=False)
    action: Mapped[str] = mapped_column(String(64), nullable=False)
    actor: Mapped[str] = mapped_column(String(128), default="system")
    details: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    __table_args__ = (
        Index("ix_audit_entity", "entity_type", "entity_id"),
    )
