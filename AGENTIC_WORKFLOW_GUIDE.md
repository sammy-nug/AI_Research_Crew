# PROJECT 4: THE RESEARCH CREW
## Solo Development & Agentic Workflow Guide

> **Architecture:** Multi-Agent Crew | **Routing:** OpenRouter Model Routing | **Persistence:** In-Memory / File Fallback | **Frontend:** React Client-Side Export

---

## 📑 TABLE OF CONTENTS
1. [System Architecture Overview](#1-system-architecture-overview)
2. [Agentic Model Execution & The Feedback Loop](#2-agentic-model-execution--the-feedback-loop)
3. [Implementation Areas & Technical Responsibilities](#3-implementation-areas--technical-responsibilities)
4. [Frontend-Backend Integration Contract: Schemas & Event Protocols](#4-frontend-backend-integration-contract-schemas--event-protocols)
5. [7-Minute Demo Day Presentation Script](#5-7-minute-demo-day-presentation-script)

---

## 1. SYSTEM ARCHITECTURE OVERVIEW

**The Research Crew** is a multi-agent research and synthesis system designed to turn a briefing topic into a structured research document.

The architecture avoids vector database overhead by leveraging direct in-memory context handoffs between agents, strict deterministic audit loops, and client-side browser document generation.

> 🔑 **Core Operational Principle**
> *A researcher and writer operating sequentially is simply a prolonged prompt. The reviewer agent holding explicit authority to evaluate drafts, detect unsourced metrics or phantom claims, and force iterative revision cycles is what creates an authentic agentic workflow.*

### 🛠️ System Component Layers

| Component Layer | Technology & Protocols | Core Purpose |
| :--- | :--- | :--- |
| **Client Layer** | React.js (Vite), Tailwind CSS (Monochrome), Lucide Icons | User interaction, real-time agent telemetry streaming, split-pane briefing viewer, and client-side Markdown file export. |
| **Orchestration Layer** | FastAPI, Server-Sent Events (SSE) / WebSockets | REST endpoint management, multi-agent lifecycle control, feedback loop iteration bounding, and event streaming. |
| **Intelligence Layer** | OpenRouter Gateway (Dynamic Free Model Routing) | Access to high-efficiency, zero-cost LLM endpoints (`Llama-3 8B`, `Mistral 7B`) with transparent fallback management. |
| **Storage Layer** | In-Memory Agent State + Local Disk Filesystem | Fast zero-database context transmission between agents; local logging of rejection artifacts and demo offline fallbacks. |

---

## 2. AGENTIC MODEL EXECUTION & THE FEEDBACK LOOP

The workflow executes across three distinct agents with strict responsibilities and bounded revision rounds.

### 🤖 The 3-Agent Collaborative Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FastAPI as FastAPI Orchestration (SSE)
    participant Researcher as Agent 1: Researcher
    participant Writer as Agent 2: Writer
    participant Reviewer as Agent 3: Reviewer
    participant Disk as Local Disk (Log/Cache)

    User->>FastAPI: Submit Briefing Topic Prompt
    FastAPI->>Researcher: Execute Research Briefing
    Note over Researcher: Queries live web sources, aggregates facts,<br/>extracts metrics, tags [UNCERTAIN: reason]
    Researcher-->>FastAPI: Output: Structured Research Notes

    loop Revision Loop (Max 2 Attempts)
        FastAPI->>Writer: Draft Executive Brief (Notes + Feedback if retry)
        Writer-->>FastAPI: Output: 6-Section Executive Draft
        FastAPI->>Reviewer: Audit Executive Draft vs Research Notes

        alt Audit Failed (Phantom claims, missing metrics, bad structure, unhandled uncertainty)
            Reviewer-->>FastAPI: REJECT: Rejection Notice + Line-Item Remediation
            FastAPI->>Disk: Persist Rejected Draft Diff & Critique Artifact
            FastAPI-->>User: Stream SSE Rejection Event & Critique
        else Audit Passed
            Reviewer-->>FastAPI: APPROVE: Brief Verified
        end
    end

    FastAPI->>Disk: Persist Approved Final Brief
    FastAPI-->>User: Stream Final Approved Markdown Payload
```

#### Agent Responsibilities Breakdown

* **Agent 1: The Researcher**
  * **Input:** Unconstrained briefing topic prompt from user.
  * **Role:** Queries live web sources, aggregates facts, extracts quantitative metrics, and structures research notes.
  * **Constraint:** Must explicitly tag uncertain or ambiguous data points with `[UNCERTAIN: reason]` tags. Never resolves ambiguities by guessing.
* **Agent 2: The Writer**
  * **Input:** Structured research notes from Agent 1 (and targeted feedback from Agent 3 if handling a rejected draft).
  * **Role:** Drafts a comprehensive executive brief adhering strictly to the 6 mandatory section headings.
  * **Constraint:** Must address every line-item critique when revising a rejected draft.
* **Agent 3: The Reviewer ("The Teeth")**
  * **Input:** Draft brief from Agent 2 + Raw research notes from Agent 1.
  * **Role:** Acts as the strict quality gatekeeper. Directly cross-references every factual assertion in the draft against the research notes.
  * **Constraint:** If any audit check fails, issues a formal rejection notice with line-item remediation notes back to the writer.

---

### 🛡️ Deterministic Reviewer Validation Criteria ("The Teeth")

The Reviewer applies three deterministic checks to each draft:

| Audit Dimension | Evaluation Standard | Action on Failure |
| :--- | :--- | :--- |
| **1. Structural Compliance** | Are all six mandatory executive sections present? | Reject draft; list missing structural headings. |
| **2. Uncertainty Handling** | Is information flagged as uncertain framed conservatively? | Reject draft; request conservative wording. |

> ⚙️ **Loop Boundary Rule**
> Maximum **2 revision attempts** allowed. Once passed or maximum iterations are exhausted, the brief is finalized and written to local disk.

---

## 3. IMPLEMENTATION AREAS & TECHNICAL RESPONSIBILITIES

The Research Crew was independently developed by Samuel Emmanuel. I handled both Backend/Agentic Engineering and Frontend/Interface Engineering, including the integration of these components into one complete application.

```
                           +-----------------------------------+
                           |   PROJECT: THE RESEARCH CREW      |
                           +-----------------------------------+
                                             |
                   +-------------------------+-------------------------+
                   |                                                   |
        +-----------------------+                           +-----------------------+
        |   BACKEND IMPLEMENTATION    |                           |   FRONTEND IMPLEMENTATION   |
        +-----------------------+                           +-----------------------+
        | • FastAPI & Streaming |                           | • Monochrome React UI |
        | • OpenRouter Routing  |                           | • SSE Stream Consumer |
        | • Prompt Engineering  |                           | • Audit & Diff Viewer |
        | • Audit Engine Logic  |                           | • Client-Side Export  |
        | • Telemetry & Logging |                           | • Emergency Demo Mode |
        +-----------------------+                           +-----------------------+
```

### 🟨 BACKEND IMPLEMENTATION ROLE & DELIVERABLES

The backend implementation handles multi-agent orchestration, model routing, audit mechanics, and streaming telemetry.

#### 1. API Gateway & Streaming Endpoint Management
* Implement FastAPI application structure.
* Create `/api/briefing/stream` endpoint returning `text/event-stream` (Server-Sent Events).
* Ensure non-blocking streaming execution using Python `asyncio` queues.

#### 2. OpenRouter Pipeline & Model Routing
* Configure API client connecting to OpenRouter Gateway.
* Implement free-tier model dynamic fallback (`meta-llama/llama-3-8b-instruct:free`, `mistralai/mistral-7b-instruct:free`).
* Implement token usage counter and rate-limit retry wrapper.

#### 3. Agent Prompt Engineering & Schema Templates
* Author explicit system prompts and operational rules for **Researcher**, **Writer**, and **Reviewer**.
* Enforce output formatting (JSON/Markdown schemas) for context handoffs between agents.
* Implement `[UNCERTAIN: reason]` enforcement prompt logic for the Researcher.

#### 4. Deterministic Audit Engine ("The Teeth")
* Implement the Reviewer's three deterministic checks (Structural Compliance, Uncertainty Handling, Reference Ledger Completeness).
* Build iterative feedback loop controller enforcing the **maximum 2 revision attempts** boundary rule.
* Pass structured rejection payloads (`line_item_critique`, `missing_sources`, `phantom_claims`) to the Writer on revision cycles.

#### 5. Telemetry & Fallback Logging
* Track elapsed time and estimated token counts; token counts are approximations based on text length.
* Write rejected draft diffs and critique artifacts to local disk (`/logs/rejections/`).
* Generate pre-rendered offline sample briefings (`/data/offline_briefing_sample.md`) for emergency demo fallbacks.

---

### 🟦 FRONTEND IMPLEMENTATION ROLE & DELIVERABLES

The frontend implementation provides a responsive, real-time user interface for visualizing agent telemetry and exporting documents directly in the browser.

#### 1. Minimalist Monochrome UI
* Build responsive layout using React.js (Vite) and Tailwind CSS in a high-contrast black-and-white theme.
* Design a split-pane layout: Left pane for Agent Telemetry & Rejection Feed; Right pane for Briefing Document Viewer.
* Integrate Lucide icons for agent status indicators (`Researcher`, `Writer`, `Reviewer`).

#### 2. Live Event Stream Consumer
* Implement custom EventSource hook connecting to FastAPI SSE streaming endpoints.
* Parse real-time SSE events to update active agent state, thought logs, current iteration count, and elapsed timer badges.

#### 3. Reviewer Audit & Diff Viewer
* Build an interactive audit log component highlighting Reviewer rejection events.
* Display line-item critique notes and visual diffs showing draft improvements across revision cycles.

#### 4. Client-Side Document Downloader
* Implement zero-backend browser Blob file export for approved briefing documents.
* Provide instant download buttons for Markdown (`.md`) and Plain Text (`.txt`).

#### 5. Emergency Offline Mode
* Build a prominent one-click UI trigger ("⚡ Load Demo Briefing") to load cached offline sample briefings instantly.
* Ensures presentation continuity even during model rate limits or network failures during live demos.

---

### 🤝 Frontend–Backend Integration Checkpoints

```
+-----------------------------------------------------------------------------------+
| BACKEND DELIVERABLE                           FRONTEND CONSUMPTION POINT          |
+-----------------------------------------------------------------------------------+
| 1. GET/POST /api/briefing/stream          -->  EventSource / fetch-event-source   |
| 2. SSE Event: "agent_status"              -->  Telemetry Sidebar / Progress Feed  |
| 3. SSE Event: "reviewer_rejection"        -->  Audit Diff Viewer Component        |
| 4. SSE Event: "final_payload"             -->  Split-Pane Document Viewer         |
| 5. Static /offline_sample.json            -->  Emergency Offline Mode Toggle      |
+-----------------------------------------------------------------------------------+
```

---

## 4. FRONTEND–BACKEND INTEGRATION CONTRACT: SCHEMAS & EVENT PROTOCOLS

The frontend and backend components communicate through fixed data structures and event protocols without depending on external database schemas.

### 📜 Mandatory Executive Briefing Section Headings
All drafts and final documents **MUST** populate these 6 exact markdown headings:
1. `# Executive Summary`
2. `# Market Context`
3. `# Key Competitors & Metrics`
4. `# Risks & Regulations`
5. `# Strategic Recommendations`
6. `# Verified Source Ledger`

---

### 📡 SSE Status Event Format

Backend streams updates adhering to this JSON schema:

```json
{
  "event": "agent_telemetry",
  "data": {
    "agent": "Reviewer",
    "status": "in_progress",
    "status_message": "Cross-referencing draft metrics against research notes...",
    "iteration": 1,
    "max_iterations": 2,
    "telemetry": {
      "elapsed_seconds": 14.2,
      "estimated_tokens": 1850,
          },
    "rejection_critique": null
  }
}
```

#### Rejection Event Data Payload Example:
```json
{
  "event": "reviewer_rejection",
  "data": {
    "agent": "Reviewer",
    "status": "rejected",
    "status_message": "Demonstration rejection: a reference entry is missing from the ledger.",
    "iteration": 1,
    "max_iterations": 2,
    "telemetry": {
      "elapsed_seconds": 18.7,
      "estimated_tokens": 2400,
    },
    "rejection_critique": {
      "audit_dimension": "Reference Ledger Completeness",
      "failed_line": "A reference entry is missing from the reference ledger.",
      "remediation_note": "List the missing reference entry in the ledger."
    }
  }
}
```

---

### 📦 Final Payload Format
When execution succeeds (or max iterations complete), the backend returns the completed Markdown briefing after the configured workflow checks:

```json
{
  "event": "final_delivery",
  "data": {
    "status": "completed",
    "iteration_count": 2,
    "total_elapsed_seconds": 42.8,
    "total_tokens": 5120,
    "markdown_content": "# Executive Summary\n\n..."
  }
}
```

---

## 5. 7-MINUTE DEMO DAY PRESENTATION SCRIPT

| Timestamp | Segment Focus | Presentation Script & Demonstration Action |
| :--- | :--- | :--- |
| **0:00 – 0:45** | **The Core Problem** | **Presenter:** State clearly: *"Producing a structured research briefing takes time, and rushed workflows can leave unsupported claims and missing references."* |
| **0:45 – 1:45** | **System Architecture** | **Presenter:** Explain the 3-agent pipeline: Researcher synthesizes available knowledge, Writer structures the briefing, and Reviewer performs configured rule-based checks. Explain how the independently developed backend and frontend components integrate. |
| **1:45 – 3:00** | **The Rejection Moment** | **Presenter & UI Demo:** Key evaluation highlight: Walk through an illustrative review rejection, the logged critique, and the Writer's subsequent revision. Explain that the deterministic audit engine checks structure, uncertainty handling, and reference-ledger completeness—not factual accuracy or source authenticity. |
| **3:00 – 3:30** | **Live Run Trigger** | **Presenter:** Prompt the audience for an unexpected briefing topic. Submit the topic on the UI and show live SSE streaming activating. |
| **3:30 – 5:30** | **Buffer Walkthrough** | **Presenter & UI Demo:** Never watch a progress bar. Show the offline demonstration briefing to illustrate the interface and document formatting. Make clear that its content is illustrative and has not been independently researched or verified. |
| **5:30 – 6:15** | **Live Run Delivery** | **Presenter:** Return to the completed live run. Inspect the completed briefing and its rule-based review status, then demonstrate the client-side Markdown (`.md`) download. |
| **6:15 – 7:00** | **Metrics & Defense** | **Presenter:** Discuss reported elapsed time and estimated token count, explain the limitations of the rule-based checks, and transition to Q&A. |
