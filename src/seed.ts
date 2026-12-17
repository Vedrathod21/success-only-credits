import { createHash } from "node:crypto";
import { CreditEngine } from "./creditEngine.js";
import { JobService } from "./jobService.js";
import { InMemoryStore, User, newId, utcnow } from "./models.js";

export async function seedInitialState(store: InMemoryStore): Promise<void> {
  if (store.users.size > 0) return;

  // Seed default Quality Policies
  store.policies.set("structured_text", {
    id: "structured_text",
    name: "Structured Product Report Policy",
    taskType: "structured_text",
    schemaValid: true,
    minimumCompleteness: 1.0,
    minimumScore: 0.7,
    requireHumanApproval: false,
    maxRetries: 2,
    maxConsecutiveFailures: 5,
    schema: null,
    updatedAt: utcnow(),
  });

  store.policies.set("code_generation", {
    id: "code_generation",
    name: "Code & API Spec Policy",
    taskType: "code_generation",
    schemaValid: true,
    minimumCompleteness: 1.0,
    minimumScore: 0.8,
    requireHumanApproval: false,
    maxRetries: 2,
    maxConsecutiveFailures: 5,
    schema: null,
    updatedAt: utcnow(),
  });

  // Seed primary Demo User
  const demoUser: User = {
    id: newId(),
    email: "demo@clouddynasty.ai",
    name: "Cloud Dynasty Demo",
    isActive: true,
    initialCredits: 500,
    consecutiveFailures: 0,
    createdAt: utcnow(),
  };
  store.users.set(demoUser.id, demoUser);
  store.usersByEmail.set(demoUser.email, demoUser);

  const credits = new CreditEngine(store);
  credits.ensureWallet(demoUser.id, 500);

  // Seed initial developer API key & webhook endpoint
  const rawKey = "soabi_live_cd9f8a21b40e7c12a348";
  store.apiKeys.set("key_default", {
    id: "key_default",
    name: "Primary SOABI Integration Key",
    prefix: rawKey.slice(0, 16) + "...",
    keyHash: createHash("sha256").update(rawKey).digest("hex"),
    userId: demoUser.id,
    active: true,
    lastUsedAt: utcnow(),
    createdAt: utcnow(),
  });

  store.webhooks.set("wh_default", {
    id: "wh_default",
    url: "https://billing.enterprise-client.internal/webhooks/soabi",
    secret: "whsec_soabi_demo_hmac_2026",
    events: ["*"],
    active: true,
    createdAt: utcnow(),
  });

  const service = new JobService(store);

  // 1. Successful generation (charged 25 credits)
  await service.createAndRunJob({
    userId: demoUser.id,
    provider: "mock",
    model: "mock-structured",
    taskType: "structured_text",
    inputPayload: { prompt: "Q4 Cloud Dynasty SOABI Launch Report" },
    reservationCredits: 25,
    forceScenario: "success",
  });

  // 2. HF ZeroCPU failed generation (35 credits released — zero user charge, infra cost recorded!)
  await service.createAndRunJob({
    userId: demoUser.id,
    provider: "hf-zerocpu",
    model: "hf-llama-3-70b",
    taskType: "structured_text",
    inputPayload: { prompt: "Enterprise Goodput Benchmark Matrix" },
    reservationCredits: 35,
    forceScenario: "missing_fields",
  });

  // 3. Manual Review job (20 credits held pending operator approval)
  await service.createAndRunJob({
    userId: demoUser.id,
    provider: "openai-compat",
    model: "gpt-4o-structured",
    taskType: "structured_text",
    inputPayload: { prompt: "Financial Compliance Summary Draft" },
    reservationCredits: 20,
    forceScenario: "needs_review",
  });
}
