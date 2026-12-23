from app.core.telemetry import TelemetryTracker


SAMPLE_RESEARCH_NOTES = """# RAW RESEARCH NOTES
Topic: Quantum Computing Optimization
- Source: IEEE Quantum Survey 2026 (https://ieee.org/quantum)
- Source: ACM Computing Metrics (https://acm.org/metrics)
- Ref: Nature Computing Journal Vol 24
- Key Findings: 45.2% latency reduction across superconducting nodes.
- Energy consumption optimized by $35M in an enterprise pilot.
- Market adoption grew by 280% year over year.
- [UNCERTAIN: Error mitigation scaling beyond 1000 qubits remains unbenchmarked].
"""

SAMPLE_DRAFT_MD = """# Executive Summary
Quantum computing benchmarks demonstrate progress.

# Market Context
Enterprise adoption has expanded.

# Key Competitors & Metrics
- Latency reduction: 45.2%
- Pilot savings: $35M

# Risks & Regulations
- Hardware coherence remains a risk.
- Regulatory standards remain uncertain.

# Strategic Recommendations
- Deploy hybrid quantum-classical algorithms.

# Verified Source Ledger
1. IEEE Quantum Survey 2026 (https://ieee.org/quantum).
2. ACM Computing Metrics (https://acm.org/metrics).
"""


def test_telemetry_reports_execution_measurements():
    tracker = TelemetryTracker()
    tracker.add_tokens(120)
    payload = tracker.to_dict()

    assert payload["estimated_tokens"] == 120
    assert payload["elapsed_seconds"] >= 0
    assert "estimated_cost_usd" not in payload
    assert "research_confidence" not in payload
    assert "verification_precision" not in payload
    assert "benchmark_confidence" not in payload


def test_research_counts_extracted_references_without_claiming_verification():
    tracker = TelemetryTracker()
    tracker.update_from_research(SAMPLE_RESEARCH_NOTES)

    payload = tracker.to_dict()

    assert tracker.research_sources_count == 3
    assert payload["research_reference_count"] == 3
    assert payload["quantitative_indicators_count"] >= 3
    assert "verified_sources_count" not in payload


def test_draft_counts_ledger_entries_and_risk_items():
    tracker = TelemetryTracker()
    tracker.update_from_draft(SAMPLE_DRAFT_MD, iteration=1)

    payload = tracker.to_dict()

    assert payload["reference_entries_count"] == 2
    assert payload["risk_items_count"] == 2
    assert payload["quantitative_indicators_count"] >= 2


def test_audit_rejection_is_recorded_without_confidence_score():
    tracker = TelemetryTracker()
    tracker.update_from_audit(
        {
            "passed": False,
            "audit_dimension": "Reference Ledger Completeness",
            "failed_line": "Reference entries are missing from the ledger.",
            "remediation_note": "List the missing reference entries.",
        },
        iteration=1,
    )

    event = tracker.to_dict()["trajectory_points"][-1]

    assert event["agent"] == "Reviewer"
    assert event["status"] == "rejected"
    assert event["isRejection"] is True
    assert "Reference Ledger Completeness" in event["description"]
    assert "confidence" not in event


def test_audit_pass_is_recorded_as_rule_based_pass():
    tracker = TelemetryTracker()
    tracker.update_from_audit(
        {"passed": True},
        iteration=2,
        max_iterations=2,
    )

    event = tracker.to_dict()["trajectory_points"][-1]

    assert event["agent"] == "Reviewer"
    assert event["status"] == "passed"
    assert event["isPassed"] is True
    assert "rule-based audit checks passed" in event["description"]
    assert "independent factual verification" in event["description"]
    assert "confidence" not in event


def test_trajectory_records_rejection_then_pass():
    tracker = TelemetryTracker(max_iterations=2)

    tracker.update_from_audit(
        {"passed": False, "audit_dimension": "Structure"},
        iteration=1,
    )
    tracker.update_from_audit(
        {"passed": True},
        iteration=2,
    )

    events = tracker.to_dict()["trajectory_points"]

    assert len(events) == 2
    assert events[0]["status"] == "rejected"
    assert events[1]["status"] == "passed"
