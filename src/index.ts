import { createHash, randomBytes } from "node:crypto";
import express, { Request, Response } from "express";
import cors from "cors";
import { settings } from "./config.js";
import { CreditEngine, CreditEngineError, InsufficientCreditsError } from "./creditEngine.js";
import { runBenchmarkExperiments, runGroundTruthDatasetBenchmark } from "./experiments.js";
import { AbuseGuardError, JobService, JobServiceError } from "./jobService.js";
import {
  GenerationJob,
  LedgerEntryType,
  User,
  defaultStore,
  newId,
  utcnow,
} from "./models.js";
import { listProviders } from "./provider.js";
import {
  buildCsvReportString,
  buildDocxReportBuffer,
  buildLiveMarkdownReport,
  buildPdfReportBuffer,
  runLiveSystemAudit,
} from "./architectureAudit.js";
import { seedInitialState } from "./seed.js";
import { renderConsoleHtml } from "./ui.js";
import { WEBHOOK_EVENT_TYPES } from "./webhooks.js";

const app = express();

app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());

let initPromise: Promise<void> | null = null;
export function initStore(): Promise<void> {
  if (!initPromise) {
    initPromise = seedInitialState(defaultStore);
  }
  return initPromise;
}

// Ensure store is seeded before processing requests (critical for Vercel serverless cold starts)
app.use(async (_req: Request, _res: Response, next) => {
  try {
    await initStore();
    next();
  } catch (err) {
    next(err);
  }
});

// Optional Gateway API Key verification when X-API-Key or Bearer token is supplied
app.use("/v1", (req: Request, res: Response, next) => {
  const rawHeader =
    req.header("x-api-key") ||
    (req.header("authorization")?.startsWith("Bearer ")
      ? req.header("authorization")!.slice(7).trim()
      : "");

  if (!rawHeader) {
    next();
    return;
  }

  const keyHash = createHash("sha256").update(rawHeader).digest("hex");
  const matched = Array.from(defaultStore.apiKeys.values()).find(
    (k) => k.keyHash === keyHash && k.active
  );
  if (!matched) {
    res.status(401).json({ detail: "Invalid or revoked API key" });
    return;
  }

  matched.lastUsedAt = utcnow();
  (req as Request & { apiKeyUserId?: string }).apiKeyUserId = matched.userId;
  next();
});

function serializeJob(job: GenerationJob) {
  return {
    job_id: job.id,
    user_id: job.userId,
    provider: job.provider,
    model: job.model,
    task_type: job.taskType,
    status: job.status,
    quality_status: job.qualityDecision,
    credits_reserved: job.reservedCredits,
    credits_charged: job.chargedCredits,
    credits_released: job.releasedCredits,
    refunded_credits: job.refundedCredits,
    infra_cost_credits: job.infraCostCredits,
    failure_reason: job.failureReason,
    output: job.outputPayload,
    quality_report: job.qualityReport,
    provider_request_id: job.providerRequestId,
    retry_of_job_id: job.retryOfJobId,
    reviewed_by: job.reviewedBy,
    review_notes: job.reviewNotes,
    reviewed_at: job.reviewedAt ? job.reviewedAt.toISOString() : null,
    created_at: job.createdAt.toISOString(),
    completed_at: job.completedAt ? job.completedAt.toISOString() : null,
  };
}

