import { randomUUID } from "node:crypto";

export function utcnow(): Date {
  return new Date();
}

export function newId(): string {
  return randomUUID();
}

export enum JobStatus {
  CREATED = "created",
  CREDITS_RESERVED = "credits_reserved",
  GENERATION_QUEUED = "generation_queued",
  GENERATION_RUNNING = "generation_running",
  OUTPUT_RECEIVED = "output_received",
  QUALITY_CHECKING = "quality_checking",
  QUALITY_PASSED = "quality_passed",
  QUALITY_FAILED = "quality_failed",
  CHARGE_COMMITTED = "charge_committed",
  CREDITS_RELEASED = "credits_released",
  SUCCEEDED = "succeeded",
  FAILED = "failed",
  PROVIDER_PENDING = "provider_pending",
  RETRY_SCHEDULED = "retry_scheduled",
  MANUAL_REVIEW = "manual_review",
  RECONCILIATION_REQUIRED = "reconciliation_required",
  CANCELLED = "cancelled",
  EXPIRED = "expired",
}

export enum ReservationStatus {
  ACTIVE = "active",
  COMMITTED = "committed",
  RELEASED = "released",
  EXPIRED = "expired",
}

export enum LedgerEntryType {
  RESERVE = "reserve",
  COMMIT = "commit",
  RELEASE = "release",
  REFUND = "refund",
  ADJUSTMENT = "adjustment",
  PROVIDER_COST = "provider_cost",
  EVALUATION_COST = "evaluation_cost",
  INFRA_COST = "infra_cost",
  RETRY_COST = "retry_cost",
}

export enum QualityDecision {
  PASSED = "passed",
  FAILED = "failed",
  PENDING = "pending",
  MANUAL = "manual",
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  isActive: boolean;
  initialCredits: number;
  consecutiveFailures: number;
  createdAt: Date;
}

export interface Wallet {
  id: string;
  userId: string;
  availableCredits: number;
  reservedCredits: number;
  version: number;
  updatedAt: Date;
}

export interface CreditReservation {
  id: string;
  walletId: string;
  jobId: string;
  amount: number;
  status: ReservationStatus;
  expiresAt: Date;
  createdAt: Date;
  settledAt: Date | null;
}

export interface LedgerEntry {
  id: string;
  walletId: string | null;
  jobId: string | null;
  entryType: LedgerEntryType;
  amount: number;
  balanceAfter: number | null;
  description: string;
  idempotencyKey: string;
  metadataJson: Record<string, unknown>;
  createdAt: Date;
}

export interface GenerationJob {
  id: string;
  userId: string;
  projectId: string | null;
  provider: string;
  model: string;
  taskType: string;
  inputPayload: Record<string, unknown>;
  acceptancePolicy: Record<string, unknown>;
  status: JobStatus;
  reservedCredits: number;
  chargedCredits: number;
  releasedCredits: number;
  refundedCredits: number;
  infraCostCredits: number;
  outputPayload: Record<string, unknown> | null;
  qualityDecision: QualityDecision | null;
  qualityReport: Record<string, unknown> | null;
  failureReason: string | null;
  providerRequestId: string | null;
  attemptCount: number;
  retryOfJobId: string | null;
  reviewedBy: string | null;
  reviewNotes: string | null;
  reviewedAt: Date | null;
  idempotencyKey: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
}

export interface QualityEvaluation {
  id: string;
  jobId: string;
  policyVersion: string;
  decision: QualityDecision;
  score: number | null;
  report: Record<string, unknown>;
  evaluator: string;
  createdAt: Date;
}

export interface QualityPolicy {
  id: string;
  name: string;
  taskType: string;
  schemaValid: boolean;
  minimumCompleteness: number;
  minimumScore: number;
  requireHumanApproval: boolean;
  maxRetries: number;
  maxConsecutiveFailures: number;
  schema: Record<string, unknown> | null;
  updatedAt: Date;
}

export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  actor: string;
  details: Record<string, unknown>;
  createdAt: Date;
}

export interface ApiKeyRecord {
  id: string;
  name: string;
  prefix: string;
  keyHash: string;
  userId: string;
  active: boolean;
  lastUsedAt: Date | null;
  createdAt: Date;
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  secret: string;
  events: string[];
  active: boolean;
  createdAt: Date;
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  eventId: string;
  eventType: string;
  jobId: string | null;
  signature: string;
  payload: Record<string, unknown>;
  statusCode: number;
  delivered: boolean;
  createdAt: Date;
}

export class InMemoryStore {
  users = new Map<string, User>();
  usersByEmail = new Map<string, User>();
  wallets = new Map<string, Wallet>();
  walletsByUserId = new Map<string, Wallet>();
  reservations = new Map<string, CreditReservation>();
  reservationsByJobId = new Map<string, CreditReservation>();
  ledgerEntries: LedgerEntry[] = [];
  ledgerByIdempotencyKey = new Map<string, LedgerEntry>();
  jobs = new Map<string, GenerationJob>();
  jobsByIdempotencyKey = new Map<string, GenerationJob>();
  evaluations: QualityEvaluation[] = [];
  policies = new Map<string, QualityPolicy>();
  auditLogs: AuditLog[] = [];
  apiKeys = new Map<string, ApiKeyRecord>();
  webhooks = new Map<string, WebhookEndpoint>();
  webhookDeliveries: WebhookDelivery[] = [];
}

export const defaultStore = new InMemoryStore();
