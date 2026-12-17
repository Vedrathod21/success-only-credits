"""
Quality Validation Engine
Cloud Dynasty Ω — SOABI

Levels:
1. Technical Validity (exists, readable, non-empty)
2. Task Compliance (schema / required fields)
3. Quality Evaluation (score, relevance) — MVP uses deterministic schema
4. Human / Domain (manual) — supported as decision path

MVP focus: Deterministic JSON Schema validation for structured_text tasks.
"""

from __future__ import annotations

from typing import Any, Dict, Optional, Tuple
import jsonschema
from jsonschema import Draft7Validator

from app.models import QualityDecision


class QualityEngineError(Exception):
    pass


# Default schema for structured product report (MVP example)
DEFAULT_PRODUCT_REPORT_SCHEMA = {
    "type": "object",
    "required": ["title", "summary", "features", "status"],
    "properties": {
        "title": {"type": "string", "minLength": 1},
        "summary": {"type": "string", "minLength": 10},
        "features": {
            "type": "array",
            "minItems": 1,
            "items": {"type": "string"},
        },
        "status": {"type": "string", "enum": ["draft", "ready", "published"]},
        "metadata": {"type": "object"},
    },
    "additionalProperties": True,
}


class QualityEngine:
    def __init__(self, policy: Optional[Dict[str, Any]] = None):
        self.policy = policy or {}

    def evaluate(
        self,
        *,
        output: Any,
        task_type: str = "structured_text",
        acceptance_policy: Optional[Dict[str, Any]] = None,
    ) -> Tuple[QualityDecision, Dict[str, Any]]:
        """
        Returns (decision, report).
        report contains details for audit.
        """
        policy = acceptance_policy or self.policy or {}
        report: Dict[str, Any] = {
            "task_type": task_type,
            "policy": policy,
            "checks": [],
            "score": 0.0,
        }

        # Level 1: Technical Validity
        if output is None:
            report["checks"].append({"name": "exists", "passed": False, "detail": "Output is None"})
            report["failure_reason"] = "empty_output"
            return QualityDecision.FAILED, report

        if isinstance(output, str):
            try:
                import json
                output = json.loads(output)
            except Exception:
                report["checks"].append({"name": "parseable", "passed": False, "detail": "Cannot parse string output as JSON"})
                report["failure_reason"] = "unparseable_output"
                return QualityDecision.FAILED, report

        if not isinstance(output, dict):
            report["checks"].append({"name": "object_type", "passed": False, "detail": f"Expected object, got {type(output).__name__}"})
            report["failure_reason"] = "invalid_type"
            return QualityDecision.FAILED, report

        report["checks"].append({"name": "exists", "passed": True})
        report["checks"].append({"name": "object_type", "passed": True})

        # Level 2: Schema / Task Compliance
        schema = policy.get("schema") or DEFAULT_PRODUCT_REPORT_SCHEMA
        strict = policy.get("schema_valid", True)

        if strict and schema:
            validator = Draft7Validator(schema)
            errors = sorted(validator.iter_errors(output), key=lambda e: e.path)
            if errors:
                error_details = [
                    {"path": list(e.path), "message": e.message}
                    for e in errors[:10]
                ]
                report["checks"].append({
                    "name": "schema_valid",
                    "passed": False,
                    "errors": error_details,
                })
                report["failure_reason"] = "schema_validation_failed"
                report["score"] = 0.0
                return QualityDecision.FAILED, report
            else:
                report["checks"].append({"name": "schema_valid", "passed": True})

        # Completeness check (simple)
        min_completeness = policy.get("minimum_completeness", 1.0)
        required = schema.get("required", []) if schema else []
        present = sum(1 for k in required if k in output and output[k] not in (None, "", [], {}))
        completeness = present / len(required) if required else 1.0
        report["completeness"] = completeness
        report["checks"].append({
            "name": "completeness",
            "passed": completeness >= min_completeness,
            "value": completeness,
            "threshold": min_completeness,
        })

        if completeness < min_completeness:
            report["failure_reason"] = "incomplete_output"
            report["score"] = completeness
            return QualityDecision.FAILED, report

        # All deterministic checks passed
        report["score"] = 1.0
        report["failure_reason"] = None
        return QualityDecision.PASSED, report


def evaluate_output(
    output: Any,
    task_type: str = "structured_text",
    acceptance_policy: Optional[Dict[str, Any]] = None,
) -> Tuple[QualityDecision, Dict[str, Any]]:
    engine = QualityEngine()
    return engine.evaluate(output=output, task_type=task_type, acceptance_policy=acceptance_policy)