// Root interactive workbench for browser preview (and JSON for API clients)
app.get("/", (req: Request, res: Response) => {
  if (req.accepts("html") && !req.query.format) {
    res.type("html").send(renderConsoleHtml());
    return;
  }
  res.json({
    status: "ok",
    product: settings.appName,
    brand: settings.brand,
    version: settings.appVersion,
    philosophy: "Generate → Validate → Approve → Charge",
    endpoints: [
      "GET /health",
      "GET /v1/providers",
      "GET /v1/users",
      "POST /v1/users",
      "GET /v1/credits/balance?user_id=<USER_ID>",
      "GET /v1/credits/reservations",
      "POST /v1/credits/reservations/sweep",
      "GET /v1/credits/transactions",
      "GET /v1/generations",
      "POST /v1/generations?user_id=<USER_ID>",
      "GET /v1/generations/:job_id",
      "POST /v1/generations/:job_id/reconcile",
      "POST /v1/generations/:job_id/review",
      "POST /v1/generations/:job_id/retry",
      "POST /v1/generations/:job_id/refund",
      "POST /v1/generations/:job_id/cancel",
      "GET /v1/quality/evaluations/:job_id",
      "GET /v1/ledger",
      "GET /v1/policies",
      "POST /v1/policies",
      "GET /v1/analytics",
      "GET /v1/usage/summary",
      "GET /v1/api-keys",
      "POST /v1/api-keys",
      "GET /v1/webhooks",
      "POST /v1/webhooks",
      "POST /v1/experiments/run",
      "POST /v1/research/dataset/evaluate",
      "GET /v1/architecture/audit",
      "GET /v1/export/report?format=docx|pdf|csv|markdown|json",
      "GET /v1/audit-logs",
    ],
  });
});

app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    product: settings.appName,
    brand: settings.brand,
    version: settings.appVersion,
    philosophy: "Generate → Validate → Approve → Charge",
  });
});

app.get("/v1/providers", (_req: Request, res: Response) => {
  res.json({ providers: listProviders() });
});

// Users & Wallets
app.get("/v1/users", (_req: Request, res: Response) => {
  const credits = new CreditEngine(defaultStore);
  const users = Array.from(defaultStore.users.values()).map((u) => {
    const bal = credits.getBalance(u.id);
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      consecutive_failures: u.consecutiveFailures,
      available_credits: bal.available_credits,
      reserved_credits: bal.reserved_credits,
      total_credits: bal.total_credits,
      initial_credits: bal.initial_credits,
      net_charged: bal.net_charged,
      created_at: u.createdAt.toISOString(),
    };
  });
  res.json({ users });
});

app.post("/v1/users", (req: Request, res: Response) => {
  const { email, name = null, initial_credits = 1000.0 } = req.body ?? {};
  if (!email || typeof email !== "string") {
    res.status(422).json({ detail: "Field 'email' is required" });
    return;
  }

  if (defaultStore.usersByEmail.has(email)) {
    res.status(400).json({ detail: "User already exists" });
    return;
  }

  const startCredits = Number(initial_credits);
  const user: User = {
    id: newId(),
    email,
    name: typeof name === "string" ? name : null,
    isActive: true,
    initialCredits: startCredits,
    consecutiveFailures: 0,
    createdAt: utcnow(),
  };
  defaultStore.users.set(user.id, user);
  defaultStore.usersByEmail.set(user.email, user);

  const credits = new CreditEngine(defaultStore);
  const wallet = credits.ensureWallet(user.id, startCredits);

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    available_credits: wallet.availableCredits,
    reserved_credits: wallet.reservedCredits,
  });
});

app.post("/v1/users/:user_id/reset-guard", (req: Request, res: Response) => {
  const user = defaultStore.users.get(String(req.params.user_id));
  if (!user) {
    res.status(404).json({ detail: "User not found" });
    return;
  }
  user.consecutiveFailures = 0;
  defaultStore.auditLogs.push({
    id: newId(),
    entityType: "user",
    entityId: user.id,
    action: "abuse_guard_reset",
    actor: "operator",
    details: {},
    createdAt: utcnow(),
  });
  res.json({ status: "ok", consecutive_failures: user.consecutiveFailures });
});

app.get("/v1/credits/balance", (req: Request, res: Response) => {
  const apiKeyUserId = (req as Request & { apiKeyUserId?: string }).apiKeyUserId ?? "";
  const userId = typeof req.query.user_id === "string" && req.query.user_id ? req.query.user_id : apiKeyUserId;
  if (!userId) {
    res.status(422).json({ detail: "Query parameter 'user_id' is required (or pass X-API-Key)" });
    return;
  }

  const credits = new CreditEngine(defaultStore);
  try {
    const bal = credits.getBalance(userId);
    res.json(bal);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(404).json({ detail: message });
  }
});

