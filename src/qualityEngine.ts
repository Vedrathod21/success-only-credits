import { Ajv } from "ajv";
import { QualityDecision } from "./models.js";

export class QualityEngineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QualityEngineError";
  }
}

export const DEFAULT_PRODUCT_REPORT_SCHEMA: Record<string, unknown> = {
  type: "object",
  required: ["title", "summary", "features", "status"],
  properties: {
    title: { type: "string", minLength: 1 },
    summary: { type: "string", minLength: 10 },
    features: {
      type: "array",
      minItems: 1,
      items: { type: "string" },
    },
    status: { type: "string", enum: ["draft", "ready", "published"] },
    metadata: { type: "object" },
  },
  additionalProperties: true,
};

const ajv = new Ajv({ allErrors: true, strict: false });

export class QualityEngine {
  constructor(private readonly policy: Record<string, unknown> = {}) {}

  evaluate(params: {
    output: unknown;
    taskType?: string;
    acceptancePolicy?: Record<string, unknown> | null;
  }): [QualityDecision, Record<string, unknown>] {
    const { taskType = "structured_text", acceptancePolicy } = params;
    let output = params.output;
    const policy = acceptancePolicy ?? this.policy ?? {};

    const checks: Array<Record<string, unknown>> = [];
    const report: Record<string, unknown> = {
      task_type: taskType,
      policy,
      checks,
      score: 0.0,
    };

    // Level 1: Technical Validity
    if (output === null || output === undefined) {
      checks.push({ name: "exists", passed: false, detail: "Output is None" });
      report.failure_reason = "empty_output";
      return [QualityDecision.FAILED, report];
    }

    if (typeof output === "string") {
      try {
        output = JSON.parse(output);
      } catch {
        checks.push({
          name: "parseable",
          passed: false,
          detail: "Cannot parse string output as JSON",
        });
        report.failure_reason = "unparseable_output";
        return [QualityDecision.FAILED, report];
      }
    }

    if (typeof output !== "object" || output === null || Array.isArray(output)) {
      checks.push({
        name: "object_type",
        passed: false,
        detail: `Expected object, got ${Array.isArray(output) ? "array" : typeof output}`,
      });
      report.failure_reason = "invalid_type";
      return [QualityDecision.FAILED, report];
    }

    checks.push({ name: "exists", passed: true });
    checks.push({ name: "object_type", passed: true });

    const record = output as Record<string, unknown>;

    // Level 2: Schema / Task Compliance
    const schema =
      (policy.schema as Record<string, unknown> | undefined) ?? DEFAULT_PRODUCT_REPORT_SCHEMA;
    const strict = policy.schema_valid !== undefined ? Boolean(policy.schema_valid) : true;

    if (strict && schema) {
      const validate = ajv.compile(schema);
      const valid = validate(record);
      if (!valid) {
        const errorDetails = (validate.errors ?? []).slice(0, 10).map((e: { instancePath?: string; message?: string }) => ({
          path: e.instancePath ? e.instancePath.split("/").filter(Boolean) : [],
          message: e.message ?? "Validation error",
        }));
        checks.push({
          name: "schema_valid",
          passed: false,
          errors: errorDetails,
        });
        report.failure_reason = "schema_validation_failed";
        report.score = 0.0;
        return [QualityDecision.FAILED, report];
      } else {
        checks.push({ name: "schema_valid", passed: true });
      }
    }

    // Completeness check
    const minCompleteness =
      typeof policy.minimum_completeness === "number" ? policy.minimum_completeness : 1.0;
    const required = Array.isArray(schema?.required) ? (schema.required as string[]) : [];
    const present = required.filter((k) => {
      if (!(k in record)) return false;
      const val = record[k];
      if (val === null || val === undefined || val === "") return false;
      if (Array.isArray(val) && val.length === 0) return false;
      if (typeof val === "object" && !Array.isArray(val) && Object.keys(val).length === 0) {
        return false;
      }
      return true;
    }).length;

    const completeness = required.length > 0 ? present / required.length : 1.0;
    report.completeness = completeness;
    checks.push({
      name: "completeness",
      passed: completeness >= minCompleteness,
      value: completeness,
      threshold: minCompleteness,
    });

    if (completeness < minCompleteness) {
      report.failure_reason = "incomplete_output";
      report.score = completeness;
      return [QualityDecision.FAILED, report];
    }

    report.score = 1.0;
    report.failure_reason = null;
    return [QualityDecision.PASSED, report];
  }
}

export function evaluateOutput(
  output: unknown,
  taskType = "structured_text",
  acceptancePolicy?: Record<string, unknown> | null
): [QualityDecision, Record<string, unknown>] {
  const engine = new QualityEngine();
  return engine.evaluate({ output, taskType, acceptancePolicy });
}
