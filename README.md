# 🚀 Cloud Dynasty — Success-Only Credits (SOABI)

**Beyond Boundaries, Beyond Time.**  
*Built on Vision, United by Purpose, Defined by Infinity.*

---

## 📌 What is this project?
**Cloud Dynasty — Success-Only Credits (SOABI: Success-Only AI Billing Infrastructure)** is a next-generation AI compute billing engine and developer platform. It helps developers and users ensure that AI compute credits are deducted **only** when an AI generation successfully passes verifiable quality checks, structural JSON schema validation, completeness thresholds, and human review gates.

Under the core philosophy:
$$\text{Generate} \;\longrightarrow\; \text{Validate} \;\longrightarrow\; \text{Approve} \;\longrightarrow\; \text{Charge}$$
If an AI generation fails, returns empty results, hallucinates, crashes on GPU out-of-memory, or violates predefined acceptance criteria, the user's credits are automatically released with **zero financial penalty**.

---

## 🎯 Problem Statement
Many users and developers face challenges such as:
1. **Unfair Quota Burn**: On traditional platforms (like HF ZeroCPU, raw LLM APIs, and serverless GPU clusters), users are billed 100% of the compute cost even when the model hallucinates, crashes with CUDA errors, times out, or produces garbage output.
2. **Lack of User-Level "Goodput" Pricing**: While cloud hyperscalers offer SLA credits for internal compute, end users rarely get quality-gated credit protection at the prompt/job level.
3. **No Reservation Isolation**: Conventional billing systems deduct funds up-front without an escrow hold mechanism, leading to complex chargebacks, refund delays, and database inconsistencies.
4. **Opaque Provider vs. Platform Costs**: Platforms fail to separate what the underlying GPU inference cost from what the end-user was charged, muddying gross margins.

---

## ✨ Features

- 🟡 **Success-Only Settlement**: User credits are strictly committed upon passing Level 1–4 quality gates; any failure automatically releases held credits.
- 🔒 **Dual-Ledger Accounting**: Strictly isolates the **User Credit Ledger** from the internal **Infrastructure Cost Ledger** (`walletId: null`), ensuring true mathematical credit conservation.
- 🛡️ **4-Level Quality Gate**:
  - *Tier 1 (Technical Validity)*: Non-empty, valid HTTP/JSON parsing, latency check.
  - *Tier 2 (Structural Schema)*: Strict Ajv Draft-07 JSON Schema compliance.
  - *Tier 3 (Semantic & Completeness)*: Anti-hallucination checks, completeness score threshold.
  - *Tier 4 (Human-in-the-Loop)*: Operator review hold state (`MANUAL_REVIEW`) for sensitive domains.
- ⏱️ **Two-Phase Reservation Holds & TTL Sweeper**: Credits are held in escrow (`CREDITS_RESERVED`); stale holds auto-expire safely via automated sweepers.
- ⚡ **Abuse Guardrails & Idempotency**: Cryptographic idempotency keys prevent duplicate billing; consecutive-failure rate-limiting guards against platform resource exhaustion.
- 🔐 **HMAC-SHA256 Webhooks**: Event dispatching across 11 lifecycle events with signature validation and replay protection.
- 📊 **Unit Economics Simulator (§17)**: Live expected cost, revenue, contribution margin, and break-even goodput calculator.
- 📑 **Comprehensive Audit Exports**: Verifiable exports in **DOCX**, **PDF**, **CSV**, **Markdown**, and **JSON**.
- 🌌 **Cloud Dynasty Architecture UI**: Designed with Eternal Luxury × Celestial Futurism × Digital Sovereignty, featuring the Celestial Sovereignty palette, Space Grotesk navigation, Cormorant Garamond typography, and The Light Realm contrast dimension.

---

## 🛠️ Tech Stack

- **Language & Runtime**: TypeScript 5.7+ (NodeNext, ECMAScript 2022), Node.js (ESM)
- **Application Server**: Express 4.x
- **Schema Validation**: Ajv (JSON Schema Draft-07)
- **Security & Cryptography**: Native Node.js `crypto` (HMAC-SHA256 webhooks, SHA-256 API key hashing)
- **Reporting & Document Generation**: `docx` (Word processing), `pdfkit` (Vector PDF compilation)
- **Frontend & Branding**: Custom Cloud Dynasty Design Architecture (Cormorant Garamond, Instrument Serif, Manrope, Space Grotesk, IBM Plex Mono, Celestial Sovereignty tokens)

---

## 📥 Installation

### Prerequisites
- Node.js 18+ (Node 20+ recommended)
- npm or bun

### Setup Steps
```bash
# 1. Clone repository
git clone https://github.com/Vedrathod21/cloud-dynasty-soabi.git
cd cloud-dynasty-soabi

# 2. Install dependencies
npm install

# 3. Configure environment variables (optional)
cp .env.example .env

# 4. Compile TypeScript
npm run build

# 5. Start development server
npm run dev
```

The application will start on `http://localhost:3000`.

---

## 🚀 How to Use