// Generations (core + lifecycle)
app.get("/v1/generations", (req: Request, res: Response) => {
  const userId = typeof req.query.user_id === "string" ? req.query.user_id : "";
  const status = typeof req.query.status === "string" ? req.query.status : "";

  let jobs = Array.from(defaultStore.jobs.values());
  if (userId) jobs = jobs.filter((j) => j.userId === userId);
  if (status && status !== "all") jobs = jobs.filter((j) => j.status === status);
  jobs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  res.json({ jobs: jobs.map(serializeJob) });
});

app.post("/v1/generations", async (req: Request, res: Response) => {
  const apiKeyUserId = (req as Request & { apiKeyUserId?: string }).apiKeyUserId ?? "";
  const userId = typeof req.query.user_id === "string" && req.query.user_id ? req.query.user_id : apiKeyUserId;
  if (!userId) {
    res.status(422).json({ detail: "Query parameter 'user_id' is required (or pass X-API-Key)" });
    return;
  }

  const body = req.body ?? {};
  if (!body.input || typeof body.input !== "object" || Array.isArray(body.input)) {
    res.status(422).json({ detail: "Field 'input' object is required" });
    return;
  }

  const billing = body.billing && typeof body.billing === "object" ? body.billing : {};
  const reservation = Number(billing.reservation_credits ?? 10.0);
  const service = new JobService(defaultStore);

  try {
    const job = await service.createAndRunJob({
      userId,
      inputPayload: body.input as Record<string, unknown>,
      reservationCredits: reservation,
      provider: typeof body.provider === "string" ? body.provider : "mock",
      model: typeof body.model === "string" ? body.model : "mock-structured",
      taskType: typeof body.task_type === "string" ? body.task_type : "structured_text",
      acceptancePolicy:
        body.acceptance_policy && typeof body.acceptance_policy === "object"
          ? (body.acceptance_policy as Record<string, unknown>)
          : null,
      projectId: typeof body.project_id === "string" ? body.project_id : null,
      idempotencyKey: typeof body.idempotency_key === "string" ? body.idempotency_key : null,
      forceScenario: typeof body.force_scenario === "string" ? body.force_scenario : null,
    });

    res.json(serializeJob(job));
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      res.status(402).json({ detail: err.message });
      return;
    }
    if (err instanceof AbuseGuardError) {
      res.status(429).json({ detail: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ detail: `Internal error: ${message}` });
  }
});

app.get("/v1/generations/:job_id", (req: Request, res: Response) => {
  const jobId = String(req.params.job_id);
  const service = new JobService(defaultStore);
  const job = service.getJob(jobId);
  if (!job) {
    res.status(404).json({ detail: "Job not found" });
    return;
  }
  res.json(serializeJob(job));
});

