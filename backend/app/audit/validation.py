import re
import os
import json
import logging
from app.core.config import settings

logger = logging.getLogger("research_crew.audit")

MANDATORY_HEADINGS = [
    "Executive Summary",
    "Market Context",
    "Key Competitors & Metrics",
    "Risks & Regulations",
    "Strategic Recommendations",
    "Verified Source Ledger"
]

class ReviewerAuditEngine:
    """
    Deterministic Reviewer Audit Engine ("The Teeth")
    Enforces deterministic structural, uncertainty-handling, and reference-ledger checks.
    It checks that extracted reference entries are listed in the document; it does
    not independently verify the authenticity or accuracy of those references.
    """

    def extract_ledger_sources(self, draft_markdown: str) -> list[str]:
        """
        Extracts all listed reference entries under the '# Verified Source Ledger' section.
        """
        ledger_match = re.search(
            r"#+\s*Verified Source Ledger\b(.*?)(?=\n#+\s|\Z)",
            draft_markdown,
            re.DOTALL | re.IGNORECASE
        )
        if not ledger_match:
            return []

        ledger_body = ledger_match.group(1)
        items = re.findall(
            r"^\s*(?:[-*•]|\d+[\.\)])\s+(.+)$",
            ledger_body,
            re.MULTILINE
        )
        return [item.strip() for item in items if item.strip()]

    def extract_research_sources(self, research_notes: str) -> list[str]:
        """
        Extracts explicit reference entries from the Researcher's raw notes.
        """
        if not research_notes or not research_notes.strip():
            return []

        # 1. Check if research_notes has a dedicated Sources / References / Ledger section
        section_match = re.search(
            r"#+\s*(?:Verified\s+)?(?:Primary\s+)?(?:Source|Reference|Citation)[^\n]*\n(.*?)(?=\n#+\s|\Z)",
            research_notes,
            re.DOTALL | re.IGNORECASE
        )
        section_items = []
        if section_match:
            section_items = re.findall(
                r"^\s*(?:[-*•]|\d+[\.\)])\s+(.+)$",
                section_match.group(1),
                re.MULTILINE
            )

        # 2. Check explicit source/reference bullet lines or URLs across the notes
        explicit_source_lines = re.findall(
            r"^\s*(?:[-*•]|\d+[\.\)])\s*(?:\*\*\[?(?:Source|Ref|Primary Source|Citation)[^\n]*|\[(?:Source|Ref)\s*\d*[^\n]*|(?:Source|Ref|Citation)\s*\d*\s*[:\-][^\n]*|.*https?://[^\s\)\]]+[^\n]*)",
            research_notes,
            re.MULTILINE | re.IGNORECASE
        )
        urls = list(set(re.findall(r"https?://[^\s\)\]]+", research_notes)))

        best_count = max(len(section_items), len(explicit_source_lines), len(urls))
        if best_count > 0:
            if len(section_items) == best_count:
                return [s.strip() for s in section_items if s.strip()]
            if len(explicit_source_lines) == best_count:
                return [s.strip() for s in explicit_source_lines if s.strip()]
            return urls

        return []

    def extract_inline_citations(self, draft_markdown: str) -> int:
        """
        Determines the number of unique inline source references (e.g. [Ref 1], [Source 2])
        cited in the body of the draft prior to the Verified Source Ledger.
        """
        ledger_split = re.split(r"#+\s*Verified Source Ledger\b", draft_markdown, flags=re.IGNORECASE)
        body_text = ledger_split[0] if ledger_split else draft_markdown

        ref_nums = [
            int(n) for n in re.findall(r"\[(?:Ref|Source|Citation)\s*(\d+)[^\]]*\]", body_text, re.IGNORECASE)
        ]
        unique_tags = set(
             tag.lower() for tag in re.findall(r"\[(?:Ref|Source|Citation)\s*[^\]]+\]", body_text, re.IGNORECASE)
        )
        max_num = max(ref_nums) if ref_nums else 0
        return max(max_num, len(unique_tags))

    def audit_draft(
        self,
        draft_markdown: str,
        research_notes: str,
        iteration: int,
        expected_sources_count: int = None
    ) -> dict:
        """
        Audits draft markdown against raw research notes.
        Returns:
        {
          "passed": bool,
          "audit_dimension": str or None,
          "failed_line": str or None,
          "remediation_note": str or None
        }
        """

        # Check 1: Structural Compliance (All 6 mandatory section headings)
        missing_headings = []
        for heading in MANDATORY_HEADINGS:
            # Case-insensitive heading search (supporting #, ##, ###)
            pattern = rf"#+\s*{re.escape(heading)}"
            if not re.search(pattern, draft_markdown, re.IGNORECASE):
                missing_headings.append(heading)

        if missing_headings:
            critique = {
                "passed": False,
                "audit_dimension": "Structural Compliance",
                "failed_line": f"Missing mandatory headings: {', '.join(missing_headings)}",
                "remediation_note": f"Ensure all 6 mandatory section headings are populated: {', '.join(MANDATORY_HEADINGS)}."
            }
            self._log_rejection_artifact(draft_markdown, critique, iteration)
            return critique

        # Check 2: Uncertainty Handling (Check if draft asserts anything flagged as [UNCERTAIN])
        uncertain_matches = re.findall(r"\[UNCERTAIN:\s*(.*?)\]", research_notes, re.IGNORECASE)
        for uncertain_item in uncertain_matches:
            # Check key terms of the uncertain item against draft assertions
            keywords = [word for word in uncertain_item.split() if len(word) > 4][:3]
            if keywords and all(kw.lower() in draft_markdown.lower() for kw in keywords):
                # If draft asserts it without conservative framing
                if not ("uncertain" in draft_markdown.lower() or "unverified" in draft_markdown.lower() or "speculative" in draft_markdown.lower()):
                    critique = {
                        "passed": False,
                        "audit_dimension": "Uncertainty Handling",
                        "failed_line": f"Uncertain item asserted as factual: '{uncertain_item}'",
                        "remediation_note": f"Reframe claim regarding '{uncertain_item}' conservatively using unverified/speculative language."
                    }
                    self._log_rejection_artifact(draft_markdown, critique, iteration)
                    return critique

        # Check 3: Reference Ledger Completeness
        # Ensure the ledger contains at least the required number of reference entries.
	# This count-based check does not match individual references or verify authenticity..
        ledger_sources = self.extract_ledger_sources(draft_markdown)
        research_sources = self.extract_research_sources(research_notes)
        inline_citation_count = self.extract_inline_citations(draft_markdown)

        required_sources_count = max(
            1,
            len(research_sources),
            inline_citation_count,
            expected_sources_count or 0
        )

        if len(ledger_sources) < required_sources_count:
            critique = {
                "passed": False,
                "audit_dimension": "Reference Ledger Completeness",
                "failed_line": (
                    f"Reference ledger lists {len(ledger_sources)} entry/entries, "
                    f"but {required_sources_count} reference entry/entries are required."
                ),
                "remediation_note": (
                f"Ensure the reference ledger contains at least "
                f"{required_sources_count} entries to satisfy the count-based completeness check."
		)
            }
            self._log_rejection_artifact(draft_markdown, critique, iteration)
            return critique

        # All checks passed
        return {
            "passed": True,
            "audit_dimension": None,
            "failed_line": None,
            "remediation_note": None
        }

    def _log_rejection_artifact(self, draft_markdown: str, critique: dict, iteration: int):
        """
        Persists rejection diff and critique artifact to disk (/logs/rejections/)
        """
        try:
            import time
            filename = f"rejection_iter_{iteration}_{int(time.time() * 1000)}.json"
            filepath = os.path.join(settings.LOG_DIR, "rejections", filename)
            artifact_data = {
                "iteration": iteration,
                "critique": critique,
                "draft_snippet": draft_markdown[:500] + "..."
            }
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(artifact_data, f, indent=2)
            logger.info(f"Persisted rejection artifact to {filepath}")
        except Exception as e:
            logger.error(f"Failed to log rejection artifact: {e}")

audit_engine = ReviewerAuditEngine()
