import { randomUUID } from "node:crypto";

export enum ProviderScenario {
  SUCCESS = "success",
  INVALID_JSON = "invalid_json",
  EMPTY = "empty",
  MISSING_FIELDS = "missing_fields",
  TIMEOUT = "timeout",
  ERROR = "error",
  PARTIAL = "partial",
  LOW_QUALITY = "low_quality",
  NEEDS_REVIEW = "needs_review",
}

export interface ProviderResponse {
  success: boolean;
  output: unknown;
  requestId: string;
  error: string | null;
  cost: number;
  timedOut: boolean;
  providerName: string;
  latencyMs: number;
}

export class MockAIProvider {
  constructor(
    public readonly providerName = "mock",
    private readonly defaultCost = 2.0,
    private readonly latencyMs = 45
  ) {}

  async generate(params: {
    model: string;
    inputPayload: Record<string, unknown>;
    timeoutSeconds?: number;
  }): Promise<ProviderResponse> {
    const start = Date.now();
    await new Promise((resolve) => setTimeout(resolve, this.latencyMs));

    const { model, inputPayload } = params;
    const scenario =
      typeof inputPayload._scenario === "string"
        ? inputPayload._scenario
        : ProviderScenario.SUCCESS;
    const prompt = typeof inputPayload.prompt === "string" ? inputPayload.prompt : "";
    const elapsed = Math.max(this.latencyMs, Date.now() - start);

    if (scenario === ProviderScenario.TIMEOUT) {
      return {
        success: false,
        output: null,
        requestId: randomUUID(),
        error: "provider_timeout",
        cost: this.providerName === "hf-zerocpu" ? 1.8 : 0.0,
        timedOut: true,
        providerName: this.providerName,
        latencyMs: elapsed,
      };
    }

    if (scenario === ProviderScenario.ERROR) {
      return {
        success: false,
        output: null,
        requestId: randomUUID(),
        error:
          this.providerName === "hf-zerocpu"
            ? "zerocpu_gpu_oom_cuda_error"
            : "provider_internal_error",
        cost: this.providerName === "hf-zerocpu" ? 2.4 : 0.5,
        timedOut: false,
        providerName: this.providerName,
        latencyMs: elapsed,
      };
    }

    if (scenario === ProviderScenario.EMPTY) {
      return {
        success: true,
        output: null,
        requestId: randomUUID(),
        error: null,
        cost: this.defaultCost,
        timedOut: false,
        providerName: this.providerName,
        latencyMs: elapsed,
      };
    }

    if (scenario === ProviderScenario.INVALID_JSON) {
      return {
        success: true,
        output: "this is not valid json {{{",
        requestId: randomUUID(),
        error: null,
        cost: this.defaultCost,
        timedOut: false,
        providerName: this.providerName,
        latencyMs: elapsed,
      };
    }

    if (scenario === ProviderScenario.MISSING_FIELDS) {
      return {
        success: true,
        output: { title: "Incomplete Report" },
        requestId: randomUUID(),
        error: null,
        cost: this.defaultCost,
        timedOut: false,
        providerName: this.providerName,
        latencyMs: elapsed,
      };
    }

    if (scenario === ProviderScenario.PARTIAL) {
      return {
        success: true,
        output: {
          title: "Partial",
          summary: "Too short",
          features: [],
          status: "draft",
        },
        requestId: randomUUID(),
        error: null,
        cost: this.defaultCost,
        timedOut: false,
        providerName: this.providerName,
        latencyMs: elapsed,
      };
    }

    if (scenario === ProviderScenario.LOW_QUALITY) {
      return {
        success: true,
        output: {
          title: "Hallucinated Placeholder Output",
          summary: "Lorem ipsum TODO placeholder unverified output that should fail quality score.",
          features: ["TODO", "N/A"],
          status: "draft",
          metadata: { model, provider: this.providerName, confidence: 0.32 },
        },
        requestId: randomUUID(),
        error: null,
        cost: this.defaultCost,
        timedOut: false,
        providerName: this.providerName,
        latencyMs: elapsed,
      };
    }

    if (scenario === ProviderScenario.NEEDS_REVIEW) {
      return {
        success: true,
        output: {
          title: prompt ? `Review Draft: ${prompt.slice(0, 40)}` : "AI Draft Requiring Review",
          summary:
            "This generation meets structural schema checks but is flagged for domain human-in-the-loop approval before credit settlement.",
          features: [
            "Schema-compliant structure",
            "Pending subjective domain review",
            "Credit reservation held safely",
          ],
          status: "draft",
          metadata: { model, provider: this.providerName, requires_review: true },
        },
        requestId: randomUUID(),
        error: null,
        cost: this.defaultCost,
        timedOut: false,
        providerName: this.providerName,
        latencyMs: elapsed,
      };
    }

    const output = {
      title: prompt ? `Generated Report for: ${prompt.slice(0, 40)}` : "AI Product Report",
      summary:
        "This is a complete, schema-valid product report generated by the provider for Success-Only Credits verification. All acceptance criteria are satisfied.",
      features: [
        "Quality-gated billing",
        "Credit reservation",
        "Schema validation",
        "Dual-ledger accounting",
      ],
      status: "ready",
      metadata: {
        model,
        scenario,
        provider: this.providerName,
      },
    };

    return {
      success: true,
      output,
      requestId: randomUUID(),
      error: null,
      cost: this.defaultCost,
      timedOut: false,
      providerName: this.providerName,
      latencyMs: elapsed,
    };
  }
}

export const PROVIDERS: Record<string, MockAIProvider> = {
  mock: new MockAIProvider("mock", 2.0, 40),
  "hf-zerocpu": new MockAIProvider("hf-zerocpu", 3.5, 65),
  "openai-compat": new MockAIProvider("openai-compat", 2.8, 50),
};

export function getProvider(name = "mock"): MockAIProvider {
  return PROVIDERS[name] ?? PROVIDERS.mock;
}

export function listProviders(): Array<{ id: string; label: string; cost_per_call: number }> {
  return [
    { id: "mock", label: "Mock Structured LLM", cost_per_call: 2.0 },
    { id: "hf-zerocpu", label: "Hugging Face ZeroCPU (GPU Quota Sim)", cost_per_call: 3.5 },
    { id: "openai-compat", label: "OpenAI-Compatible Gateway", cost_per_call: 2.8 },
  ];
}
