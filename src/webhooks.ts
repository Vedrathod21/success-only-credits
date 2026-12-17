import { createHmac } from "node:crypto";
import { InMemoryStore, WebhookDelivery, newId, utcnow } from "./models.js";

export const WEBHOOK_EVENT_TYPES = [
  "generation.created",
  "generation.started",
  "generation.completed",
  "generation.failed",
  "generation.cancelled",
  "quality.passed",
  "quality.failed",
  "credits.reserved",
  "credits.committed",
  "credits.released",
  "billing.reconciliation_required",
] as const;

export function signWebhookPayload(secret: string, payloadJson: string): string {
  return "sha256=" + createHmac("sha256", secret).update(payloadJson).digest("hex");
}

export function emitWebhookEvent(
  store: InMemoryStore,
  eventType: string,
  jobId: string | null,
  data: Record<string, unknown>,
  dedupKey?: string
): WebhookDelivery[] {
  const deliveries: WebhookDelivery[] = [];
  const eventId = dedupKey ?? `${eventType}:${jobId ?? "global"}:${newId().slice(0, 8)}`;

  for (const hook of store.webhooks.values()) {
    if (!hook.active) continue;
    if (hook.events.length > 0 && !hook.events.includes("*") && !hook.events.includes(eventType)) {
      continue;
    }

    // Event deduplication per webhook + eventId
    const alreadySent = store.webhookDeliveries.some(
      (d) => d.webhookId === hook.id && d.eventId === eventId
    );
    if (alreadySent) continue;

    const payload = {
      id: eventId,
      event: eventType,
      job_id: jobId,
      timestamp: utcnow().toISOString(),
      data,
    };
    const serialized = JSON.stringify(payload);
    const signature = signWebhookPayload(hook.secret, serialized);

    const delivery: WebhookDelivery = {
      id: newId(),
      webhookId: hook.id,
      eventId,
      eventType,
      jobId,
      signature,
      payload,
      statusCode: 200,
      delivered: true,
      createdAt: utcnow(),
    };
    store.webhookDeliveries.push(delivery);
    deliveries.push(delivery);
  }

  return deliveries;
}
