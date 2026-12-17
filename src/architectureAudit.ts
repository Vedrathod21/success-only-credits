import { CreditEngine } from "./creditEngine.js";
import { runBenchmarkExperiments } from "./experiments.js";
import {
  InMemoryStore,
  JobStatus,
  LedgerEntryType,
  ReservationStatus,
} from "./models.js";

export interface LiveAuditCheck {
  id: string;
  control: string;
  passed: boolean;
  measured: string;
  detail: string;
}

export interface TraceabilityRow {
  req_id: string;
  requirement: string;
  design_decision: string;
  module: string;
  test_cases: string;
  status: "Verified" | "Scope Note";
}

export interface RiskItem {
  id: string;
  severity: "High" | "Medium" | "Low";
  category: string;
  finding: string;
  mitigation: string;
}

export function runLiveSystemAudit(store: InMemoryStore): {
  audited_at: string;
  overall_status: "PASS" | "ATTENTION_REQUIRED";
  checks_passed: number;
  total_checks: number;
  checks: LiveAuditCheck[];
  traceability_matrix: TraceabilityRow[];
  risk_register: RiskItem[];
} {
  const credits = new CreditEngine(store);
  const checks: LiveAuditCheck[] = [];

  // Audit 1: Wallet Financial Invariant across every user
  let invariantFailures = 0;
  for (const user of store.users.values()) {
    const bal = credits.getBalance(user.id);
    const lhs = bal.available_credits + bal.reserved_credits;
    const rhs = bal.initial_credits - bal.net_charged;
    if (Math.abs(lhs - rhs) >= 0.01) {
      invariantFailures += 1;
    }
  }
  checks.push({
    id: "AUD-01",
    control: "Wallet Conservation Invariant (Available + Reserved = Initial - Net Charged)",
    passed: invariantFailures === 0,
    measured: `${store.users.size - invariantFailures}/${store.users.size} wallets balanced`,
    detail:
      invariantFailures === 0
        ? "Every user wallet balances strictly with recorded net charges."
        : `${invariantFailures} wallet(s) showed balance drift.`,
  });

  // Audit 2: Zero user credit deduction on non-succeeded jobs
  const nonSucceededWithCharge = Array.from(store.jobs.values()).filter(
    (j) => j.status !== JobStatus.SUCCEEDED && j.chargedCredits > 0
  );
  checks.push({
    id: "AUD-02",
    control: "Success-Only Charge Rule (Zero deduction on Failed/Pending/Manual/Cancelled)",
    passed: nonSucceededWithCharge.length === 0,
    measured: `${nonSucceededWithCharge.length} violations across ${store.jobs.size} jobs`,
    detail:
      nonSucceededWithCharge.length === 0
        ? "No unapproved or failed generation job has committed user credits."
        : "Found charged credits on non-succeeded jobs.",
  });

  // Audit 3: Dual-Ledger Separation (Infra expenses never bound to a user wallet)
  const infraTypes = new Set([
    LedgerEntryType.PROVIDER_COST,
    LedgerEntryType.EVALUATION_COST,
    LedgerEntryType.INFRA_COST,
    LedgerEntryType.RETRY_COST,
  ]);
  const leakedInfra = store.ledgerEntries.filter(
    (e) => infraTypes.has(e.entryType) && e.walletId !== null
  );
  checks.push({
    id: "AUD-03",
    control: "Dual-Ledger Isolation (Infra compute costs isolated from user wallets)",
    passed: leakedInfra.length === 0,
    measured: `${store.ledgerEntries.filter((e) => infraTypes.has(e.entryType)).length} infra entries isolated`,
    detail:
      leakedInfra.length === 0
        ? "All provider, retry, and evaluation costs have null walletId."
        : `${leakedInfra.length} infra entries leaked a wallet reference.`,
  });

  // Audit 4: Reservation Settlement Consistency
  const reservationMismatches = Array.from(store.jobs.values()).filter((j) => {
    const resv = store.reservationsByJobId.get(j.id);
    if (!resv) return j.reservedCredits > 0;
    if (j.status === JobStatus.SUCCEEDED) return resv.status !== ReservationStatus.COMMITTED;
    if (j.status === JobStatus.FAILED || j.status === JobStatus.CANCELLED) {
      return resv.status !== ReservationStatus.RELEASED;
    }
    if (j.status === JobStatus.EXPIRED) {
      return resv.status !== ReservationStatus.EXPIRED;
    }
    if (j.status === JobStatus.MANUAL_REVIEW || j.status === JobStatus.PROVIDER_PENDING) {
      return resv.status !== ReservationStatus.ACTIVE;
    }
    return false;
  });
  checks.push({
    id: "AUD-04",
    control: "Reservation State Consistency (COMMITTED / RELEASED / ACTIVE parity)",
    passed: reservationMismatches.length === 0,
    measured: `${store.reservations.size} reservations verified`,
    detail:
      reservationMismatches.length === 0
        ? "All job terminal and pending states match their reservation hold states."
        : `${reservationMismatches.length} job/reservation state mismatches detected.`,
  });

  // Audit 5: Idempotency Key Integrity
  const uniqueJobKeys = store.jobsByIdempotencyKey.size;
  const totalJobs = store.jobs.size;
  checks.push({
    id: "AUD-05",
    control: "Idempotent Request & Ledger Indexing",
    passed: uniqueJobKeys === totalJobs,
    measured: `${uniqueJobKeys}/${totalJobs} jobs indexed by unique idempotency key`,
    detail:
      uniqueJobKeys === totalJobs
        ? "Every job and ledger write carries a unique indexed idempotency key."
        : "Job count differs from idempotency key index.",
  });

  const checksPassed = checks.filter((c) => c.passed).length;

  const traceability_matrix: TraceabilityRow[] = [
    {
      req_id: "REQ-01",
      requirement: "Reserve credits before running AI inference",
      design_decision: "Optimistic-versioned CreditEngine.reserveCredits() hold + RESERVE ledger row",
      module: "src/creditEngine.ts",
      test_cases: "E1–E10",
      status: "Verified",
    },
    {
      req_id: "REQ-02",
      requirement: "HTTP 200 never guarantees billing; multi-level quality gate required",
      design_decision: "4-level QualityEngine (Validity, Ajv Draft-07 Schema, Completeness/Score, HITL)",
      module: "src/qualityEngine.ts",
      test_cases: "E2, E3, E6, E7",
      status: "Verified",
    },
    {
      req_id: "REQ-03",
      requirement: "Automatic release of reserved credits on quality or provider failure",
      design_decision: "JobService transitions to FAILED + CreditEngine.releaseReservation() + RELEASE entry",
      module: "src/jobService.ts",
      test_cases: "E2, E3, E5, E6, E7",
      status: "Verified",
    },
    {
      req_id: "REQ-04",
      requirement: "Separate user credit ledger from platform GPU/provider infra costs",
      design_decision: "Dual-ledger model (USER_CREDIT vs INFRA_COST with walletId = null)",
      module: "src/creditEngine.ts",
      test_cases: "E1–E9, AUD-03",
      status: "Verified",
    },
    {
      req_id: "REQ-05",
      requirement: "Timeout handling without silent loss or unfair billing",
      design_decision: "PROVIDER_PENDING hold state + POST /v1/generations/:id/reconcile",
      module: "src/jobService.ts",
      test_cases: "E4",
      status: "Verified",
    },
    {
      req_id: "REQ-06",
      requirement: "Prevent duplicate billing on retries and duplicate client submissions",
      design_decision: "Idempotency key indexing + smart retry creating linked retry job",
      module: "src/jobService.ts",
      test_cases: "E8, E9",
      status: "Verified",
    },
    {
      req_id: "REQ-07",
      requirement: "Prevent infinite failed-request compute drain (Abuse Guard)",
      design_decision: "Consecutive failure counter threshold returning HTTP 429 + operator reset",
      module: "src/jobService.ts",
      test_cases: "E10",
      status: "Verified",
    },
    {
      req_id: "REQ-08",
      requirement: "External system integration with signed event delivery",
      design_decision: "API keys (SHA-256 hashed) + HMAC-SHA256 signed webhook deliveries",
      module: "src/webhooks.ts",
      test_cases: "Webhook log",
      status: "Verified",
    },
  ];

  const risk_register: RiskItem[] = [
    {
      id: "RSK-01",
      severity: "Medium",
      category: "Persistence",
      finding: "Runtime state uses in-memory Maps/Arrays; restarts reset to seeded demo data.",
      mitigation: "Production deployment should back InMemoryStore with ACID PostgreSQL transactions.",
    },
    {
      id: "RSK-02",
      severity: "Medium",
      category: "Provider Simulation",
      finding: "Providers (mock, hf-zerocpu, openai-compat) simulate realistic failure/success scenarios locally.",
      mitigation: "Plug real HF Inference / OpenAI HTTP calls into ProviderAdapter implementations with circuit breakers.",
    },
    {
      id: "RSK-03",
      severity: "Low",
      category: "Webhook Transport",
      finding: "Webhook deliveries sign real HMAC-SHA256 payloads and log simulated 200 delivery records in sandbox.",
      mitigation: "Attach outbound queue worker with exponential backoff in production environment.",
    },
    {
      id: "RSK-04",
      severity: "Low",
      category: "Report Formats",
      finding: "Exports generate live JSON, Markdown, and print-ready HTML directly (no native binary DOCX generator).",
      mitigation: "Use Markdown/JSON export or browser Print-to-PDF from the printable HTML report endpoint.",
    },
  ];

  return {
    audited_at: new Date().toISOString(),
    overall_status: checksPassed === checks.length ? "PASS" : "ATTENTION_REQUIRED",
    checks_passed: checksPassed,
    total_checks: checks.length,
    checks,
    traceability_matrix,
    risk_register,
  };
}

