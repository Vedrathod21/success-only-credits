# SUCCESS-ONLY CREDITS 🟡

**Cloud Dynasty Ω — Quality-Gated AI Billing Infrastructure (SOABI)**

> **Generate → Validate → Approve → Charge**  
> **NO QUALITY APPROVAL = NO FINAL USER CREDIT CHARGE**

Users are charged credits **only** when an AI generation successfully passes predefined, verifiable quality and acceptance criteria. Failed, incomplete, invalid, or timed-out generations **release** reserved credits automatically.

---

## Core Philosophy

| Event | User Credits |
|-------|--------------|
| Quality PASS | **Charged** (committed) |
| Quality FAIL | **Released** (zero final charge) |
| Provider timeout / pending | Reservation held until reconciled |
| Duplicate request | Idempotent — no double charge |

Infrastructure costs (provider API, evaluation) are tracked in a **separate ledger**. Zero user charge does **not** mean zero platform cost.

---

## Verified Capabilities (MVP v1.0)

- ✅ Credit reservation with optimistic concurrency
- ✅ Success-only settlement (commit only after quality PASS)
- ✅ Automatic credit release on quality FAIL
- ✅ Deterministic JSON Schema quality validation
- ✅ Dual-ledger (User Credit + Infrastructure Cost)
- ✅ Generation job state machine
- ✅ Provider timeout → PROVIDER_PENDING → safe reconciliation
- ✅ Idempotency keys (no duplicate charges)
- ✅ Immutable ledger entries + compensating transactions
- ✅ Full automated test suite (19/19 passed)

---

## Quick Start

```bash
# Install
pip install -r requirements.txt

# Run API
uvicorn app.main:app --reload --port 8000

# Run tests
pytest tests/ -v
```

### Demo Flow

```bash
# 1. Create user
curl -X POST http://localhost:8000/v1/users \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@clouddynasty.ai","name":"Demo","initial_credits":500}'

# 2. Successful generation (charges credits)
curl -X POST "http://localhost:8000/v1/generations?user_id=<USER_ID>" \
  -H "Content-Type: application/json" \
  -d '{
    "input": {"prompt": "Generate a product report"},
    "billing": {"reservation_credits": 25},
    "force_scenario": "success"
  }'

# 3. Failed generation (releases credits)
curl -X POST "http://localhost:8000/v1/generations?user_id=<USER_ID>" \
  -H "Content-Type: application/json" \
  -d '{
    "input": {"prompt": "Bad"},
    "billing": {"reservation_credits": 25},
    "force_scenario": "missing_fields"
  }'
```

---

## Project Structure

```
success_only_credits/
├── app/
│   ├── main.py              # FastAPI application
│   ├── models.py            # SQLAlchemy models (dual-ledger, job FSM)
│   ├── credit_engine.py     # Reservation / Commit / Release engine
│   ├── quality_engine.py    # Schema + completeness validation
│   ├── job_service.py       # Orchestrator (state machine)
│   ├── provider.py          # Mock AI provider (scenarios)
│   ├── schemas.py           # Pydantic API schemas
│   ├── database.py
│   └── config.py
├── tests/
│   └── test_success_only_credits.py   # 19 verified tests
├── requirements.txt
└── README.md
```

---

## Test Coverage (Acceptance Targets)

| Test | Result |
|------|--------|
| Valid output → charge | ✅ |
| Invalid / empty / missing fields → release | ✅ |
| Provider error → release | ✅ |
| Timeout → pending (no premature settlement) | ✅ |
| Reconcile timeout → release | ✅ |
| Idempotency → no duplicate charge | ✅ |
| Infra cost recorded even on failure | ✅ |
| Financial invariant (available + reserved) | ✅ |

**19 passed, 0 failed.**

---

## Branding

**Cloud Dynasty Ω**  
Beyond Boundaries. Beyond Time.  
Built on Vision. United by Purpose. Defined by Infinity.

---

## License & Status

Research / Engineering MVP. Not production-hardened for multi-tenant SaaS without additional security, Temporal-based orchestration, and provider adapters.

Prepared by **Cloud Dynasty Ω** intelligence system.