app.post("/v1/generations/:job_id/reconcile", (req: Request, res: Response) => {
  const jobId = String(req.params.job_id);
  const resolution =
    req.body?.resolution === "succeed" ? "succeed" : ("fail" as "fail" | "succeed");
  const service = new JobService(defaultStore);
  try {
    const job = service.reconcilePending(jobId, resolution);
    res.json(serializeJob(job));
  } catch (err) {
    if (err instanceof JobServiceError) {
      res.status(400).json({ detail: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ detail: message });
  }
});

app.post("/v1/generations/:job_id/review", (req: Request, res: Response) => {
  const jobId = String(req.params.job_id);
  const decision = req.body?.decision === "approve" ? "approve" : "reject";
  const reviewer = typeof req.body?.reviewer === "string" ? req.body.reviewer : "operator";
  const notes = typeof req.body?.notes === "string" ? req.body.notes : "";
  const service = new JobService(defaultStore);
  try {
    const job = service.reviewManualJob({ jobId, decision, reviewer, notes });
    res.json(serializeJob(job));
  } catch (err) {
    if (err instanceof JobServiceError) {
      res.status(400).json({ detail: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ detail: message });
  }
});

app.post("/v1/generations/:job_id/retry", async (req: Request, res: Response) => {
  const jobId = String(req.params.job_id);
  const forceScenario =
    typeof req.body?.force_scenario === "string" ? req.body.force_scenario : "success";
  const service = new JobService(defaultStore);
  try {
    const job = await service.retryJob(jobId, forceScenario);
    res.json(serializeJob(job));
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      res.status(402).json({ detail: err.message });
      return;
    }
    if (err instanceof AbuseGuardError) {
      res.status(429).json({ detail: err.message });
      return;
    }
    if (err instanceof JobServiceError) {
      res.status(400).json({ detail: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ detail: message });
  }
});

app.post("/v1/generations/:job_id/refund", (req: Request, res: Response) => {
  const jobId = String(req.params.job_id);
  const reason = typeof req.body?.reason === "string" ? req.body.reason : "quality_dispute_refund";
  const service = new JobService(defaultStore);
  try {
    const job = service.refundJob(jobId, reason);
    res.json(serializeJob(job));
  } catch (err) {
    if (err instanceof JobServiceError || err instanceof CreditEngineError) {
      res.status(400).json({ detail: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ detail: message });
  }
});

app.post("/v1/generations/:job_id/cancel", (req: Request, res: Response) => {
  const jobId = String(req.params.job_id);
  const service = new JobService(defaultStore);
  try {
    const job = service.cancelJob(jobId);
    res.json(serializeJob(job));
  } catch (err) {
    if (err instanceof JobServiceError || err instanceof CreditEngineError) {
      res.status(400).json({ detail: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ detail: message });
  }
});

app.get("/v1/credits/reservations", (req: Request, res: Response) => {
  const userId = typeof req.query.user_id === "string" ? req.query.user_id : "";
  const wallet = userId ? defaultStore.walletsByUserId.get(userId) : null;
  let reservations = Array.from(defaultStore.reservations.values());
  if (wallet) {
    reservations = reservations.filter((r) => r.walletId === wallet.id);
  }
  reservations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  res.json({
    reservations: reservations.map((r) => ({
      id: r.id,
      wallet_id: r.walletId,
      job_id: r.jobId,
      amount: r.amount,
      status: r.status,
      expires_at: r.expiresAt.toISOString(),
      created_at: r.createdAt.toISOString(),
      settled_at: r.settledAt ? r.settledAt.toISOString() : null,
    })),
  });
});

app.post("/v1/credits/reservations/sweep", (_req: Request, res: Response) => {
  const service = new JobService(defaultStore);
  const swept = service.sweepExpiredReservations();
  res.json({
    swept_count: swept.length,
    swept,
  });
});

app.get("/v1/credits/transactions", (req: Request, res: Response) => {
  const userId = typeof req.query.user_id === "string" ? req.query.user_id : "";
  const wallet = userId ? defaultStore.walletsByUserId.get(userId) : null;
  const infraTypes = new Set([
    LedgerEntryType.PROVIDER_COST,
    LedgerEntryType.EVALUATION_COST,
    LedgerEntryType.INFRA_COST,
    LedgerEntryType.RETRY_COST,
  ]);
  let entries = defaultStore.ledgerEntries.filter((e) => !infraTypes.has(e.entryType));
  if (wallet) entries = entries.filter((e) => e.walletId === wallet.id);
  entries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  res.json({
    transactions: entries.map((e) => ({
      id: e.id,
      job_id: e.jobId,
      entry_type: e.entryType,
      amount: e.amount,
      balance_after: e.balanceAfter,
      description: e.description,
      idempotency_key: e.idempotencyKey,
      created_at: e.createdAt.toISOString(),
    })),
  });
});

app.get("/v1/quality/evaluations/:job_id", (req: Request, res: Response) => {
  const jobId = String(req.params.job_id);
  const evals = defaultStore.evaluations.filter((e) => e.jobId === jobId);
  if (evals.length === 0) {
    res.status(404).json({ detail: "Evaluation not found for job" });
    return;
  }
  const latest = evals[evals.length - 1];
  res.json({
    id: latest.id,
    job_id: latest.jobId,
    policy_version: latest.policyVersion,
    decision: latest.decision,
    score: latest.score,
    evaluator: latest.evaluator,
    report: latest.report,
    created_at: latest.createdAt.toISOString(),
  });
});

// Dual-Ledger endpoint
app.get("/v1/ledger", (req: Request, res: Response) => {
  const ledgerType = typeof req.query.ledger_type === "string" ? req.query.ledger_type : "all";
  const userId = typeof req.query.user_id === "string" ? req.query.user_id : "";
  const wallet = userId ? defaultStore.walletsByUserId.get(userId) : null;

  const infraTypes = new Set([
    LedgerEntryType.PROVIDER_COST,
    LedgerEntryType.EVALUATION_COST,
    LedgerEntryType.INFRA_COST,
    LedgerEntryType.RETRY_COST,
  ]);

  let entries = [...defaultStore.ledgerEntries];
  if (ledgerType === "user") {
    entries = entries.filter((e) => !infraTypes.has(e.entryType));
    if (wallet) entries = entries.filter((e) => e.walletId === wallet.id);
  } else if (ledgerType === "infra") {
    entries = entries.filter((e) => infraTypes.has(e.entryType));
  }

  entries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  res.json({
    entries: entries.map((e) => ({
      id: e.id,
      ledger: infraTypes.has(e.entryType) ? "INFRA_COST" : "USER_CREDIT",
      wallet_id: e.walletId,
      job_id: e.jobId,
      entry_type: e.entryType,
      amount: e.amount,
      balance_after: e.balanceAfter,
      description: e.description,
      idempotency_key: e.idempotencyKey,
      metadata: e.metadataJson,
      created_at: e.createdAt.toISOString(),
    })),
  });
});

// Quality Policies
app.get("/v1/policies", (_req: Request, res: Response) => {
  res.json({
    policies: Array.from(defaultStore.policies.values()).map((p) => ({
      id: p.id,
      name: p.name,
      task_type: p.taskType,
      schema_valid: p.schemaValid,
      minimum_completeness: p.minimumCompleteness,
      minimum_score: p.minimumScore,
      require_human_approval: p.requireHumanApproval,
      max_retries: p.maxRetries,
      max_consecutive_failures: p.maxConsecutiveFailures,
      updated_at: p.updatedAt.toISOString(),
    })),
  });
});

app.post("/v1/policies", (req: Request, res: Response) => {
  const body = req.body ?? {};
  const taskType = typeof body.task_type === "string" ? body.task_type : "structured_text";
  const existing = defaultStore.policies.get(taskType);

  const policy = {
    id: taskType,
    name: typeof body.name === "string" ? body.name : existing?.name ?? `${taskType} Policy`,
    taskType,
    schemaValid: body.schema_valid !== undefined ? Boolean(body.schema_valid) : true,
    minimumCompleteness:
      body.minimum_completeness !== undefined ? Number(body.minimum_completeness) : 1.0,
    minimumScore: body.minimum_score !== undefined ? Number(body.minimum_score) : 0.7,
    requireHumanApproval: Boolean(body.require_human_approval),
    maxRetries: body.max_retries !== undefined ? Number(body.max_retries) : 2,
    maxConsecutiveFailures:
      body.max_consecutive_failures !== undefined ? Number(body.max_consecutive_failures) : 5,
    schema: existing?.schema ?? null,
    updatedAt: utcnow(),
  };

  defaultStore.policies.set(taskType, policy);
  defaultStore.auditLogs.push({
    id: newId(),
    entityType: "policy",
    entityId: policy.id,
    action: "policy_updated",
    actor: "operator",
    details: {
      schema_valid: policy.schemaValid,
      minimum_completeness: policy.minimumCompleteness,
      minimum_score: policy.minimumScore,
      require_human_approval: policy.requireHumanApproval,
    },
    createdAt: utcnow(),
  });

  res.json({
    id: policy.id,
    name: policy.name,
    task_type: policy.taskType,
    schema_valid: policy.schemaValid,
    minimum_completeness: policy.minimumCompleteness,
    minimum_score: policy.minimumScore,
    require_human_approval: policy.requireHumanApproval,
    max_retries: policy.maxRetries,
    max_consecutive_failures: policy.maxConsecutiveFailures,
    updated_at: policy.updatedAt.toISOString(),
  });
});

// Goodput Economics & Analytics
app.get("/v1/analytics", (req: Request, res: Response) => {
  const userId = typeof req.query.user_id === "string" ? req.query.user_id : "";
  const allJobs = Array.from(defaultStore.jobs.values());
  const jobs = userId ? allJobs.filter((j) => j.userId === userId) : allJobs;

  const totalJobs = jobs.length;
  const succeeded = jobs.filter((j) => j.status === "succeeded").length;
  const failed = jobs.filter((j) => j.status === "failed").length;
  const pending = jobs.filter((j) => j.status === "provider_pending").length;
  const manualReview = jobs.filter((j) => j.status === "manual_review").length;

  const totalCharged = jobs.reduce((acc, j) => acc + j.chargedCredits, 0);
  const totalRefunded = jobs.reduce((acc, j) => acc + j.refundedCredits, 0);
  const netRevenue = Math.max(0, totalCharged - totalRefunded);
  const totalSavedUserCredits = jobs.reduce((acc, j) => acc + j.releasedCredits, 0);
  const totalInfraCost = jobs.reduce((acc, j) => acc + j.infraCostCredits, 0);
  const traditionalBillingTotal = totalCharged + totalSavedUserCredits;
  const goodputRate = totalJobs > 0 ? Number(((succeeded / totalJobs) * 100).toFixed(1)) : 0;

  res.json({
    total_jobs: totalJobs,
    succeeded,
    failed,
    provider_pending: pending,
    manual_review: manualReview,
    goodput_rate_percent: goodputRate,
    user_credits_charged: Number(netRevenue.toFixed(2)),
    user_credits_saved: Number(totalSavedUserCredits.toFixed(2)),
    traditional_compute_would_charge: Number(traditionalBillingTotal.toFixed(2)),
    infra_cost_total: Number(totalInfraCost.toFixed(2)),
    platform_net_margin: Number((netRevenue - totalInfraCost).toFixed(2)),
  });
});

app.get("/v1/usage/summary", (req: Request, res: Response) => {
  const userId = typeof req.query.user_id === "string" ? req.query.user_id : "";
  const allJobs = Array.from(defaultStore.jobs.values());
  const jobs = userId ? allJobs.filter((j) => j.userId === userId) : allJobs;
  const succeeded = jobs.filter((j) => j.status === "succeeded").length;
  const totalCharged = jobs.reduce((acc, j) => acc + j.chargedCredits, 0);
  const totalRefunded = jobs.reduce((acc, j) => acc + j.refundedCredits, 0);
  const totalSaved = jobs.reduce((acc, j) => acc + j.releasedCredits, 0);
  const totalInfra = jobs.reduce((acc, j) => acc + j.infraCostCredits, 0);
  res.json({
    total_jobs: jobs.length,
    succeeded,
    goodput_rate_percent: jobs.length > 0 ? Number(((succeeded / jobs.length) * 100).toFixed(1)) : 0,
    credits_charged: Number(Math.max(0, totalCharged - totalRefunded).toFixed(2)),
    credits_saved: Number(totalSaved.toFixed(2)),
    infra_cost_total: Number(totalInfra.toFixed(2)),
  });
});

// Developer Portal: API Keys & Signed Webhooks
app.get("/v1/api-keys", (_req: Request, res: Response) => {
  const keys = Array.from(defaultStore.apiKeys.values()).map((k) => ({
    id: k.id,
    name: k.name,
    prefix: k.prefix,
    user_id: k.userId,
    active: k.active,
    last_used_at: k.lastUsedAt ? k.lastUsedAt.toISOString() : null,
    created_at: k.createdAt.toISOString(),
  }));
  res.json({ api_keys: keys });
});

app.post("/v1/api-keys", (req: Request, res: Response) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "Developer API Key";
  const userId =
    typeof req.body?.user_id === "string" && req.body.user_id
      ? req.body.user_id
      : Array.from(defaultStore.users.keys())[0] ?? "";
  const rawKey = "soabi_live_" + randomBytes(16).toString("hex");
  const record = {
    id: newId(),
    name: name || "Developer API Key",
    prefix: rawKey.slice(0, 18) + "...",
    keyHash: createHash("sha256").update(rawKey).digest("hex"),
    userId,
    active: true,
    lastUsedAt: null,
    createdAt: utcnow(),
  };
  defaultStore.apiKeys.set(record.id, record);
  defaultStore.auditLogs.push({
    id: newId(),
    entityType: "api_key",
    entityId: record.id,
    action: "api_key_created",
    actor: "developer",
    details: { name: record.name, prefix: record.prefix },
    createdAt: utcnow(),
  });
  res.json({
    id: record.id,
    name: record.name,
    prefix: record.prefix,
    secret_key: rawKey,
    user_id: record.userId,
    created_at: record.createdAt.toISOString(),
  });
});

app.delete("/v1/api-keys/:id", (req: Request, res: Response) => {
  const id = String(req.params.id);
  const key = defaultStore.apiKeys.get(id);
  if (!key) {
    res.status(404).json({ detail: "API key not found" });
    return;
  }
  key.active = false;
  defaultStore.auditLogs.push({
    id: newId(),
    entityType: "api_key",
    entityId: key.id,
    action: "api_key_revoked",
    actor: "developer",
    details: { prefix: key.prefix },
    createdAt: utcnow(),
  });
  res.json({ status: "revoked", id: key.id });
});

app.get("/v1/webhooks", (_req: Request, res: Response) => {
  const endpoints = Array.from(defaultStore.webhooks.values()).map((w) => ({
    id: w.id,
    url: w.url,
    events: w.events,
    active: w.active,
    created_at: w.createdAt.toISOString(),
  }));
  const deliveries = [...defaultStore.webhookDeliveries]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 50)
    .map((d) => ({
      id: d.id,
      webhook_id: d.webhookId,
      event_id: d.eventId,
      event_type: d.eventType,
      job_id: d.jobId,
      signature: d.signature,
      status_code: d.statusCode,
      delivered: d.delivered,
      payload: d.payload,
      created_at: d.createdAt.toISOString(),
    }));
  res.json({ endpoints, deliveries, supported_events: WEBHOOK_EVENT_TYPES });
});

app.post("/v1/webhooks", (req: Request, res: Response) => {
  const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
  if (!url) {
    res.status(422).json({ detail: "Field 'url' is required" });
    return;
  }
  const events = Array.isArray(req.body?.events) && req.body.events.length > 0 ? req.body.events : ["*"];
  const secret = "whsec_" + randomBytes(12).toString("hex");
  const hook = {
    id: newId(),
    url,
    secret,
    events,
    active: true,
    createdAt: utcnow(),
  };
  defaultStore.webhooks.set(hook.id, hook);
  defaultStore.auditLogs.push({
    id: newId(),
    entityType: "webhook",
    entityId: hook.id,
    action: "webhook_registered",
    actor: "developer",
    details: { url: hook.url, events: hook.events },
    createdAt: utcnow(),
  });
  res.json({
    id: hook.id,
    url: hook.url,
    secret: hook.secret,
    events: hook.events,
    active: hook.active,
    created_at: hook.createdAt.toISOString(),
  });
});

app.delete("/v1/webhooks/:id", (req: Request, res: Response) => {
  const id = String(req.params.id);
  const hook = defaultStore.webhooks.get(id);
  if (!hook) {
    res.status(404).json({ detail: "Webhook not found" });
    return;
  }
  defaultStore.webhooks.delete(id);
  res.json({ status: "deleted", id });
});

// Automated Experiment Suite (Section 15: E1-E9 & Baseline A/B/C)
app.post("/v1/experiments/run", async (_req: Request, res: Response) => {
  try {
    const report = await runBenchmarkExperiments();
    defaultStore.auditLogs.push({
      id: newId(),
      entityType: "experiment_suite",
      entityId: "E1-E9",
      action: "benchmark_executed",
      actor: "qa_harness",
      details: report.summary,
      createdAt: utcnow(),
    });
    res.json(report);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ detail: message });
  }
});