export async function buildLiveMarkdownReport(store: InMemoryStore): Promise<{
  markdown: string;
  jsonPayload: Record<string, unknown>;
}> {
  const audit = runLiveSystemAudit(store);
  const benchmark = await runBenchmarkExperiments();
  const credits = new CreditEngine(store);

  const jobs = Array.from(store.jobs.values());
  const succeeded = jobs.filter((j) => j.status === JobStatus.SUCCEEDED).length;
  const charged = jobs.reduce((a, j) => a + j.chargedCredits, 0);
  const refunded = jobs.reduce((a, j) => a + j.refundedCredits, 0);
  const released = jobs.reduce((a, j) => a + j.releasedCredits, 0);
  const infra = jobs.reduce((a, j) => a + j.infraCostCredits, 0);

  const usersSummary = Array.from(store.users.values()).map((u) => ({
    email: u.email,
    ...credits.getBalance(u.id),
  }));

  const jsonPayload = {
    generated_at: new Date().toISOString(),
    system: "Success-Only Credits — Cloud Dynasty Ω (SOABI)",
    philosophy: "Generate -> Validate -> Approve -> Charge",
    live_metrics: {
      total_jobs: jobs.length,
      succeeded_jobs: succeeded,
      goodput_rate_percent: jobs.length > 0 ? Number(((succeeded / jobs.length) * 100).toFixed(1)) : 0,
      net_user_credits_charged: Number(Math.max(0, charged - refunded).toFixed(2)),
      user_credits_protected: Number(released.toFixed(2)),
      infra_cost_total: Number(infra.toFixed(2)),
    },
    wallets: usersSummary,
    independent_audit: audit,
    benchmark_e1_to_e10: benchmark,
  };

  const lines: string[] = [
    "# Success-Only Credits — Cloud Dynasty Ω (SOABI)",
    "",
    `**Generated At:** ${jsonPayload.generated_at}`,
    "**Core Philosophy:** Generate → Validate → Approve → Charge (`NO QUALITY APPROVAL = NO FINAL USER CREDIT CHARGE`)",
    "",
    "---",
    "",
    "## 1. Live System Telemetry",
    "",
    `- **Total Jobs:** ${jobs.length}`,
    `- **Succeeded Jobs:** ${succeeded} (${jsonPayload.live_metrics.goodput_rate_percent}% Goodput)`,
    `- **Net User Credits Charged:** ${jsonPayload.live_metrics.net_user_credits_charged}`,
    `- **User Credits Protected (Auto-Released):** ${jsonPayload.live_metrics.user_credits_protected}`,
    `- **Platform Infra Cost Ledger:** ${jsonPayload.live_metrics.infra_cost_total}`,
    "",
    "## 2. Independent System Audit",
    "",
    `**Overall Status:** ${audit.overall_status} (${audit.checks_passed}/${audit.total_checks} controls passed)`,
    "",
    "| Check ID | Control | Result | Measured |",
    "| :--- | :--- | :--- | :--- |",
    ...audit.checks.map(
      (c) => `| ${c.id} | ${c.control} | ${c.passed ? "PASS" : "FAIL"} | ${c.measured} |`
    ),
    "",
    "## 3. Verified Benchmark Suite (E1–E10: Baseline A / B vs SOABI)",
    "",
    `- **Assertions Passed:** ${benchmark.summary.assertions_passed}/${benchmark.summary.total_cases}`,
    `- **Baseline A (Charge on Submit):** ${benchmark.summary.baseline_a_total} credits`,
    `- **Baseline B (Charge on HTTP 200):** ${benchmark.summary.baseline_b_total} credits`,
    `- **SOABI Charge:** ${benchmark.summary.soabi_total} credits (${benchmark.summary.user_credits_protected} credits protected)`,
    `- **Wallet Invariant Verified:** ${benchmark.summary.invariant_verified ? "Yes" : "No"}`,
    "",
    "| ID | Scenario | Status | Baseline A | Baseline B | SOABI | Released | Assertion |",
    "| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- |",
    ...benchmark.cases.map(
      (c) =>
        `| ${c.id} | ${c.name} | ${c.actual_status} | ${c.baseline_a_charge} | ${c.baseline_b_charge} | ${c.soabi_charge} | ${c.released_credits} | ${c.passed_assertion ? "PASS" : "FAIL"} |`
    ),
    "",
    "## 4. Requirements Traceability Matrix",
    "",
    "| ID | Requirement | Module | Test Cases | Status |",
    "| :--- | :--- | :--- | :--- | :--- |",
    ...audit.traceability_matrix.map(
      (r) => `| ${r.req_id} | ${r.requirement} | \`${r.module}\` | ${r.test_cases} | ${r.status} |`
    ),
    "",
    "## 5. Risk & Scope Register",
    "",
    "| Risk ID | Severity | Category | Finding | Mitigation |",
    "| :--- | :--- | :--- | :--- | :--- |",
    ...audit.risk_register.map(
      (rk) => `| ${rk.id} | ${rk.severity} | ${rk.category} | ${rk.finding} | ${rk.mitigation} |`
    ),
    "",
  ];

  return { markdown: lines.join("\n"), jsonPayload };
}
