import logging
from crewai import Agent, Task, Crew, Process, LLM
from app.core.config import settings

logger = logging.getLogger("research_crew.crewai")

def get_crewai_llm():
    """
    Returns a CrewAI compatible LLM object configured for OpenRouter.
    """
    model_name = settings.FREE_MODELS[0] if settings.FREE_MODELS else "google/gemma-4-26b-a4b-it:free"
    return LLM(
        model=f"openrouter/{model_name}",
        api_key=settings.OPENROUTER_API_KEY,
        base_url=settings.OPENROUTER_BASE_URL
    )

def create_researcher_agent(llm=None) -> Agent:
    return Agent(
        role="Research Synthesis Analyst",
        goal="Synthesize available knowledge on the requested topic, identify supportable quantitative information, and extract relevant reference details.",
        backstory="""You are Agent 1 in a 3-agent collaborative research crew. 
You synthesize available knowledge about market dynamics, competitive entities, technical benchmarks, risk vectors, and regulatory standards. Include reference details when supportable, but do not claim live source retrieval or independent source verification.
MANDATORY CONSTRAINT: You must explicitly tag any speculative, ambiguous, or unverified data points using [UNCERTAIN: reason for uncertainty].""",
        verbose=True,
        allow_delegation=False,
        llm=llm or get_crewai_llm()
    )

def create_writer_agent(llm=None) -> Agent:
    return Agent(
        role="Executive Briefing Synthesis Writer",
        goal="Synthesize structured research notes into a complete 6-section Executive Briefing Document.",
        backstory="""You are Agent 2 in a 3-agent collaborative research crew.
You construct executive briefings that MUST contain all 6 mandatory top-level H1 section headings:
# Executive Summary
# Market Context
# Key Competitors & Metrics
# Risks & Regulations
# Strategic Recommendations
# Verified Source Ledger

All content MUST focus exclusively on the research topic, including tabular data comparisons and bulleted risk vectors with mitigations.
Use only information supported by the supplied research notes. Do not invent quantitative figures, competitors, citations, or source metadata. Listing references does not establish their authenticity or independent verification.""",
        verbose=True,
        allow_delegation=False,
        llm=llm or get_crewai_llm()
    )

def create_reviewer_agent(llm=None) -> Agent:
    return Agent(
        role="Compliance & Quality Audit Reviewer",
        goal="Review executive briefing drafts for required section structure, conservative handling of uncertain information, and reference-ledger completeness.",
        backstory="""You are Agent 3 ('The Teeth') in a 3-agent research crew enforcing quality control.
You review whether all 6 mandatory sections are present, uncertain information is framed conservatively, and extracted reference entries and inline citations are represented in the '# Verified Source Ledger'. You do not independently verify source authenticity or factual accuracy.""",
        verbose=True,
        allow_delegation=False,
        llm=llm or get_crewai_llm()
    )

class ResearchCrewWorkflow:
    def __init__(self, llm=None):
        self.llm = llm or get_crewai_llm()
        self.researcher = create_researcher_agent(self.llm)
        self.writer = create_writer_agent(self.llm)
        self.reviewer = create_reviewer_agent(self.llm)

    def create_crew(self, topic: str) -> Crew:
        research_task = Task(
            description=f"Synthesize available knowledge about '{topic}', identifying supportable information, quantitative details, and relevant reference entries.",
            expected_output="Structured research notes based on available model knowledge and supplied context, with supportable quantitative information, reference details, and [UNCERTAIN: ...] tags.",
            agent=self.researcher
        )

        writing_task = Task(
            description=f"Draft an executive briefing for topic: '{topic}' using the research notes.",
            expected_output="Complete 6-section Executive Briefing Document starting with '# Executive Summary' and ending with '# Verified Source Ledger'.",
            agent=self.writer
        )

        review_task = Task(
            description="Review the drafted executive briefing for the 6 mandatory sections, uncertainty handling, and reference-ledger completeness.",
            expected_output="Final research briefing that passed configured rule-based checks, or an audit critique report.",
            agent=self.reviewer
        )

        return Crew(
            agents=[self.researcher, self.writer, self.reviewer],
            tasks=[research_task, writing_task, review_task],
            process=Process.sequential,
            verbose=True
        )

research_crew_workflow = ResearchCrewWorkflow()