app.post("/v1/research/dataset/evaluate", (_req: Request, res: Response) => {
  const result = runGroundTruthDatasetBenchmark();
  defaultStore.auditLogs.push({
    id: newId(),
    entityType: "research_dataset",
    entityId: "DS-01..DS-10",
    action: "dataset_evaluated",
    actor: "research_team",
    details: result.metrics,
    createdAt: utcnow(),
  });
  res.json(result);
});

app.get("/v1/research/dataset/evaluate", (_req: Request, res: Response) => {
  res.json(runGroundTruthDatasetBenchmark());
});

app.get("/v1/audit-logs", (_req: Request, res: Response) => {
  const logs = [...defaultStore.auditLogs]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 100);
  res.json({
    logs: logs.map((l) => ({
      id: l.id,
      entity_type: l.entityType,
      entity_id: l.entityId,
      action: l.action,
      actor: l.actor,
      details: l.details,
      created_at: l.createdAt.toISOString(),
    })),
  });
});

// Independent System Audit & Export Engine
app.get("/v1/architecture/audit", (_req: Request, res: Response) => {
  res.json(runLiveSystemAudit(defaultStore));
});

app.get("/v1/export/report", async (req: Request, res: Response) => {
  const format = typeof req.query.format === "string" ? req.query.format.toLowerCase() : "json";
  try {
    if (format === "docx") {
      const buf = await buildDocxReportBuffer(defaultStore);
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
      res.setHeader("Content-Disposition", 'attachment; filename="soabi-architecture-audit-report.docx"');
      res.send(buf);
      return;
    }
    if (format === "pdf") {
      const buf = await buildPdfReportBuffer(defaultStore);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'attachment; filename="soabi-architecture-audit-report.pdf"');
      res.send(buf);
      return;
    }
    if (format === "csv") {
      const csv = await buildCsvReportString(defaultStore);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="soabi-benchmark-dataset.csv"');
      res.send(csv);
      return;
    }
    const { markdown, jsonPayload } = await buildLiveMarkdownReport(defaultStore);
    if (format === "markdown" || format === "md") {
      res.setHeader("Content-Type", "text/markdown; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="soabi-architecture-audit-report.md"');
      res.send(markdown);
      return;
    }
    if (req.query.download === "1") {
      res.setHeader("Content-Disposition", 'attachment; filename="soabi-architecture-audit-report.json"');
    }
    res.json(jsonPayload);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ detail: message });
  }
});

const port = settings.port || 3000;
const isServerlessOrTest =
  Boolean(process.env.VERCEL) ||
  process.env.NODE_ENV === "test" ||
  process.argv.some((a) => a.includes("test"));

if (!isServerlessOrTest) {
  initStore().then(() => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`${settings.appName} listening on http://0.0.0.0:${port}`);
    });
  });
}

export { app };
export default app;
