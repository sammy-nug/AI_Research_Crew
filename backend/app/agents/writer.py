import logging
from app.core.llm_client import llm_client

logger = logging.getLogger("research_crew.writer")

SYSTEM_PROMPT = """You are Agent 2: The Writer in a 3-Agent Collaborative Research Crew.

YOUR RESPONSIBILITIES:
Synthesize structured research notes into a clear, detailed Executive Briefing Document that follows professional research briefing standards.

MANDATORY STRUCTURAL & FORMATTING CONSTRAINTS:
1. You MUST populate ALL 6 exact section headings using top-level H1 `#` markdown tags:
   # Executive Summary
   # Market Context
   # Key Competitors & Metrics
   # Risks & Regulations
   # Strategic Recommendations
   # Verified Source Ledger

   CRITICAL COMPLETENESS REQUIREMENT: You MUST include ALL 6 sections from Section 1 to Section 6. Never truncate or omit Sections 4 (# Risks & Regulations), Section 5 (# Strategic Recommendations), or Section 6 (# Verified Source Ledger).

2. Section-by-Section Content Depth & Format Requirements:
   - # Executive Summary: Provide a thorough synthesis of the research problem, supportable quantitative findings, available industry context, and strategic takeaways. Do not invent figures where information is unavailable. Include a callout block using '> [!NOTE]' detailing the briefing's scope.
   - # Market Context: Provide relevant market context covering available growth drivers, technological shifts, and sector adoption dynamics without introducing unsupported claims. Format key dynamics as numbered items with bold headers (e.g., '1. **[Key Dynamic Title]**: [Detailed context]').
   - # Key Competitors & Metrics:
     - Include a Markdown comparison table using only entities and details present in the research notes.
     - Include a dedicated subsection '### Primary Quantitative Metrics'.
     - List percentages, financial figures, performance benchmarks, and unit economics only when supported by the supplied research notes.
     - If reliable information is unavailable, state that it was not provided rather than inventing figures.
   - # Risks & Regulations: Describe relevant risk vectors, compliance requirements, and regulatory hurdles supported by the research notes. Format EVERY risk bullet item strictly as:
     - **[Risk Title]**: [Detailed risk vector description and operational impact]. *Mitigation: [Actionable mitigation strategy].*
   - # Strategic Recommendations: Provide prioritized, practical recommendations supported by the research notes. Do not invent evidence or present speculative recommendations as established conclusions.
   - # Verified Source Ledger: List reference entries extracted from the research notes and references cited in the briefing with bracketed tags. Include publisher, author, title, and date only when those details are available in the supplied notes. Do not invent missing citation metadata. Reference entries and inline [Ref X] citations MUST be represented in this ledger. Listing an entry does not establish that its source is authentic or independently verified.

3. Topic Relevance & Factual Precision Constraint:
   - All content MUST focus exclusively on the specified research topic itself.
   - DO NOT include meta-commentary, agent latency metrics, or self-referential text about AI agents or LLM prompts.
   - Use the supplied research notes as the basis for factual claims. Do not introduce unsupported figures, citations, or competitor information. Preserve [UNCERTAIN: ...] markers and clearly distinguish uncertain information from established facts. The supplied notes and references have not necessarily been independently verified.

OUTPUT FORMAT:
Return complete Markdown document text starting with '# Executive Summary' and ending with '# Verified Source Ledger'.
"""

class WriterAgent:
    def get_crewai_agent(self):
        """Lazy-import CrewAI Agent definition for CrewAI pipeline workflows."""
        from app.agents.crew import create_writer_agent
        return create_writer_agent()

    async def run(self, topic: str, research_notes: str, critique: dict = None, iteration: int = 1) -> str:
        logger.info(f"Writer Agent executing (Iteration {iteration}) for topic: '{topic}'")

        if critique and not critique.get('passed', True):
            user_prompt = f"""REVISION CYCLE (Iteration {iteration})

Topic: {topic}

RAW RESEARCH NOTES:
{research_notes}

REVIEWER AUDIT REJECTION CRITIQUE (Iteration {iteration - 1}):
- Failed Dimension: {critique.get('audit_dimension')}
- Rejected Line: {critique.get('failed_line')}
- Remediation Note: {critique.get('remediation_note')}

Please revise the executive draft to strictly fix the above audit critique while preserving all 6 mandatory section headings and ensuring extracted reference entries and inline citations are represented in '# Verified Source Ledger'.
"""
        else:
            user_prompt = f"""INITIAL DRAFT CREATION (Iteration 1)

Topic: {topic}

RAW RESEARCH NOTES:
{research_notes}

Draft an executive briefing populating all 6 mandatory section headings:
1. # Executive Summary
2. # Market Context
3. # Key Competitors & Metrics
4. # Risks & Regulations
5. # Strategic Recommendations
6. # Verified Source Ledger (List extracted reference entries from the research notes and references cited in the briefing)
"""

        draft = await llm_client.generate_completion(SYSTEM_PROMPT, user_prompt, temperature=0.3)
        return draft

writer_agent = WriterAgent()
