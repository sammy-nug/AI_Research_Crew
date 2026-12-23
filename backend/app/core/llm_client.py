import os
import httpx
import logging
from app.core.config import settings

logger = logging.getLogger("research_crew.llm")

class OpenRouterLLMClient:
    def __init__(self):
        self.api_key = settings.OPENROUTER_API_KEY
        self.base_url = settings.OPENROUTER_BASE_URL
        self.models = settings.FREE_MODELS

    async def generate_completion(self, system_prompt: str, user_prompt: str, temperature: float = 0.2) -> str:
        """
        Attempts completion using free OpenRouter models sequentially.
        If API key is missing or all models fail/rate limit, returns fallback mock synthesis.
        """
        if not self.api_key:
            logger.warning("OPENROUTER_API_KEY not set. Using offline intelligent fallback generator.")
            return self._generate_offline_fallback(system_prompt, user_prompt)

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "HTTP-Referer": "https://github.com/tech4youth/research-crew",
            "X-Title": "The Research Crew",
            "Content-Type": "application/json"
        }

        for model in self.models:
            payload = {
                "model": model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "temperature": temperature,
                "max_tokens": 4096
            }

            try:
                async with httpx.AsyncClient(timeout=45.0) as client:
                    response = await client.post(
                        f"{self.base_url}/chat/completions",
                        headers=headers,
                        json=payload
                    )

                    if response.status_code == 200:
                        data = response.json()
                        content = data['choices'][0]['message']['content']
                        logger.info(f"Successfully generated response using model: {model}")
                        return content
                    else:
                        logger.warning(f"Model {model} returned status {response.status_code}: {response.text}")
            except Exception as e:
                logger.error(f"Error invoking model {model}: {e}")

        logger.warning("All OpenRouter free models failed or timed out. Falling back to offline synthesis engine.")
        return self._generate_offline_fallback(system_prompt, user_prompt)

    def _generate_offline_fallback(self, system_prompt: str, user_prompt: str) -> str:
        """
        Returns clearly labelled illustrative content when OpenRouter is unavailable.
        This fallback does not perform live research or verify external sources.
        """
        import re

        topic_match = re.search(
            r"(?:Topic|Research Topic|Subject):\s*(.+)",
            user_prompt,
            re.IGNORECASE
        )
        clean_topic = topic_match.group(1).strip() if topic_match else "the selected topic"

        demo_notice = (
            "> **DEMONSTRATION CONTENT — NOT VERIFIED RESEARCH**\n"
            "> This offline fallback contains illustrative sample material only. "
            "It does not retrieve external sources, establish factual findings, "
            "or independently verify claims.\n"
        )

        if "Researcher" in system_prompt or "researcher" in system_prompt.lower():
            return f"""# RAW RESEARCH NOTES

Topic: {clean_topic}
Mode: Offline illustrative demonstration

{demo_notice}

## Example Research Areas

1. Identify the topic's scope, background, and relevant terminology.
2. Identify potential stakeholders, technologies, and market participants.
3. Determine which quantitative measures would be useful to investigate.
4. [UNCERTAIN: Current claims, market figures, and reported developments have not been checked against external sources.]
5. Identify potential risks and questions requiring further investigation.

## Quantitative Metrics to Investigate

- Market size: Requires an attributable market report.
- Performance: Requires documented test conditions and results.
- Adoption: Requires a defined measurement method and reliable dataset.
- Operating cost: Requires transparent assumptions and cost data.

No numerical findings or verified references are supplied in this offline demonstration.
"""

        elif "Writer" in system_prompt or "writer" in system_prompt.lower():
            return f"""# Executive Summary

{demo_notice}

This illustrative briefing demonstrates how a multi-agent workflow can organize information about **{clean_topic}** into a structured executive document.

It is not a completed research report. No live source retrieval or independent factual verification has been performed.

---

# Market Context

A real research exercise about **{clean_topic}** could examine:

1. **Industry Overview:** Define the topic, scope, geography, and research timeframe.
2. **Technology and Developments:** Identify relevant approaches and distinguish demonstrated capabilities from proposals.
3. **Adoption and Market Conditions:** Investigate stakeholders, potential applications, and available evidence.
4. **Research Limitations:** Record missing information and distinguish assumptions from established findings.

These are suggested research areas, not verified findings.

---

# Key Competitors & Metrics

The following entries are placeholders, not actual competitor assessments.

| Example Entry | Research Area | Evidence Required |
| :--- | :--- | :--- |
| Example Organization A | Product or technology capabilities | Official documentation |
| Example Organization B | Deployment and implementation | Published technical material |
| Example Organization C | Commercial position | Public disclosures or filings |

### Quantitative Metrics to Investigate

- **Performance:** Define the measurement method and test conditions.
- **Market Size:** Identify a credible dataset and reporting period.
- **Adoption:** Establish a consistent definition and evidence base.
- **Operating Cost:** Document the assumptions and cost components.

No numerical benchmark claims are asserted in this demonstration.

---

# Risks & Regulations

- **Evidence Quality:** Unsupported claims can mislead decision-makers. *Suggested approach: record source details and check whether each source supports its associated claim.*
- **Uncertainty:** Incomplete evidence can lead to overstated conclusions. *Suggested approach: label uncertain information and explain research limitations.*
- **Regulatory Changes:** Requirements may differ by jurisdiction. *Suggested approach: consult current official publications.*
- **Implementation Risk:** Technical, financial, and operational constraints should be investigated before recommendations are made.

These are illustrative risk categories, not verified findings.

---

# Strategic Recommendations

1. **Define the Research Scope:** Establish the questions, geography, and timeframe.
2. **Document Source Provenance:** Record source titles, publishers, dates, URLs, and relevant sections.
3. **Separate Evidence from Assumptions:** Clearly label estimates and unresolved questions.
4. **Review Before Distribution:** Use rule-based document checks as a quality-control aid, not a substitute for factual verification.

These are example research-process recommendations, not validated business advice.

---

# Verified Source Ledger

This required heading is retained for compatibility with the document structure. No external sources have been retrieved or verified in this offline demonstration.

- **[Reference Placeholder A]** Replace with an independently checked source.
- **[Reference Placeholder B]** Record the publisher, publication date, and relevant URL after checking the source.
- **[Reference Placeholder C]** Confirm that the source supports the specific claim attributed to it.
"""

        else:
            return "PASSED"


# Shared client instance imported by the Researcher and Writer agents.
llm_client = OpenRouterLLMClient()
