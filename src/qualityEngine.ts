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

const BANNED_LOW_QUALITY_MARKERS = [
  "lorem ipsum",
  "todo placeholder",
  "hallucinated",
  "fabricated citation",
];

const SEMANTIC_QUALITY_FAILURE_MARKERS = [
  "contradicts earlier",
  "self-contradictory",
  "semantically incorrect",
  "ambiguous output",
  "unverifiable claim",
  "cannot be verified",
];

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
      checks.push({ name: "exists", passed: false, detail: "Output is empty or null" });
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
        const errorDetails = (validate.errors ?? []).slice(0, 10).map(
          (e: { instancePath?: string; message?: string }) => ({
            path: e.instancePath ? e.instancePath.split("/").filter(Boolean) : [],
            message: e.message ?? "Validation error",
          })
        );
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

    // Level 3: Quality Evaluation & Hallucination / Semantic / Contradiction Guard
    const serialized = JSON.stringify(record).toLowerCase();
    const matchedMarker = BANNED_LOW_QUALITY_MARKERS.find((m) => serialized.includes(m));
    const matchedSemantic = SEMANTIC_QUALITY_FAILURE_MARKERS.find((m) => serialized.includes(m));
    const minScore = typeof policy.minimum_score === "number" ? policy.minimum_score : 0.7;
    const summaryLen = typeof record.summary === "string" ? record.summary.length : 0;
    const featureCount = Array.isArray(record.features) ? record.features.length : 0;

    let qualityScore = 1.0;
    if (matchedMarker || matchedSemantic) {
      qualityScore = 0.35;
    } else if (summaryLen < 30 || featureCount < 2) {
      qualityScore = 0.65;
    }

    checks.push({
      name: "quality_score",
      passed: qualityScore >= minScore && !matchedMarker && !matchedSemantic,
      score: qualityScore,
      threshold: minScore,
      ...(matchedMarker ? { marker: matchedMarker } : {}),
      ...(matchedSemantic ? { semantic_flag: matchedSemantic } : {}),
    });

    if (matchedMarker || matchedSemantic || qualityScore < minScore) {
      report.failure_reason = matchedMarker
        ? "hallucination_or_placeholder_detected"
        : matchedSemantic
          ? "semantic_or_consistency_failure"
          : "quality_threshold_not_met";
      report.score = qualityScore;
      return [QualityDecision.FAILED, report];
    }

    // Level 4: Human-in-the-Loop Gate
    const meta =
      record.metadata && typeof record.metadata === "object"
        ? (record.metadata as Record<string, unknown>)
        : {};
    const requiresHuman =
      Boolean(policy.require_human_approval) || Boolean(meta.requires_review);

    if (requiresHuman) {
      checks.push({
        name: "human_approval",
        passed: false,
        detail: "Awaiting human operator quality approval",
      });
      report.score = qualityScore;
      report.failure_reason = null;
      return [QualityDecision.MANUAL, report];
    }

    report.score = qualityScore;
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
