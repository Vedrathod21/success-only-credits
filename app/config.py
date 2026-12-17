"""Configuration for Success-Only Credits (SOABI) — Cloud Dynasty Ω"""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    app_name: str = "SUCCESS-ONLY CREDITS"
    app_version: str = "1.0.0"
    brand: str = "Cloud Dynasty Ω"
    environment: str = "development"
    debug: bool = True

    # Database
    database_url: str = "sqlite+aiosqlite:///./soabi.db"
    database_echo: bool = False

    # Security
    secret_key: str = "cloud-dynasty-soabi-dev-secret-change-in-production-2026"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24

    # Credit & Billing
    default_reservation_ttl_seconds: int = 300  # 5 minutes
    max_retries: int = 2
    evaluation_cost_credits: float = 0.0  # MVP: free evaluation

    # Provider (mock by default)
    default_provider: str = "mock"
    provider_timeout_seconds: int = 30

    # Quality
    default_schema_strict: bool = True

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
