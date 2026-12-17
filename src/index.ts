import express, { Request, Response } from "express";
import cors from "cors";
import { settings } from "./config.js";
import { CreditEngine, InsufficientCreditsError } from "./creditEngine.js";
import { JobService, JobServiceError } from "./jobService.js";
import { GenerationJob, User, defaultStore, newId, utcnow } from "./models.js";

const app = express();

app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());

function serializeJob(job: GenerationJob) {
  return {
    job_id: job.id,
    status: job.status,
    quality_status: job.qualityDecision,
    credits_reserved: job.reservedCredits,
    credits_charged: job.chargedCredits,
    credits_released: job.releasedCredits,
    failure_reason: job.failureReason,
    output: job.outputPayload,
    quality_report: job.qualityReport,
    provider_request_id: job.providerRequestId,
    created_at: job.createdAt.toISOString(),
    completed_at: job.completedAt ? job.completedAt.toISOString() : null,
  };
}

// Root info endpoint for browser preview
app.get("/", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    product: settings.appName,
    brand: settings.brand,
    version: settings.appVersion,
    philosophy: "Generate → Validate → Approve → Charge",
    endpoints: [
      "GET /health",
      "POST /v1/users",
      "GET /v1/credits/balance?user_id=<USER_ID>",
      "POST /v1/generations?user_id=<USER_ID>",
      "GET /v1/generations/:job_id",
      "POST /v1/generations/:job_id/reconcile",
    ],
  });
});

// Health
app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    product: settings.appName,
    brand: settings.brand,
    version: settings.appVersion,
    philosophy: "Generate → Validate → Approve → Charge",
  });
});

// Users & Wallets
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

  const user: User = {
    id: newId(),
    email,
    name: typeof name === "string" ? name : null,
    isActive: true,
    createdAt: utcnow(),
  };
  defaultStore.users.set(user.id, user);
  defaultStore.usersByEmail.set(user.email, user);

  const credits = new CreditEngine(defaultStore);
  const wallet = credits.ensureWallet(user.id, Number(initial_credits));

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    available_credits: wallet.availableCredits,
    reserved_credits: wallet.reservedCredits,
  });
});

app.get("/v1/credits/balance", (req: Request, res: Response) => {
  const userId = typeof req.query.user_id === "string" ? req.query.user_id : "";
  if (!userId) {
    res.status(422).json({ detail: "Query parameter 'user_id' is required" });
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

// Generations (core)
app.post("/v1/generations", async (req: Request, res: Response) => {
  const userId = typeof req.query.user_id === "string" ? req.query.user_id : "";
  if (!userId) {
    res.status(422).json({ detail: "Query parameter 'user_id' is required" });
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
          : { schema_valid: true, minimum_completeness: 1.0 },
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
  const service = new JobService(defaultStore);
  try {
    const job = service.reconcilePending(jobId);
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

const port = settings.port || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`${settings.appName} listening on http://0.0.0.0:${port}`);
});
