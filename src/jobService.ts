import { randomUUID } from "node:crypto";
import { settings } from "./config.js";
import { CreditEngine, InsufficientCreditsError } from "./creditEngine.js";
import {
  GenerationJob,
  InMemoryStore,
  JobStatus,
  LedgerEntryType,
  QualityDecision,
  QualityEvaluation,
  QualityPolicy,
  newId,
  utcnow,
} from "./models.js";
import { getProvider } from "./provider.js";
import { evaluateOutput } from "./qualityEngine.js";
import { emitWebhookEvent } from "./webhooks.js";

export class JobServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JobServiceError";
  }
}

export class AbuseGuardError extends JobServiceError {
  constructor(message: string) {
    super(message);
    this.name = "AbuseGuardError";
  }
}

export class JobService {
  private readonly credits: CreditEngine;

  constructor(private readonly store: InMemoryStore) {
    this.credits = new CreditEngine(store);
  }

  private audit(
    entityType: string,
    entityId: string,
    action: string,
    details: Record<string, unknown> = {},
    actor = "system"
  ): void {
    this.store.auditLogs.push({
      id: newId(),
      entityType,
      entityId,
      action,
      actor,
      details,
      createdAt: utcnow(),
    });
  }

  getActivePolicy(taskType = "structured_text"): QualityPolicy {
    for (const p of this.store.policies.values()) {
      if (p.taskType === taskType) {
        return p;
      }
    }
    return {
      id: "default-structured",
      name: "Default Structured Quality Policy",
      taskType,
      schemaValid: settings.defaultSchemaStrict,
      minimumCompleteness: 1.0,
      minimumScore: 0.7,
      requireHumanApproval: false,
      maxRetries: settings.maxRetries,
      maxConsecutiveFailures: 5,
      schema: null,
      updatedAt: utcnow(),
    };
  }

