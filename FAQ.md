# 🧑‍🔬 Frequently Asked Questions (FAQ)

---

## General Questions

### What is Cloud Dynasty — Success-Only Credits (SOABI)?
Cloud Dynasty — Success-Only Credits (SOABI: Success-Only AI Billing Infrastructure) is an AI billing platform where users are charged credits **only** when an AI generation successfully passes predefined quality checks, schema validations, and completeness thresholds. If an AI generation fails, times out, crashes, or produces low-quality output, the user's credits are automatically released with zero charge.

### Why was this project created?
Traditional cloud and AI platforms (such as HF ZeroCPU and pay-per-token APIs) bill users 100% of compute costs even when generations fail, hallucinate, or return malformed JSON. This project was created to establish a fair, "goodput"-based commercial billing standard: **"Generate → Validate → Approve → Charge"** — protecting users from paying for defective AI outputs while providing platforms with dual-ledger accounting to monitor real infrastructure costs.

### Who can use this project?
- **AI Application Developers**: Building SaaS products where customers shouldn't be charged for bad generations.
- **Enterprise Platforms & Gateways**: Orchestrating multi-model pipelines with strict SLA and quality enforcement.
- **FinTech & Billing Engineers**: Designing atomic credit hold, reservation, and escrow workflows.
- **Open-Source Researchers & Students**: Studying deterministic quality evaluation, state machine patterns, and double-entry ledgers.

---

## Installation Questions

### How do I install this project?
You can install and run the project locally in three simple steps:

```bash
# 1. Clone the repository
git clone https://github.com/Vedrathod21/cloud-dynasty-soabi.git
cd cloud-dynasty-soabi

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

The application runs at `http://localhost:3000`.

### What are the requirements?
- **Node.js**: Version 18.x or higher (Node 20+ recommended).
- **Package Manager**: npm, pnpm, yarn, or bun.
- **Operating System**: Linux, macOS, or Windows (WSL recommended).
- No external database is strictly required to get started; the system includes an in-memory double-entry store with initial seeding and can be backed by PostgreSQL or Firestore.

---

## Technical Questions

### Which technologies are used?
- **Language**: TypeScript (strict mode, NodeNext module resolution).
- **Backend Framework**: Express.js with full CORS and REST endpoints.
- **Schema Validation**: Ajv (Draft-07 JSON Schema validation).
- **Cryptography**: Native Node.js `crypto` for HMAC-SHA256 webhook signatures and SHA-256 API key hashing.
- **Export Engines**: `docx` for Word documents and `pdfkit` for vector PDF generation.
- **Design System**: Cloud Dynasty Architecture (Celestial Sovereignty palette, Cormorant Garamond, Instrument Serif, Manrope, Space Grotesk, IBM Plex Mono).

### Can I modify the source code?
Yes. The project is open-source under the MIT License. You are free to customize the quality rules in `src/qualityEngine.ts`, add new provider adapters in `src/provider.ts`, or modify the ledger mechanics in `src/creditEngine.ts`.

### Does it support APIs?
Yes, full RESTful APIs are supported, including:
- `POST /v1/generations`: Run quality-gated AI inference with reservation holds.
- `GET /v1/credits/balance`: Query available, reserved, and net charged balances.
- `GET /v1/ledger`: Query immutable double-entry records.
- `POST /v1/policies`: Configure schema strictness and acceptance thresholds per task type.
- `POST /v1/webhooks`: Register HMAC-SHA256 signed event endpoints.
- `GET /v1/export/report`: Download audit reports in DOCX, PDF, CSV, Markdown, or JSON.

---

## Contribution Questions

### How can I contribute?
We welcome contributions! You can:
1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Commit your changes and verify with `npm run build` and `npm run lint`.
4. Open a Pull Request on GitHub.

See [CONTRIBUTING.md](CONTRIBUTING.md) for complete guidelines.

### How can I report bugs?
If you discover a bug or unexpected behavior, please submit an issue using our [GitHub Bug Report Template](.github/ISSUE_TEMPLATE/bug_report.md). Include steps to reproduce, expected vs. actual behavior, and relevant logs.

---

## Support

If you have questions, need assistance, or want to share feedback:
- **Developer**: Rathod Ved Manishkumar
- **GitHub**: [Vedrathod21](https://github.com/Vedrathod21)
- **LinkedIn**: [Ved Rathod](https://www.linkedin.com/in/ved-rathod-583b6b37a)
- **Email**: vedrathod2003@gmail.com
- **Blog**: [vedrathod2003.blogspot.com](https://vedrathod2003.blogspot.com)

*Cloud Dynasty — Beyond Boundaries, Beyond Time.*