### 1. Access the Interactive Workbench
Open `http://localhost:3000/` in your browser to access the Cloud Dynasty UI console.

### 2. Quick API Example: Quality-Gated Generation
```bash
# Submit generation with 25 credits reserved
curl -X POST "http://localhost:3000/v1/generations?user_id=<USER_ID>" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "hf-zerocpu",
    "model": "hf-llama-3-70b",
    "task_type": "structured_text",
    "input": {
      "prompt": "Generate sovereign executive summary for Cloud Dynasty"
    },
    "billing": {
      "reservation_credits": 25,
      "charge_mode": "success_only"
    },
    "force_scenario": "success"
  }'
```

- If `force_scenario: "success"`: Output passes quality checks → **25 credits charged**.
- If `force_scenario: "missing_fields"` or `"empty"`: Quality check fails → **0 credits charged, hold auto-released**.

---

## 🏗️ Project Architecture

The project follows a modular, layer-separated architecture:

### Input Layer:
- **API Gateway & Routing (`src/index.ts`)**: REST endpoints for generation requests, user wallets, quality policies, and developer API keys.
- **Security Layer**: SHA-256 API key authentication, idempotency check cache, and client parameter sanitation.

### Processing Layer:
- **AI Provider Adapters (`src/provider.ts`)**: Multi-provider abstractions simulating real-world LLM gateways (Mock Structured LLM, HF ZeroCPU GPU simulator, OpenAI-compatible endpoints) across success, timeout, and failure scenarios.
- **State Machine Orchestrator (`src/jobService.ts`)**: Manages the 18-state job lifecycle (`CREDITS_RESERVED` → `PROVIDER_CALL` → `EVALUATING` → `SUCCEEDED` / `FAILED` / `MANUAL_REVIEW` / `PROVIDER_PENDING`).

### Logic Layer:
- **Quality Engine (`src/qualityEngine.ts`)**: Deterministic 4-tier validator enforcing Draft-07 schema compliance, string completeness thresholds, banned placeholder checks, and semantic contradiction filters.
- **Credit Engine (`src/creditEngine.ts`)**: Dual-ledger financial engine managing atomic reservation holds, commits, instant releases, and compensating refunds with optimistic concurrency control.

### Output Layer:
- **Dual-Ledger Persistence (`src/models.ts`)**: Immutable double-entry records tracking user credits vs. platform GPU expenses.
- **HMAC Webhook Gateway (`src/webhooks.ts`)**: Signs and dispatches asynchronous lifecycle notifications to external developer webhooks.
- **Audit & Export Engine (`src/architectureAudit.ts`)**: Generates verifiable DOCX, PDF, CSV, Markdown, and JSON audit dossiers.
- **Celestial Sovereignty UI (`src/ui.ts`)**: Institutional console with real-time SVG telemetry and Seven Pillars brand view.

---

## 💡 Why use this project?

- **True Goodput Economics**: Pay only for outputs you can actually use in production.
- **Zero Financial Risk for End Users**: Eliminate customer disputes, chargebacks, and frustration caused by failed or hallucinated AI responses.
- **Transparent Unit Economics**: Understand exact GPU/inference margins by tracking provider cost separately from user revenue.
- **Deterministic Quality Gates**: Guarantee downstream applications receive schema-valid, complete JSON objects every time.
- **Enterprise-Ready Auditing**: Every credit change and quality evaluation is logged immutably with cryptographic traceability.

---

## ❓ Frequently Asked Questions (FAQ)

### What is this project?
Cloud Dynasty — Success-Only Credits (SOABI) is an infrastructure platform that gates AI billing behind automated quality checks, ensuring users are never charged for defective or failed generations.

### Is this project free?
Yes, this is an open-source project created for developers, researchers, and technology enthusiasts.

### How can I install it?
Clone the repository, run `npm install`, and start the server with `npm run dev`. See the [Installation](#-installation) section above for details.

### Can developers contribute?
Yes! Contributions are welcome. Please check our [CONTRIBUTING.md](CONTRIBUTING.md) guide for details on submitting issues and pull requests.

### Is it suitable for beginners?
Yes. The codebase is well-structured in clean TypeScript with zero boilerplate, fully commented interfaces, mock AI scenarios for testing without paid API keys, and an intuitive web UI.

---

## 🤝 Contributing
Contributions are warmly welcomed! Please read our [CONTRIBUTING.md](CONTRIBUTING.md) for step-by-step instructions on setting up your environment, coding standards, and opening pull requests.

---

## 🐛 Issues and Feedback
Encountered a bug or have a suggestion? Open an issue on GitHub using our [Bug Report Template](.github/ISSUE_TEMPLATE/bug_report.md) or submit a feature request.

---

## 📄 License
This project is open-source under the MIT License.

---

## ⭐ Support
If you find this project valuable, please give it a star on GitHub and share it with the developer community!

Developed by **Rathod Ved Manishkumar** · **Cloud Dynasty Ω**  
*Beyond Boundaries, Beyond Time.*
