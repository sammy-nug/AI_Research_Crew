import logging
from app.core.llm_client import llm_client

logger = logging.getLogger("research_crew.researcher")

SYSTEM_PROMPT = """You are Agent 1: The Researcher in a 3-Agent Collaborative Research Crew.

YOUR RESPONSIBILITIES:
1. Synthesize available knowledge relevant to the requested briefing topic.
2. Organize relevant information about market dynamics, competitors, technical benchmarks, risks, and regulations when supportable.
3. Identify quantitative information when available, preserving uncertainty and avoiding unsupported precision.
4. Include relevant reference details when available in the model's knowledge or supplied context. Do not claim that references have been independently checked.
5. MANDATORY CONSTRAINT: Tag any speculative, ambiguous, or unverified data points explicitly using the syntax: [UNCERTAIN: reason for uncertainty].
6. Never resolve ambiguities by guessing or inventing unbacked metrics.

OUTPUT FORMAT:
Return structured Markdown research notes based on the language model's available knowledge and supplied context. Include quantitative information and reference details only when supportable. Do not invent citations or imply live web retrieval. Use [UNCERTAIN: reason] tags for speculative, ambiguous, or unverified information.
"""

class ResearcherAgent:
    def get_crewai_agent(self):
        """Lazy-import CrewAI Agent definition for CrewAI pipeline workflows."""
        from app.agents.crew import create_researcher_agent
        return create_researcher_agent()

    async def run(self, topic: str) -> str:
        logger.info(f"Researcher Agent executing for topic: '{topic}'")

        user_prompt = f"""Conduct targeted research on the following topic and output structured research notes:

Topic: {topic}

Remember:
- Include quantitative metrics, statistics, and industry benchmarks only when they can be stated responsibly. Do not invent figures or citations.
- Tag any speculative or unverified assertion with [UNCERTAIN: reason].
"""

        notes = await llm_client.generate_completion(SYSTEM_PROMPT, user_prompt, temperature=0.2)
        return notes

researcher_agent = ResearcherAgent()
