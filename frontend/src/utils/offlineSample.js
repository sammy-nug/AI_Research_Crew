/**
 * Illustrative Offline Demo Briefings
 *
 * These examples demonstrate the briefing layout and workflow only.
 * They are not live research, and their sample references are not real sources.
 */

const DEMO_NOTICE = `> **DEMONSTRATION CONTENT — NOT VERIFIED RESEARCH**
>
> This is illustrative sample material used to demonstrate the briefing interface.
> It does not represent live source retrieval, independently verified facts,
> actual market measurements, or validated recommendations.
`;

export const OFFLINE_SAMPLE_BRIEFING = `# Executive Summary

${DEMO_NOTICE}

This example demonstrates how a multi-agent research workflow can organize a topic into an executive briefing. It illustrates how a Researcher may prepare notes, a Writer may structure those notes, and a Reviewer may apply rule-based document checks.

The sample does not make factual claims about market size, adoption rates, vendor performance, or industry benchmarks.

---

# Market Context

This section demonstrates how an executive briefing can organize background information.

Potential areas for a real research exercise include:

1. **Industry Overview:** Define the market, its boundaries, and the questions the research should answer.
2. **Technology Landscape:** Identify relevant technologies and distinguish established capabilities from emerging proposals.
3. **Adoption Considerations:** Examine potential use cases, implementation barriers, and the evidence needed to assess adoption.

Any factual statements added to a real briefing should be supported by sources that have been independently checked.

---

# Key Competitors & Metrics

The following is a structural example, not a real competitor comparison.

| Example Entry | Area to Investigate | Evidence Required |
| :--- | :--- | :--- |
| Example Organization A | Product capabilities | Official product documentation |
| Example Organization B | Deployment approach | Published technical documentation |
| Example Organization C | Commercial strategy | Public filings or company disclosures |

### Example Metrics to Investigate

- **Performance:** Define the measurement method and test conditions before comparing results.
- **Operating Cost:** Identify the cost components, assumptions, and reporting period.
- **Adoption:** Establish a reliable definition of adoption and identify the underlying dataset.

No numerical benchmark values are supplied in this demonstration.

---

# Risks & Regulations

- **Evidence Quality:** Unsupported statements can make a briefing misleading. *Suggested approach: retain source details and distinguish established facts from assumptions.*
- **Uncertainty:** Emerging technologies may have incomplete or conflicting evidence. *Suggested approach: label uncertain claims and explain what additional evidence is needed.*
- **Regulatory Change:** Requirements can vary by jurisdiction and change over time. *Suggested approach: consult current official regulatory publications before making compliance conclusions.*

These are illustrative risk categories, not an assessment of a specific organization or industry.

---

# Strategic Recommendations

1. **Define the Research Scope:** Establish the questions, geography, timeframe, and evidence standards before gathering information.
2. **Document Source Provenance:** Record the origin, publication date, and relevant section for each source used.
3. **Separate Findings from Assumptions:** Make uncertainty visible and avoid presenting estimates as established facts.
4. **Review Before Distribution:** Use rule-based checks as a quality-control aid, not as a substitute for independent fact-checking.

These are example research-process recommendations, not validated business advice.

---

# Verified Source Ledger

This required heading is retained for compatibility with the document structure. No sources have been retrieved or verified in this offline demonstration.

- **[Reference Placeholder A]** Replace with an independently checked source before using a real briefing.
- **[Reference Placeholder B]** Add the publication title, publisher, date, and relevant URL after checking the source.
- **[Reference Placeholder C]** Confirm that the source supports the specific claim attributed to it.
`;

