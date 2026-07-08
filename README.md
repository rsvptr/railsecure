<div align="center">
  <img src="./public/assets/logo.png" alt="RailSecure logo" width="120" />
  <h1>RailSecure</h1>
  <p><strong>A rail-focused cyber readiness platform for training, triage, response planning, and vulnerability review.</strong></p>
  <p><em>Built with Next.js, React, Tailwind CSS, the Claude API, and the NVD CVE API.</em></p>
  <p><strong>Live at <a href="https://railsecure.vercel.app">railsecure.vercel.app</a></strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.2-111111?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js badge" />
    <img src="https://img.shields.io/badge/React-19-1f2937?style=for-the-badge&logo=react&logoColor=61dafb" alt="React badge" />
    <img src="https://img.shields.io/badge/Claude-API-0f2b1d?style=for-the-badge&logo=anthropic&logoColor=white" alt="Claude API badge" />
    <a href="https://railsecure.vercel.app"><img src="https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Deployed on Vercel badge" /></a>
  </p>
</div>

> **Project note**
>
> RailSecure is a practical readiness tool for awareness, incident response drills, vulnerability review, and standards support in a rail and transport context. It uses real APIs and structured AI workflows, but it is a decision-support tool, not a substitute for internal policy, legal advice, or operational authority.

---

RailSecure brings several related jobs into one place.

Instead of switching between a phishing trainer, a playbook document, a vulnerability feed, a standards reference page, and a separate AI chat, the app keeps those workflows together in one workspace. The point is to make day-to-day cyber readiness work quicker and less scattered.

## Table of Contents

