"""Pydantic schemas for SOABI API — Cloud Dynasty Ω"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field, EmailStr


class CreateUserRequest(BaseModel):
    email: str
    name: Optional[str] = None
    initial_credits: float = 1000.0


class UserResponse(BaseModel):
    id: str
    email: str
    name: Optional[str]
    available_credits: float
    reserved_credits: float


class GenerationRequest(BaseModel):
    project_id: Optional[str] = None
    provider: str = "mock"
    model: str = "mock-structured"
    task_type: str = "structured_text"
    input: Dict[str, Any] = Field(..., example={"prompt": "Generate a structured product report"})
    acceptance_policy: Optional[Dict[str, Any]] = Field(
        default={"schema_valid": True, "minimum_completeness": 1.0}
    )
    billing: Dict[str, Any] = Field(
        default={"reservation_credits": 10.0, "charge_mode": "success_only"}
    )
    idempotency_key: Optional[str] = None
    # For testing only
    force_scenario: Optional[str] = None


class GenerationResponse(BaseModel):
    job_id: str
    status: str
    quality_status: Optional[str]
    credits_reserved: float
    credits_charged: float
    credits_released: float
    failure_reason: Optional[str] = None
    output: Optional[Dict[str, Any]] = None
    quality_report: Optional[Dict[str, Any]] = None
    provider_request_id: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None


class BalanceResponse(BaseModel):
    available_credits: float
    reserved_credits: float
    total_credits: float
    version: int


class HealthResponse(BaseModel):
    status: str
    product: str
    brand: str
    version: str
    philosophy: str