export const FUSION_SAMPLE_BRIEFING = `# Executive Summary

${DEMO_NOTICE}

This example demonstrates how a briefing about commercial fusion energy could be structured. It is not a current assessment of fusion technology, company progress, investment, reactor timelines, or commercial readiness.

A real assessment would need to distinguish experimental results, engineering milestones, proposed pilot projects, and demonstrated commercial operation.

---

# Market Context

A research exercise on commercial fusion energy could investigate:

1. **Confinement Approaches:** Compare the main technical approaches and the evidence supporting each.
2. **Engineering Challenges:** Examine materials, magnets, plasma control, heat handling, and fuel-cycle requirements.
3. **Commercial Readiness:** Distinguish announced plans from independently demonstrated technical milestones.
4. **Regulatory Environment:** Review the current requirements in each relevant jurisdiction using official publications.

These are suggested research areas, not findings from a completed source review.

---

# Key Competitors & Metrics

The following table is a research-planning template. The entries are placeholders, not verified company assessments.

| Example Entry | Research Area | Evidence to Collect |
| :--- | :--- | :--- |
| Fusion Project A | Confinement design | Technical publications and project documentation |
| Fusion Project B | Engineering milestones | Published experimental results |
| Fusion Project C | Commercial development | Official project announcements and filings |

### Example Metrics to Investigate

- **Plasma Performance:** Record the precise experimental conditions and definitions used.
- **Engineering Milestones:** Distinguish completed tests from announced future targets.
- **Project Financing:** Use attributable public disclosures and identify the reporting date.
- **Commercial Timelines:** Label company targets as projections, not confirmed outcomes.

No technical performance figures, investment totals, or commercial dates are asserted in this example.

---

# Risks & Regulations

- **Technical Feasibility:** Experimental performance does not automatically establish commercial viability. *Suggested approach: assess the evidence and engineering steps still required.*
- **Materials and Fuel Cycle:** Investigate material durability and fuel-cycle requirements using current technical literature.
- **Regulatory Requirements:** Check applicable official rules and guidance for the relevant jurisdiction.
- **Project Delivery:** Assess the uncertainty in construction, financing, supply chains, and grid connection plans.

These are illustrative research topics, not verified findings about a particular project.

---

# Strategic Recommendations

1. **Use Primary Technical Material:** Prioritize published experimental results, technical papers, and official project documentation.
2. **Separate Milestones from Targets:** Clearly distinguish completed demonstrations from future company objectives.
3. **Track Regulatory Sources:** Record the jurisdiction, issuing authority, publication date, and current status of relevant rules.
4. **State Research Limitations:** Explain gaps in the available evidence and avoid unsupported commercial conclusions.

These are example research-process recommendations, not a validated investment or engineering assessment.

---

# Verified Source Ledger

This required heading is retained for compatibility with the document structure. No sources have been retrieved or verified in this offline demonstration.

- **[Reference Placeholder A]** Replace with an independently checked technical publication.
- **[Reference Placeholder B]** Add the relevant official regulatory publication after checking it.
- **[Reference Placeholder C]** Add an official project disclosure and confirm which claims it supports.
`;

export function getBriefingForTopic(topic) {
  if (!topic) return OFFLINE_SAMPLE_BRIEFING;

  const lower = topic.toLowerCase();

  if (
    lower.includes('fusion') ||
    lower.includes('reactor') ||
    lower.includes('energy')
  ) {
    return FUSION_SAMPLE_BRIEFING;
  }

  return OFFLINE_SAMPLE_BRIEFING;
}

export const OFFLINE_SAMPLE_TELEMETRY = [
  {
    agent: 'Researcher',
    status: 'completed',
    status_message:
      'Demo simulation: illustrative research notes prepared. No live source search or source verification was performed.',
    iteration: 1,
    max_iterations: 2,
    rejection_critique: null
  },
  {
    agent: 'Writer',
    status: 'completed',
    status_message:
      'Demo simulation: organized sample material into the six required briefing sections.',
    iteration: 1,
    max_iterations: 2,
    rejection_critique: null
  },
  {
    agent: 'Reviewer',
    status: 'rejected',
    status_message:
      'Demo simulation: the example draft is marked for revision to demonstrate a review finding.',
    iteration: 1,
    max_iterations: 2,
    rejection_critique: {
      audit_dimension: 'Reference Presence',
      failed_line:
        'Illustrative sample claim requires a corresponding reference entry.',
      remediation_note:
        'Demonstrate how a reference entry could be added. This is not a real source-verification result.'
    }
  },
  {
    agent: 'Writer',
    status: 'completed',
    status_message:
      'Demo simulation: revised the illustrative draft to demonstrate a response to the review finding.',
    iteration: 2,
    max_iterations: 2,
    rejection_critique: null
  },
  {
    agent: 'Reviewer',
    status: 'passed',
    status_message:
      'Demo simulation: the example passed configured document checks. No independent factual verification was performed.',
    iteration: 2,
    max_iterations: 2,
    rejection_critique: null
  }
];
