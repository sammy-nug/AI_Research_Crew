import re
import time


class TelemetryTracker:
    """Track execution measurements and rule-based review outcomes."""

    def __init__(self, max_iterations: int = 2):
        self.start_time = time.time()
        self.total_tokens = 0
        self.research_sources_count = 0
        self.reference_entries_count = 0
        self.quantitative_indicators_count = 0
        self.major_risks_count = 0
        self.max_iterations = max_iterations
        self.trajectory_points = []

    def get_elapsed_seconds(self) -> float:
        return round(time.time() - self.start_time, 1)

    def format_timestamp(self) -> str:
        elapsed = self.get_elapsed_seconds()
        mins = int(elapsed // 60)
        secs = elapsed % 60
        return f"{mins:02d}:{secs:04.1f}"

    def add_tokens(self, token_count: int):
        self.total_tokens += token_count

    def estimate_tokens_from_text(self, text: str) -> int:
        # Approximation based on character count, not provider-reported usage.
        tokens = max(1, len(text) // 4)
        self.add_tokens(tokens)
        return tokens

    def _add_event(self, agent: str, phase: str, status: str,
                   description: str, iteration: int = None):
        event = {
            "step": f"{len(self.trajectory_points) + 1:02d}",
            "agent": agent,
            "phase": phase,
            "status": status,
            "description": description,
            "timestamp": self.format_timestamp(),
        }
        if iteration is not None:
            event["iteration"] = iteration
        if status == "rejected":
            event["isRejection"] = True
        elif status == "passed":
            event["isPassed"] = True

        self.trajectory_points.append(event)

    def update_from_research(self, research_notes: str):
        from app.audit.validation import audit_engine

        extracted_sources = audit_engine.extract_research_sources(research_notes)
        self.research_sources_count = len(extracted_sources)
        self.reference_entries_count = self.research_sources_count

        metric_pattern = (
            r'\b\d+(?:\.\d+)?\s*%|'
            r'\$\s*\d+(?:\.\d+)?\s*[BMK]?|'
            r'\b\d+(?:\.\d+)?\s*'
            r'(?:GW|MW|USD|EUR|nodes|agents|users|ventures|qubits|TWh|years|x)\b'
        )
        indicators = re.findall(metric_pattern, research_notes, re.IGNORECASE)
        self.quantitative_indicators_count = len({
            item.strip().lower() for item in indicators
        })

        self._add_event(
            "Researcher",
            "Research Notes",
            "completed",
            (
                f"Research notes processed. "
                f"{self.research_sources_count} reference entries extracted; "
                f"{self.quantitative_indicators_count} distinct quantitative "
                "indicators identified. References have not been independently verified."
            ),
        )

    def update_from_draft(self, draft_markdown: str, iteration: int):
        from app.audit.validation import audit_engine

        ledger_sources = audit_engine.extract_ledger_sources(draft_markdown)
        self.reference_entries_count = len(ledger_sources)

        risks_match = re.search(
            r'#+\s*Risks & Regulations(.*?)(?=#+|\Z)',
            draft_markdown,
            re.DOTALL | re.IGNORECASE,
        )
        if risks_match:
            risk_bullets = re.findall(
                r'^\s*[-*•]\s+.*|^\s*\d+[.)]\s+.*',
                risks_match.group(1),
                re.MULTILINE,
            )
            self.major_risks_count = len(risk_bullets)
        else:
            self.major_risks_count = 0

        metric_pattern = (
            r'\b\d+(?:\.\d+)?\s*%|\$\s*\d+(?:\.\d+)?\s*[BMK]?'
        )
        draft_metrics = re.findall(metric_pattern, draft_markdown, re.IGNORECASE)
        self.quantitative_indicators_count = len({
            item.strip().lower() for item in draft_metrics
        })

        self._add_event(
            "Writer",
            f"Draft Iteration {iteration}",
            "completed",
            (
                f"Draft processed. {self.reference_entries_count} reference "
                f"entries listed and {self.major_risks_count} risk items listed."
            ),
            iteration,
        )

    def update_from_audit(
        self,
        audit_result: dict,
        iteration: int,
        max_iterations: int = None,
    ):
        if max_iterations is not None:
            self.max_iterations = max_iterations

        passed = bool(audit_result.get("passed"))

        if passed:
            self._add_event(
                "Reviewer",
                f"Rule-Based Audit Iteration {iteration}",
                "passed",
                (
                    f"The configured rule-based audit checks passed "
                    f"on iteration {iteration} of {self.max_iterations}. "
                    "This does not establish independent factual verification."
                ),
                iteration,
            )
        else:
            dimension = audit_result.get("audit_dimension") or "Unspecified check"
            failed_line = audit_result.get("failed_line") or "No failed line supplied"
            self._add_event(
                "Reviewer",
                f"Rule-Based Audit Iteration {iteration}",
                "rejected",
                f"Audit check failed ({dimension}): {failed_line}",
                iteration,
            )

    def to_dict(self) -> dict:
        return {
            "elapsed_seconds": self.get_elapsed_seconds(),
            "estimated_tokens": self.total_tokens,
            "research_reference_count": self.research_sources_count,
            "reference_entries_count": self.reference_entries_count,
            "quantitative_indicators_count": self.quantitative_indicators_count,
            "risk_items_count": self.major_risks_count,
            "trajectory_points": self.trajectory_points,
        }
