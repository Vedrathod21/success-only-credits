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
  newId,
  utcnow,
} from "./models.js";
import { getProvider } from "./provider.js";
import { evaluateOutput } from "./qualityEngine.js";

export class JobServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JobServiceError";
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
    details: Record<string, unknown> = {}
  ): void {
    this.store.auditLogs.push({
      id: newId(),
      entityType,
      entityId,
      action,
      actor: "system",
      details,
      createdAt: utcnow(),
    });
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
    } = params;

    const idem = idempotencyKey || `job:${randomUUID().replace(/-/g, "")}`;

    const existingJob = this.store.jobsByIdempotencyKey.get(idem);
    if (existingJob) {
      return existingJob;
    }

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
      acceptancePolicy: acceptancePolicy ?? {
        schema_valid: true,
        minimum_completeness: 1.0,
      },
      status: JobStatus.CREATED,
      reservedCredits: 0.0,
      chargedCredits: 0.0,
      releasedCredits: 0.0,
      outputPayload: null,
      qualityDecision: null,
      qualityReport: null,
      failureReason: null,
      providerRequestId: null,
      attemptCount: 0,
      idempotencyKey: idem,
      createdAt: utcnow(),
      updatedAt: utcnow(),
      completedAt: null,
    };

    this.store.jobs.set(job.id, job);
    this.store.jobsByIdempotencyKey.set(idem, job);
    this.audit("job", job.id, "created");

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
      this.credits.recordInfraCost({
        jobId: job.id,
        amount: 0.5,
        costType: LedgerEntryType.PROVIDER_COST,
        description: "Exception cost",
      });
      job.updatedAt = utcnow();
      return job;
    }

    if (response.timedOut) {
      job.status = JobStatus.PROVIDER_PENDING;
      job.failureReason = "provider_timeout";
      job.providerRequestId = response.requestId;
      job.updatedAt = utcnow();
      this.audit("job", job.id, "provider_timeout", { request_id: response.requestId });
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
    this.credits.recordInfraCost({
      jobId: job.id,
      amount: response.cost,
      costType: LedgerEntryType.PROVIDER_COST,
      description: `Provider cost for ${response.requestId}`,
      idempotencyKey: `provider_cost:${job.id}`,
    });

    if (!response.success) {
      job.status = JobStatus.FAILED;
      job.failureReason = response.error ?? "provider_error";
      this.credits.releaseReservation({ jobId: job.id, reason: job.failureReason });
      job.releasedCredits = job.reservedCredits;
      job.updatedAt = utcnow();
      return job;
    }

    // Step 3: Quality validation
    job.status = JobStatus.QUALITY_CHECKING;
    job.updatedAt = utcnow();

    const [decision, report] = evaluateOutput(
      response.output,
      taskType,
      job.acceptancePolicy
    );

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
      job.status = JobStatus.CHARGE_COMMITTED;
      job.status = JobStatus.SUCCEEDED;
      job.completedAt = utcnow();
      job.updatedAt = utcnow();
      this.audit("job", job.id, "succeeded", { charged });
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
      this.audit("job", job.id, "failed", { reason: job.failureReason });
    }

    return job;
  }

  getJob(jobId: string): GenerationJob | null {
    return this.store.jobs.get(jobId) ?? null;
  }

  reconcilePending(jobId: string, forceFail = true): GenerationJob {
    const job = this.getJob(jobId);
    if (!job || job.status !== JobStatus.PROVIDER_PENDING) {
      throw new JobServiceError("Job is not in PROVIDER_PENDING state");
    }

    if (forceFail) {
      this.credits.releaseReservation({ jobId: job.id, reason: "reconciled_timeout" });
      job.releasedCredits = job.reservedCredits;
      job.status = JobStatus.FAILED;
      job.failureReason = "reconciled_as_failed_timeout";
      job.completedAt = utcnow();
      job.updatedAt = utcnow();
      this.audit("job", job.id, "reconciled_failed");
    }

    return job;
  }
}