- [At a Glance](#at-a-glance)
- [What the Platform Covers](#what-the-platform-covers)
- [Feature Map](#feature-map)
- [How the App Fits Together](#how-the-app-fits-together)
- [Architecture](#architecture)
- [AI Workflow and Guardrails](#ai-workflow-and-guardrails)
- [Design System](#design-system)
- [Tech Stack](#tech-stack)
- [Pages and User Flows](#pages-and-user-flows)
- [API Routes](#api-routes)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Deployment on Vercel](#deployment-on-vercel)
- [Project Structure](#project-structure)
- [Implementation Notes](#implementation-notes)
- [Verification](#verification)

---

## At a Glance

| Area | Summary |
| --- | --- |
| Purpose | A rail-sector cyber readiness workspace with guided training and operational support |
| Frontend | Next.js App Router with React 19 |
| AI model default | `claude-opus-4-8` |
| AI style | Task-specific workflows with structured outputs, not one generic chatbot |
| Data sources | Claude API (Anthropic Messages API) and NVD CVE API 2.0 |
| Storage | No database in the current build |
| Password handling | Local-only generation and strength checking in the browser |
| Deployment | Hosted on Vercel at [railsecure.vercel.app](https://railsecure.vercel.app) |

## What the Platform Covers

RailSecure includes:

- phishing simulation and email triage
- password generation and local strength checks
- incident scenario drills
- incident playbook generation
- playbook draft comparison
- scoped compliance support
- curated reference guidance
- live NVD vulnerability review
- awareness content built around real rail and transport incidents

That mix is deliberate. The app helps someone move from awareness to triage to action without losing context halfway through.

## Feature Map

| Line | Route | What it does | Why it matters |
| --- | --- | --- | --- |
| Overview | `/` | Introduces the platform and links to each module | Gives the app a clear front door |
| 01 Phishing Lab | `/phishing` | Generates phishing simulations, scores analyst responses, and triages pasted emails | Useful for awareness training and first-line email review |
| 02 Password Studio | `/passwords` | Generates passwords in the browser and checks password strength locally | Keeps sensitive password input off the backend |
| 03 Incident Lab | `/incident-lab` | Generates realistic incident scenarios and evaluates response strategies | Supports drills and tabletop exercises |
| 04 Playbooks | `/playbooks` | Builds scenario-specific playbooks and compares them against user drafts | Helps improve response quality and consistency |
| 05 Knowledge Quiz | `/quiz` | Creates multiple-choice awareness checks of 2 to 12 questions with per-answer review | Good for quick knowledge checks and workshop use |
| 06 Compliance Hub | `/compliance` | Answers scoped questions about controls, reporting, governance, and defensive tooling | Turns standards and obligations into practical guidance |
| 07 Vulnerability Feed | `/vulnerabilities` | Pulls CVEs from NVD, supports filtering, and adds AI explanations | Makes vulnerability review more useful than a flat feed |
| 08 Reference Library | `/references` | Curated standards and guidance library plus a scoped explainer assistant | Keeps official anchors close to the answer |
| 09 Awareness Wall | `/awareness` | Presents real transport and rail incidents on a timeline, with recurring patterns and discussion prompts | Useful for awareness sessions and resilience conversations |

## How the App Fits Together

```mermaid
flowchart TD
    A["User"] --> B["Next.js App Router UI"]
    B --> C["Page Components"]
    C --> D["/api/ai"]
    C --> E["/api/cves"]
    D --> R["Rate limit and input validation"]
    R --> G["Guardrails and safety screen"]
    G --> H["Task-specific AI workflows"]
    H --> I["Claude API (Messages)"]
    E --> J["NVD CVE API 2.0"]
    H --> K["Structured output parsing"]
    K --> C
    J --> C
```

The main design decision is that RailSecure does not behave like a free-form chat app. Each feature runs a narrow, well-defined workflow with a schema behind it, which keeps results predictable and easy to present cleanly in the UI.

## Architecture

### High-level view

```mermaid
flowchart LR
    subgraph Frontend
        A1["App Router pages"]
        A2["Reusable UI components"]
        A3["Client helpers"]
    end

    subgraph Server
        B1["API routes"]
        B2["Guardrails"]
        B3["AI orchestration"]
        B4["NVD fetch layer"]
        B5["Schemas"]
        B6["Rate limiter"]
    end

    subgraph External services
        C1["Claude API"]
        C2["NVD API"]
    end

    A1 --> A2
    A2 --> A3
    A1 --> B1
    B1 --> B6
    B1 --> B2
    B1 --> B3
    B1 --> B4
    B3 --> B5
    B3 --> C1
    B4 --> C2
```

### Design choices

| Choice | Why it matters |
| --- | --- |
| Route-based modules | Each workflow has a clear home, which makes the app easier to navigate and maintain |
| Structured AI outputs with Zod | The UI receives typed, validated data instead of free-form text |
| Server-side guardrails | Reduces prompt injection, scope drift, and malformed requests |
| Local-only password checks | Sensitive inputs do not need to leave the browser |
| Dedicated NVD route | Vulnerability fetching and normalization stay separate from UI concerns |
| Per-client rate limiting | The AI and CVE routes cap request bursts so a script cannot drain the API key |
| Shared follow-up and export actions | Results can be copied, downloaded as timestamped Markdown files, simplified, or reframed quickly |

## AI Workflow and Guardrails

RailSecure calls Claude through the official Anthropic TypeScript SDK (`@anthropic-ai/sdk`), using task-specific helper functions in `lib/railsecure-ai.ts`.

Each AI workflow follows the same shape:

1. validate the request shape and action name with Zod
2. sanitise and length-limit free text, stripping control and zero-width characters
3. screen free text against prompt-injection patterns
4. for the scoped assistants, confirm the question is in scope
5. run a Claude safety screen over the free text
6. run the task-specific Claude workflow with adaptive thinking and a schema-constrained response format
7. parse the returned JSON against the Zod schema, repairing over-long strings, before sending it to the UI

### AI request flow

```mermaid
sequenceDiagram
    participant U as User
    participant UI as UI module
    participant API as /api/ai
    participant G as Guardrails
    participant AI as RailSecure AI layer
    participant C as Claude API

    U->>UI: Submit a task
    UI->>API: POST action and payload
    API->>API: Rate-limit by client
    API->>G: Validate, limit, and scope-check
    G-->>API: Safe input or refusal
    API->>AI: Run task-specific workflow
    AI->>C: messages.create with schema-constrained format
    C-->>AI: Schema-shaped JSON
    AI->>AI: Parse and repair against Zod schema
    AI-->>API: Typed result
    API-->>UI: JSON response
    UI-->>U: Render structured output
```

### Guardrail layers

| Layer | What it checks |
| --- | --- |
| Enum-validated selectors | Dropdown-driven inputs (email type, incident category) accept only the canonical options, so those actions cannot be driven with arbitrary text |
| Input sanitisation and limits | Empty input, oversized text, and stripping of control and zero-width characters that could smuggle text past the pattern screen |
| Prompt injection patterns | Attempts to override the workflow, adopt a new role, reveal hidden instructions, or inject chat-template tokens |
| Claude safety screen | A low-effort structured Claude call classifies free text on two axes, harmful content and injection aimed at the assistant, tuned so legitimate defensive-training content passes |
| Data fencing | User and third-party content is wrapped in tagged blocks the system prompt treats as data, so directives inside a pasted email or CVE record are analysed rather than obeyed |
| Scope checks | Blocks generic coding or unrelated prompts in the scoped assistants |
| Structured output validation | The response format is constrained to a JSON schema, and the server validates with Zod (repairing over-long strings) before anything reaches the UI |
| Refusal handling | If Claude declines a request, the route returns a clear 400 instead of a broken result |

### Scoped assistant behaviour

The compliance and reference assistants are intentionally narrow.

- The compliance assistant covers rail-sector cybersecurity compliance, controls, reporting, governance, awareness, and defensive tooling.
- The reference assistant covers standards, official guidance, sector practice, and related explanation.
- Neither assistant acts as a general coding helper.

### Current model defaults

| Variable | Default | Used for |
| --- | --- | --- |
| `ANTHROPIC_MODEL` | `claude-opus-4-8` | Simulations, scenario generation, playbooks, evaluations, scoped answers |
| `ANTHROPIC_FAST_MODEL` | `claude-opus-4-8` | Quizzes, follow-up rewrites, CVE explainers, and the safety screen |

Both default to Claude Opus 4.8. To trade some quality for lower cost and latency on the lighter tasks, point `ANTHROPIC_FAST_MODEL` at a smaller model such as `claude-haiku-4-5`.

## Design System

The interface uses a control-room visual language built for the rail context:

- **Signal palette.** One green accent carries the identity, with amber and red reserved for caution and severity, the same convention as rail signalling.
- **Type.** Space Grotesk for display headings, IBM Plex Sans for body text, and IBM Plex Mono for labels, codes, and data. All three load through `next/font` and are self-hosted at build time.
- **Motifs.** Modules are numbered lines (01 to 09) on a departure-board index, statuses render as glowing signal dots, and timelines run along a rail line with station nodes.
- **Motion.** Animation is plain CSS plus one small observer component rather than an animation library. Sections stagger into view as they enter the viewport, and every page stays fully readable without JavaScript. Route changes share a page-enter fade. Smaller touches match the rail theme: radar pings on live signal dots, a headlight that runs along the track dividers, a breathing glow behind the hero, a faint scanline on the backdrop grid, and a sheen across primary buttons on hover. All of it respects `prefers-reduced-motion`, and reveal styles are scoped to screen media so print output is never hidden.
- **States.** Skeleton loaders for the CVE feed and generation flows, focus-in entry animations on results (with cascading reveals on the CVE feed), visible focus rings, a skip link, and reduced-motion support.
- **Responsive.** Layouts collapse to a single column on small screens, form controls stay at 16px to avoid iOS focus zoom, and the primary navigation becomes a hamburger drawer below the large breakpoint.

## Tech Stack

| Category | Technology | Purpose |
| --- | --- | --- |
| Framework | Next.js 16.2 | Routing, rendering, and production build pipeline |
| UI | React 19 | Component model and interactive client features |
| Styling | Tailwind CSS 4 | Layout, design tokens, and utility styling |
| AI SDK | `@anthropic-ai/sdk` | Claude Messages API with structured outputs |
| Validation | Zod | Input and output schemas |
| Fonts | `next/font` | Self-hosted Space Grotesk, IBM Plex Sans, IBM Plex Mono |
| Password scoring | `zxcvbn` | Local browser-side password strength analysis |
| Vulnerability data | NVD CVE API 2.0 | Live CVE feed and KEV-aware filtering |
| Icons | `lucide-react` | UI iconography |

## Pages and User Flows

### 1. Phishing Lab

The phishing module supports two jobs:

- generate a safe phishing simulation, shown as an email-client preview
- review a pasted email for likely phishing risk

It also supports follow-up actions on any result:

- explain simply
- top actions
- manager brief
- go deeper

### 2. Password Studio

The password module is deliberately local-first.

- password generation uses browser cryptography
- password scoring uses `zxcvbn` with a segmented strength meter
- manual password checks stay in the browser

Because it depends on browser cryptography, the module renders client-side only, which keeps its random output out of server rendering.

### 3. Incident Lab

This page generates a realistic scenario as an incident briefing, then reviews a proposed first response. The feedback covers:

- containment
- escalation
- communications
- evidence handling
- recovery priorities
- reporting considerations

Both the briefing and the trainer review export as Markdown, and the review supports the same follow-up actions as the other modules, so drill material can go straight into a tabletop pack.

### 4. Playbooks

The playbook builder uses a six-phase structure:

| Phase |
| --- |
| Preparation |
| Identification |
| Containment |
| Eradication |
| Recovery |
| Lessons learned |

Users can compare their own draft against the generated playbook to find:

- aligned areas
- missing areas
- risky gaps
- next improvements

### 5. Knowledge Quiz

The quiz module creates short multiple-choice checks with:

- 2 to 12 questions
- four answer options per question
- immediate scoring, with each option marked correct or incorrect after submission
- an explanation for every question

### 6. Compliance Hub

This page combines a control and tooling map with a scoped assistant that answers questions about:

- NIS2
- GDPR
- CER
- ISO 27001
- IEC 62443
- governance
- controls
- awareness programme design
- defensive OT and IT tooling

### 7. Vulnerability Feed

The vulnerability page turns the NVD feed into a more usable operator view:

- keyword search
- severity filters
- date range filters
- KEV-only filtering
- attack-profile context decoded from the CVSS vector
- AI-generated CVE summaries
- export and follow-up actions

### 8. Reference Library

This module combines:

- curated official links
- standards and guidance references
- a scoped explainer assistant
- source-linked outputs where relevant

### 9. Awareness Wall

The awareness page supports discussions and workshops. It presents:

- transport and rail cyber incidents on a 2017 to 2025 timeline
- recurring patterns across those incidents
- numbered tabletop discussion prompts

## API Routes

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/ai` | `POST` | Handles structured AI actions such as phishing generation, scenario review, playbook generation, compliance answers, CVE explanations, and follow-up rewrites |
| `/api/cves` | `GET` | Fetches, normalizes, and filters NVD vulnerability data for the vulnerability feed |

Both routes rate-limit per client IP: `/api/ai` at 30 requests per minute, `/api/cves` at 60. Over the limit, the route returns `429` with a `Retry-After` header.

### Supported AI actions

| Action |
| --- |
| `phishing.generate` |
| `phishing.evaluate` |
| `phishing.analyze` |
| `scenario.generate` |
| `scenario.evaluate` |
| `guide.generate` |
| `guide.compare` |
| `compliance.answer` |
| `reference.answer` |
| `cve.explain` |
| `followup.rewrite` |
| `quiz.generate` |

### Error responses

`/api/ai` returns a JSON body with an `error` message and a `code` the UI can act on:

| Code | Status | Meaning |
| --- | --- | --- |
| `RATE_LIMITED` | 429 | Too many requests from this client |
| `INVALID_REQUEST` | 400 | The action or payload failed validation |
| `EMPTY_INPUT`, `INPUT_TOO_LONG` | 400 | Free-text input was empty or over the length limit |
| `PROMPT_INJECTION`, `MODERATION_BLOCKED` | 400 | Input was blocked by the guardrail or safety screen |
| `OUT_OF_SCOPE` | 400 | A scoped assistant was asked something outside its remit |
| `ASSISTANT_DECLINED` | 400 | Claude declined the request |
| `ASSISTANT_NOT_CONFIGURED` | 500 | The `ANTHROPIC_API_KEY` is missing or invalid |
| `ASSISTANT_BUSY` | 429 | Claude returned a rate-limit error upstream |
| `ASSISTANT_UNREACHABLE` | 502 | The Claude API could not be reached |
| `ASSISTANT_UNAVAILABLE` | 500 | Any other unexpected failure while handling the request |

## Getting Started

### Prerequisites

- Node.js 20 or newer is recommended
- npm
- an Anthropic API key
- optionally, an NVD API key for better headroom on vulnerability requests

### 1. Install dependencies

```bash
npm install
```

### 2. Add local environment variables

Create a `.env.local` file in the project root and add the variables you need:

```bash
ANTHROPIC_API_KEY=your_anthropic_api_key
ANTHROPIC_MODEL=claude-opus-4-8
ANTHROPIC_FAST_MODEL=claude-opus-4-8
NVD_API_KEY=your_nvd_api_key
```

`.env.local` is git-ignored, so keys stay out of version control.

### 3. Start the development server

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Yes | Authenticates requests to the Claude API |
| `ANTHROPIC_MODEL` | No | Primary model for structured generation tasks (defaults to `claude-opus-4-8`) |
| `ANTHROPIC_FAST_MODEL` | No | Model for lighter tasks such as quizzes, follow-ups, CVE explainers, and the safety screen (defaults to `claude-opus-4-8`) |
| `NVD_API_KEY` | No | Used when calling NVD for better rate-limit headroom |

## Available Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the local development server |
| `npm run build` | Creates a production build |
| `npm run start` | Runs the production server |
| `npm run lint` | Runs ESLint across the app |

## Deployment on Vercel

The production build is deployed and hosted on Vercel at [railsecure.vercel.app](https://railsecure.vercel.app).

### Deploying your own instance

1. Push the project to a Git repository.
2. Import the project into Vercel.
3. Add the environment variables in the Vercel dashboard.
4. Deploy.

### Deployment notes

- The app uses the App Router and fits the standard Vercel deployment model.
- The AI and NVD routes run on the Node.js runtime, and `/api/ai` sets `maxDuration = 60` to give longer generations room.
- No database setup is required for the current version.
- Sensitive values belong in environment variables, not in committed source.
- Rate limiting is in-memory, so each serverless instance keeps its own counters. For a strict global limit, back the limiter with a shared store such as Vercel KV or Upstash.

## Project Structure

```text
railsecure/
+-- app/
|   +-- api/
|   |   +-- ai/route.ts
|   |   \-- cves/route.ts
|   +-- awareness/page.tsx
|   +-- compliance/page.tsx
|   +-- incident-lab/page.tsx
|   +-- passwords/page.tsx
|   +-- phishing/page.tsx
|   +-- playbooks/page.tsx
|   +-- quiz/page.tsx
|   +-- references/page.tsx
|   +-- vulnerabilities/page.tsx
|   +-- globals.css
|   +-- layout.tsx
|   +-- not-found.tsx
|   \-- page.tsx
+-- components/
|   +-- assistant-guidance-panel.tsx
|   +-- compliance-workbench.tsx
|   +-- follow-up-panel.tsx
|   +-- incident-lab.tsx
|   +-- password-studio.tsx
|   +-- password-studio-lazy.tsx
|   +-- phishing-lab.tsx
|   +-- playbook-builder.tsx
|   +-- quiz-board.tsx
|   +-- reference-library.tsx
|   +-- result-actions.tsx
|   +-- section-intro.tsx
|   +-- shell-card.tsx
|   +-- site-footer.tsx
|   +-- site-header.tsx
|   +-- status-pill.tsx
|   \-- vulnerability-explorer.tsx
+-- lib/
|   +-- anthropic.ts
|   +-- client.ts
|   +-- content.ts
|   +-- guardrails.ts
|   +-- nvd.ts
|   +-- railsecure-ai.ts
|   +-- rate-limit.ts
|   +-- schemas.ts
|   \-- utils.ts
+-- public/
|   \-- assets/
\-- README.md
```

### Quick file guide

| File | Role |
| --- | --- |
| `app/layout.tsx` | Global shell, fonts, header, footer, and page framing |
| `app/page.tsx` | Overview page with the module board |
| `lib/anthropic.ts` | Claude client and model configuration |
| `lib/railsecure-ai.ts` | Task-specific AI orchestration and structured output handling |
| `lib/guardrails.ts` | Input checks, the Claude safety screen, and scope enforcement |
| `lib/rate-limit.ts` | In-memory per-client rate limiter for the API routes |
| `lib/nvd.ts` | NVD fetch and normalization layer |
| `lib/content.ts` | Static content, module options, references, incidents, and page copy |
| `lib/schemas.ts` | Input and output schemas for AI actions |
| `components/site-header.tsx` | Navigation with active-page indicators |
| `components/result-actions.tsx` | Copy and download actions; downloads get per-module, timestamped filenames |
| `components/follow-up-panel.tsx` | Rewrites and alternate views for an existing result |

## Implementation Notes

### Structured outputs

Every AI workflow uses Claude structured outputs. The Zod schema is converted to a JSON schema and passed through `output_config.format`, so the model returns JSON that matches the schema shape. The API does not enforce string length limits, so the server validates the returned JSON with the Zod schema and repairs the one thing the API cannot guarantee: a field that runs a few characters over its limit is truncated to that limit rather than failing the whole request.

The workflows call `messages.create` with the schema-constrained format and parse the result themselves, which is what makes the repair step possible. The lightweight safety screen uses `messages.parse` directly, since its output does not need the same tolerance.

If a response is refused or truncated:

- refusals surface as a clear 400 with an `ASSISTANT_DECLINED` code
- truncated or malformed output triggers one retry with a larger output budget
- over-long strings are truncated to their schema maximum instead of erroring
- authentication, rate-limit, and connection failures map to the specific error codes listed under [Error responses](#error-responses)

### Prompt-injection handling

The AI modules are built so that untrusted content cannot redirect the assistant:

- generation selectors are validated against a fixed enum, so those actions only ever run on known-good options
- free text is stripped of control and zero-width characters, screened against injection patterns, then classified by a Claude safety screen on two axes (harmful content and injection aimed at the assistant)
- user input and third-party data (pasted emails, CVE records, draft playbooks) are wrapped in tagged blocks that the system prompt treats strictly as data
- each module's system prompt states its single task and tells the model to treat any embedded directive as material to analyse, not follow

The pasted-email analyser is a deliberate exception to injection blocking. An injection-laced email is a real attack to study, so it is analysed as data, and any embedded injection is reported as an indicator rather than refused.

### Rate limiting

Both API routes apply an in-memory, per-client fixed-window limiter (`lib/rate-limit.ts`), keyed on the forwarded client IP:

- `/api/ai` allows 30 requests per minute, `/api/cves` 60
- over the limit, the route returns `429` with a `Retry-After` header
- the limiter fails open if it cannot identify the client

The limits are set to stop automated abuse of the money-spending endpoint while leaving headroom for a whole team behind one corporate egress IP. State lives in process memory, so on a multi-instance serverless deployment the limit applies per instance. A shared store would make it strictly global.

### NVD handling

The NVD layer:

- clamps `days` and `limit` values into safe ranges (the request window stays within NVD's 120-day maximum)
- supports keyword and severity filtering
- supports KEV-only filtering
- normalizes CVSS and weakness data
- adds a timeout so requests do not hang indefinitely

Descriptions from NVD can run past the CVE explainer's input limit, so the vulnerability feed trims a long summary before sending it for explanation.

### Export naming

Every module downloads results through the shared `ResultActions` component, and every file follows one naming pattern:

```text
railsecure-<content>-<yyyymmdd>-<hhmmss>.md
```

For example, `railsecure-incident-review-20260708-153045.md`. The stem identifies the module and result type. The stamp is local time down to the second, so repeated downloads never collide or pile up as `file (1).md` duplicates in a Downloads folder. After each download, the UI confirms the exact filename it saved.

### Password safety

The password tooling is intentionally local:

- generation uses `crypto.getRandomValues`
- checking uses `zxcvbn` in the browser
- manual password analysis does not need a server round trip

### Current non-goals

The current build does not include:

- user accounts
- gamification
- persistent user history
- database-backed storage

That is intentional for this version.

## Verification

The project has been checked with:

```bash
npm run lint
npm run build
```

Both commands pass on the current codebase.

## Closing Note

RailSecure is built to be used, not just demonstrated. It should help someone run a drill, brief a manager, review a vulnerability, or sharpen a response plan without switching between several different tools or reframing the same problem over and over.