  async createAndRunJob(params: {
    userId: string;
    inputPayload: Record<string, unknown>;
    reservationCredits: number;
    provider?: string;
    model?: string;
    taskType?: string;
    acceptancePolicy?: Record<string, unknown> | null;
    projectId?: string | null;
    idempotencyKey?: string | null;
    forceScenario?: string | null;
    retryOfJobId?: string | null;
  }): Promise<GenerationJob> {
    const {
      userId,
      reservationCredits,
      provider = "mock",
      model = "mock-structured",
      taskType = "structured_text",
      acceptancePolicy,
      projectId = null,
      idempotencyKey,
      forceScenario,
      retryOfJobId = null,
    } = params;

    const idem = idempotencyKey || `job:${randomUUID().replace(/-/g, "")}`;

    const existingJob = this.store.jobsByIdempotencyKey.get(idem);
    if (existingJob) {
      return existingJob;
    }

    const activePolicy = this.getActivePolicy(taskType);
    const user = this.store.users.get(userId);
    if (user && user.consecutiveFailures >= activePolicy.maxConsecutiveFailures) {
      this.audit(
        "user",
        userId,
        "abuse_guard_triggered",
        { consecutive_failures: user.consecutiveFailures, limit: activePolicy.maxConsecutiveFailures },
        "fraud_guard"
      );
      throw new AbuseGuardError(
        `Abuse protection triggered: ${user.consecutiveFailures} consecutive failures reached limit (${activePolicy.maxConsecutiveFailures}). Reset or contact admin.`
      );
    }

    const effectivePolicy: Record<string, unknown> = acceptancePolicy ?? {
      schema_valid: activePolicy.schemaValid,
      minimum_completeness: activePolicy.minimumCompleteness,
      minimum_score: activePolicy.minimumScore,
      require_human_approval: activePolicy.requireHumanApproval,
      ...(activePolicy.schema ? { schema: activePolicy.schema } : {}),
    };

    const inputPayload = forceScenario
      ? { ...params.inputPayload, _scenario: forceScenario }
      : { ...params.inputPayload };

    const job: GenerationJob = {
      id: newId(),
      userId,
      projectId,
      provider,
      model,
      taskType,
      inputPayload,
      acceptancePolicy: effectivePolicy,
      status: JobStatus.CREATED,
      reservedCredits: 0.0,
      chargedCredits: 0.0,
      releasedCredits: 0.0,
      refundedCredits: 0.0,
      infraCostCredits: 0.0,
      outputPayload: null,
      qualityDecision: null,
      qualityReport: null,
      failureReason: null,
      providerRequestId: null,
      attemptCount: 0,
      retryOfJobId,
      reviewedBy: null,
      reviewNotes: null,
      reviewedAt: null,
      idempotencyKey: idem,
      createdAt: utcnow(),
      updatedAt: utcnow(),
      completedAt: null,
    };

    this.store.jobs.set(job.id, job);
    this.store.jobsByIdempotencyKey.set(idem, job);
    this.audit("job", job.id, retryOfJobId ? "retry_created" : "created", {
      provider,
      model,
      retry_of: retryOfJobId,
    });
    emitWebhookEvent(this.store, "generation.created", job.id, { provider, model, user_id: userId });

    // Step 1: Reserve credits
    try {
      const reservation = this.credits.reserveCredits({
        userId,
        jobId: job.id,
        amount: reservationCredits,
        idempotencyKey: `reserve:${job.id}`,
      });
      job.status = JobStatus.CREDITS_RESERVED;
      job.reservedCredits = reservation.amount;
      job.updatedAt = utcnow();
      this.audit("job", job.id, "credits_reserved", { amount: reservation.amount });
      emitWebhookEvent(this.store, "credits.reserved", job.id, { amount: reservation.amount, user_id: userId });
    } catch (err) {
      if (err instanceof InsufficientCreditsError) {
        job.status = JobStatus.FAILED;
        job.failureReason = err.message;
        job.updatedAt = utcnow();
      }
      throw err;
    }

    // Step 2: Call provider
    job.status = JobStatus.GENERATION_RUNNING;
    job.attemptCount += 1;
    job.updatedAt = utcnow();

    const providerClient = getProvider(provider);
    let response;
    try {
      response = await providerClient.generate({
        model,
        inputPayload,
        timeoutSeconds: settings.providerTimeoutSeconds,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      job.status = JobStatus.FAILED;
      job.failureReason = `provider_exception: ${message}`;
      this.credits.releaseReservation({ jobId: job.id, reason: "provider_exception" });
      job.releasedCredits = job.reservedCredits;
      job.infraCostCredits = 0.5;
      this.credits.recordInfraCost({
        jobId: job.id,
        amount: 0.5,
        costType: LedgerEntryType.PROVIDER_COST,
        description: "Exception cost",
      });
      if (user) user.consecutiveFailures += 1;
      job.completedAt = utcnow();
      job.updatedAt = utcnow();
      return job;
    }

    if (response.timedOut) {
      job.status = JobStatus.PROVIDER_PENDING;
      job.failureReason = "provider_timeout";
      job.providerRequestId = response.requestId;
      if (response.cost > 0) {
        job.infraCostCredits += response.cost;
        this.credits.recordInfraCost({
          jobId: job.id,
          amount: response.cost,
          costType: LedgerEntryType.PROVIDER_COST,
          description: `Pending provider timeout compute cost (${provider})`,
          idempotencyKey: `provider_cost:${job.id}`,
        });
      }
      job.updatedAt = utcnow();
      this.audit("job", job.id, "provider_timeout", { request_id: response.requestId });
      emitWebhookEvent(this.store, "billing.reconciliation_required", job.id, {
        reason: "provider_timeout",
        reserved_credits: job.reservedCredits,
      });
      return job;
    }

    job.providerRequestId = response.requestId;
    job.outputPayload =
      typeof response.output === "object" &&
      response.output !== null &&
      !Array.isArray(response.output)
        ? (response.output as Record<string, unknown>)
        : { raw: response.output };
    job.status = JobStatus.OUTPUT_RECEIVED;
    job.updatedAt = utcnow();

    // Always record infra cost (even on failure)
    job.infraCostCredits += response.cost;
    this.credits.recordInfraCost({
      jobId: job.id,
      amount: response.cost,
      costType: retryOfJobId ? LedgerEntryType.RETRY_COST : LedgerEntryType.PROVIDER_COST,
      description: `${retryOfJobId ? "Retry" : "Provider"} cost (${provider}) for ${response.requestId}`,
      idempotencyKey: `provider_cost:${job.id}`,
    });

    if (!response.success) {
      job.status = JobStatus.FAILED;
      job.failureReason = response.error ?? "provider_error";
      this.credits.releaseReservation({ jobId: job.id, reason: job.failureReason });
      job.releasedCredits = job.reservedCredits;
      if (user) user.consecutiveFailures += 1;
      job.completedAt = utcnow();
      job.updatedAt = utcnow();
      this.audit("job", job.id, "provider_failed", { reason: job.failureReason });
      emitWebhookEvent(this.store, "credits.released", job.id, { amount: job.releasedCredits, reason: job.failureReason });
      emitWebhookEvent(this.store, "generation.failed", job.id, { reason: job.failureReason });
      return job;
    }

    // Step 3: Quality validation
    return this.evaluateAndSettleJob(job, response.output, taskType, user);
  }

  private evaluateAndSettleJob(
    job: GenerationJob,
    output: unknown,
    taskType: string,
    user?: { consecutiveFailures: number }
  ): GenerationJob {
    job.status = JobStatus.QUALITY_CHECKING;
    job.updatedAt = utcnow();

    const [decision, report] = evaluateOutput(output, taskType, job.acceptancePolicy);

    if (settings.evaluationCostCredits > 0) {
      job.infraCostCredits += settings.evaluationCostCredits;
      this.credits.recordInfraCost({
        jobId: job.id,
        amount: settings.evaluationCostCredits,
        costType: LedgerEntryType.EVALUATION_COST,
        description: `Quality evaluation cost for job ${job.id}`,
      });
    }

    const evaluation: QualityEvaluation = {
      id: newId(),
      jobId: job.id,
      policyVersion: "v1",
      decision,
      score: typeof report.score === "number" ? report.score : null,
      report,
      evaluator: "schema_validator_v1",
      createdAt: utcnow(),
    };
    this.store.evaluations.push(evaluation);
    job.qualityDecision = decision;
    job.qualityReport = report;

    if (decision === QualityDecision.PASSED) {
      job.status = JobStatus.QUALITY_PASSED;
      const [, charged] = this.credits.commitReservation({
        jobId: job.id,
        idempotencyKey: `commit:${job.id}`,
      });
      job.chargedCredits = charged;
      job.status = JobStatus.SUCCEEDED;
      job.completedAt = utcnow();
      job.updatedAt = utcnow();
      if (user) user.consecutiveFailures = 0;
      this.audit("job", job.id, "succeeded", { charged });
      emitWebhookEvent(this.store, "quality.passed", job.id, { score: report.score });
      emitWebhookEvent(this.store, "credits.committed", job.id, { charged });
      emitWebhookEvent(this.store, "generation.completed", job.id, { status: job.status, charged });
    } else if (decision === QualityDecision.MANUAL) {
      job.status = JobStatus.MANUAL_REVIEW;
      job.updatedAt = utcnow();
      this.audit("job", job.id, "manual_review_queued", {
        score: report.score,
      });
    } else {
      job.status = JobStatus.QUALITY_FAILED;
      job.failureReason =
        typeof report.failure_reason === "string" ? report.failure_reason : "quality_failed";
      this.credits.releaseReservation({
        jobId: job.id,
        reason: job.failureReason,
        idempotencyKey: `release:${job.id}`,
      });
      job.releasedCredits = job.reservedCredits;
      job.status = JobStatus.FAILED;
      job.completedAt = utcnow();
      job.updatedAt = utcnow();
      if (user) user.consecutiveFailures += 1;
      this.audit("job", job.id, "failed", { reason: job.failureReason });
      emitWebhookEvent(this.store, "quality.failed", job.id, { reason: job.failureReason });
      emitWebhookEvent(this.store, "credits.released", job.id, { amount: job.releasedCredits, reason: job.failureReason });
      emitWebhookEvent(this.store, "generation.failed", job.id, { reason: job.failureReason });
    }

    return job;
  }

  getJob(jobId: string): GenerationJob | null {
    return this.store.jobs.get(jobId) ?? null;
  }

  reconcilePending(jobId: string, resolution: "fail" | "succeed" = "fail"): GenerationJob {
    const job = this.getJob(jobId);
    if (!job || job.status !== JobStatus.PROVIDER_PENDING) {
      throw new JobServiceError("Job is not in PROVIDER_PENDING state");
    }

    const user = this.store.users.get(job.userId);

    if (resolution === "succeed") {
      const recoveredOutput = {
        title: "Recovered Generation Output",
        summary:
          "Provider response recovered cleanly during timeout reconciliation and passed quality validation.",
        features: ["Safe timeout hold", "Late-arrival reconciliation", "Success-only commit"],
        status: "ready",
        metadata: { provider: job.provider, reconciled: true },
      };
      job.outputPayload = recoveredOutput;
      return this.evaluateAndSettleJob(job, recoveredOutput, job.taskType, user);
    }

    this.credits.releaseReservation({ jobId: job.id, reason: "reconciled_timeout" });
    job.releasedCredits = job.reservedCredits;
    job.status = JobStatus.FAILED;
    job.failureReason = "reconciled_as_failed_timeout";
    job.completedAt = utcnow();
    job.updatedAt = utcnow();
    if (user) user.consecutiveFailures += 1;
    this.audit("job", job.id, "reconciled_failed");
    return job;
  }

  reviewManualJob(params: {
    jobId: string;
    decision: "approve" | "reject";
    reviewer?: string;
    notes?: string;
  }): GenerationJob {
    const { jobId, decision, reviewer = "operator", notes = "" } = params;
    const job = this.getJob(jobId);
    if (!job || job.status !== JobStatus.MANUAL_REVIEW) {
      throw new JobServiceError("Job is not in MANUAL_REVIEW state");
    }

    const user = this.store.users.get(job.userId);
    job.reviewedBy = reviewer;
    job.reviewNotes = notes || null;
    job.reviewedAt = utcnow();

    if (decision === "approve") {
      const [, charged] = this.credits.commitReservation({
        jobId: job.id,
        idempotencyKey: `commit:${job.id}`,
      });
      job.qualityDecision = QualityDecision.PASSED;
      job.chargedCredits = charged;
      job.status = JobStatus.SUCCEEDED;
      job.completedAt = utcnow();
      job.updatedAt = utcnow();
      if (user) user.consecutiveFailures = 0;
      this.audit("job", job.id, "manual_approved", { reviewer, charged, notes }, reviewer);
    } else {
      job.qualityDecision = QualityDecision.FAILED;
      job.failureReason = notes ? `manual_rejected: ${notes}` : "manual_review_rejected";
      this.credits.releaseReservation({
        jobId: job.id,
        reason: job.failureReason,
        idempotencyKey: `release:${job.id}`,
      });
      job.releasedCredits = job.reservedCredits;
      job.status = JobStatus.FAILED;
      job.completedAt = utcnow();
      job.updatedAt = utcnow();
      if (user) user.consecutiveFailures += 1;
      this.audit("job", job.id, "manual_rejected", { reviewer, notes }, reviewer);
    }

    return job;
  }

  async retryJob(jobId: string, forceScenario = "success"): Promise<GenerationJob> {
    const original = this.getJob(jobId);
    if (!original) {
      throw new JobServiceError("Job not found");
    }
    if (original.status !== JobStatus.FAILED) {
      throw new JobServiceError("Only FAILED jobs can be retried");
    }

    const policy = this.getActivePolicy(original.taskType);
    let existingRetries = 0;
    for (const j of this.store.jobs.values()) {
      if (j.retryOfJobId === original.id) existingRetries += 1;
    }
    if (existingRetries >= policy.maxRetries) {
      throw new JobServiceError(`Retry limit reached (max ${policy.maxRetries})`);
    }

    const cleanInput = { ...original.inputPayload };
    delete cleanInput._scenario;

    return this.createAndRunJob({
      userId: original.userId,
      inputPayload: cleanInput,
      reservationCredits: original.reservedCredits || 25,
      provider: original.provider,
      model: original.model,
      taskType: original.taskType,
      acceptancePolicy: original.acceptancePolicy,
      projectId: original.projectId,
      forceScenario,
      retryOfJobId: original.id,
    });
  }

  refundJob(jobId: string, reason = "quality_dispute_refund"): GenerationJob {
    const job = this.getJob(jobId);
    if (!job) {
      throw new JobServiceError("Job not found");
    }
    if (job.status !== JobStatus.SUCCEEDED || job.chargedCredits <= 0) {
      throw new JobServiceError("Only SUCCEEDED jobs with charged credits can be refunded");
    }
    if (job.refundedCredits > 0) {
      throw new JobServiceError("Job has already been refunded");
    }

    this.credits.refundCommitted({
      jobId: job.id,
      amount: job.chargedCredits,
      reason,
      idempotencyKey: `refund:${job.id}`,
    });
    job.refundedCredits = job.chargedCredits;
    job.updatedAt = utcnow();
    this.audit("job", job.id, "refunded", { amount: job.refundedCredits, reason }, "operator");
    return job;
  }

  cancelJob(jobId: string): GenerationJob {
    const job = this.getJob(jobId);
    if (!job) {
      throw new JobServiceError("Job not found");
    }
    if (
      job.status !== JobStatus.MANUAL_REVIEW &&
      job.status !== JobStatus.PROVIDER_PENDING &&
      job.status !== JobStatus.CREDITS_RESERVED
    ) {
      throw new JobServiceError(`Cannot cancel job in status ${job.status}`);
    }

    this.credits.releaseReservation({
      jobId: job.id,
      reason: "user_cancelled",
      idempotencyKey: `release:${job.id}`,
    });
    job.releasedCredits = job.reservedCredits;
    job.status = JobStatus.CANCELLED;
    job.failureReason = "cancelled_by_user";
    job.completedAt = utcnow();
    job.updatedAt = utcnow();
    this.audit("job", job.id, "cancelled", { released: job.releasedCredits }, "user");
    emitWebhookEvent(this.store, "credits.released", job.id, { amount: job.releasedCredits, reason: "cancelled" });
    emitWebhookEvent(this.store, "generation.cancelled", job.id, { status: job.status });
    return job;
  }

  sweepExpiredReservations(now = utcnow()): Array<{ job_id: string; reservation_id: string; released_credits: number }> {
    const expired = this.credits.expireStaleReservations(now);
    const swept: Array<{ job_id: string; reservation_id: string; released_credits: number }> = [];
    for (const item of expired) {
      const job = this.getJob(item.jobId);
      if (job) {
        job.releasedCredits = item.amount;
        job.status = JobStatus.EXPIRED;
        job.failureReason = "reservation_ttl_expired";
        job.completedAt = now;
        job.updatedAt = now;
        this.audit("job", job.id, "reservation_expired", { released: item.amount }, "ttl_sweeper");
        emitWebhookEvent(this.store, "credits.released", job.id, {
          amount: item.amount,
          reason: "reservation_ttl_expired",
        });
      }
      swept.push({
        job_id: item.jobId,
        reservation_id: item.reservationId,
        released_credits: item.amount,
      });
    }
    return swept;
  }
}
