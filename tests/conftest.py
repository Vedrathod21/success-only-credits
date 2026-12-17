"""Pytest fixtures for SOABI."""

import asyncio
import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

from app.models import Base, User, Wallet, new_id
from app.credit_engine import CreditEngine
from app.job_service import JobService


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture
async def session():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", future=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    Session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with Session() as session:
        yield session

    await engine.dispose()


@pytest_asyncio.fixture
async def user_with_credits(session: AsyncSession):
    user = User(id=new_id(), email="test@clouddynasty.ai", name="Test User")
    session.add(user)
    await session.flush()
    credits = CreditEngine(session)
    wallet = await credits.ensure_wallet(user.id, initial_credits=1000.0)
    await session.commit()
    return user, wallet
