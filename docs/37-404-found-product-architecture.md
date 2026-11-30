# 37 — 404 Found Product Architecture & Architecture Decision Records (ADRs)

**Product Name:** AI Engineering Academy **by 404 Found**  
**Assistant Name:** **404 Found AI**  
**Document Status:** M1 Authoritative Architecture Baseline (supersedes conflicting server/AI assumptions in `docs/M1/04-M1-PLATFORM-ARCHITECTURE-BACKEND-AND-AI-TUTOR.md` and legacy Stage 4 "zero backend" statements in `docs/35-stage4-delivery-report.md`).

---

## 1. Product Identity & Scope

**AI Engineering Academy by 404 Found** is an interactive, bilingual (Arabic RTL + English LTR), OS-adaptive (**Linux Bash** & **Windows PowerShell 7 + WSL2**) engineering academy that transforms the complete 16-course AI Backend Engineering curriculum — plus an independent **Advanced NLP & Arabic Language Intelligence** specialization — into a hands-on engineering studio paired with **404 Found AI**, a privacy-first BYOK (Bring Your Own Key) engineering assistant.

### Brand Hierarchy
- **Platform:** AI Engineering Academy **by 404 Found**
- **AI Assistant:** **404 Found AI**
- **Visual System:** Precision Engineering Studio (60-30-10 Graphite Dark / Alabaster Light, `IBM Plex Sans Arabic` + `Plus Jakarta Sans` + `JetBrains Mono`, Zero-Pill metadata discipline, WCAG 2.2 AA).
- **Non-Goals:** No mandatory login wall, no academy-billed LLM proxy for student traffic, no unisolated arbitrary server-side execution of student code, and no decorative "AI hype" copy or synthetic progress metrics.

---

## 2. High-Level System Architecture

```text
┌──────────────────────────────────────────────────────────────────────────────────┐
│ Browser SPA (React 19 + TypeScript + Vite 6 + Tailwind v4 — Local-First)         │
│                                                                                  │
│  ├── Core Learning Studio (Preserved & Expanded)                                 │
│  │   ├── OS Onboarding (Linux Bash vs Windows PowerShell 7 + WSL2)               │
│  │   ├── Curriculum Map, Interactive SVG Graph & 5-State Course Release Badges   │
│  │   ├── Two-Zone Lesson Workbench (Schema v3 + osVariants + Embedded Labs)      │
│  │   ├── Dual-Shell Virtual Terminal v2 + Pyodide 3.12 Web Worker Sandbox        │
│  │   ├── Deep AI Simulators (VRAM/KV, Hybrid RAG, AR/EN BPE/Attention, FastAPI)  │
│  │   ├── Production Incident Triage, Diagnostic Placement, FSRS-4.5 & Skill Graph│
│  │   └── Author Studio (Isolated Draft Validator & Live Preview)                 │
│  │                                                                               │
│  ├── 404 Found AI Subsystem (M2–M3 — 100% Client-Side BYOK)                      │
│  │   ├── /assistant Full Workspace + Contextual Side Panel (Lessons/Labs/Review) │
│  │   ├── Local Curriculum Retriever (BM25/TF-IDF over approved lessons & docs)   │
│  │   ├── Prompt Composer (8 Modes + Spoiler Lock + OS Context + Injection Guard) │
│  │   ├── Provider Registry (Gemini, OpenAI-Compatible/Ollama, Anthropic, Custom) │
│  │   ├── Key Vault (In-Memory Session Default; Optional AES-GCM Encrypted Local) │
│  │   └── Local Chat Store (IndexedDB — Isolated from LearnerState & Cloud Sync)  │
│  └──────────────────────────┬───────────────────────────────┬────────────────────┘
│                             │                               │
│  Direct Browser HTTPS       │                               │ HTTPS + Firebase ID Token
│  (Student's Own Key ONLY)   │                               │ (NO AI keys, NO chat history)
▼                             ▼                               ▼
┌─────────────────────────────────────────┐   ┌────────────────────────────────────┐
│ Student-Chosen External / Local AI APIs │   │ Academy Backend (`server.ts`)      │
│  • Google Gemini (`@google/genai`)      │   │ Express 5 + Drizzle ORM            │
│  • OpenAI / OpenRouter / Groq / Together│   │  • GET  /api/v1/health             │
│  • Local Ollama / vLLM / LM Studio      │   │  • GET  /api/v1/progress           │
│  • Anthropic (with CORS honesty notice) │   │  • POST /api/v1/progress/import... │
│  • Custom OpenAI-Compatible Endpoint    │   │  • PUT  /api/v1/profile            │
│                                         │   │  • POST /api/v1/projects/verify... │
│  ZERO traffic routed via Academy Server │   │  • DELETE /api/v1/account          │
└─────────────────────────────────────────┘   └───────────────┬────────────────────┘
                                                              │
                                                              ▼
                                              ┌────────────────────────────────────┐
                                              │ Managed Cloud Services             │
                                              │  • Cloud SQL PostgreSQL (6 tables) │
                                              │  • Firebase Auth (Google Sign-In)  │
                                              └────────────────────────────────────┘
```

---

## 3. Navigation & Route Map (Current + Planned)

| Route | Status | Purpose |
| :--- | :--- | :--- |
| `/` | Live | Home workbench, quick resume, OS badge, and direct entry to academy tracks & 404 Found AI |
| `/dashboard` | Live | Mastery overview, FSRS due queue, Skill Knowledge Graph, diagnostic status |
| `/learn` & `/course/:slug` | Live | 4-Semester Curriculum Map, SVG dependency graph, Course Release Status badges (`catalog_only` → `published`), and **Advanced Tracks** tab (M5) |
| `/lesson/:slug` | Live | Two-Zone Interactive Lesson Workbench with contextual **404 Found AI** side panel (M2/M3) |
| `/lab/:slug` | Live | Dual-Shell Terminal (`linux-aib100`), Deep AI Simulators (`ai-simulators`), Pyodide Python Sandbox (`python-sandbox`), Production Incident Triage (`incident-triage`), RAG Playground (`rag-playground`), Agent Loop (`agent-loop`), and Arabic NLP Lab (M5) |
| `/review` | Live | FSRS-4.5 spaced repetition queue, weak skills remediation, diagnostic checks |
| `/projects` & `/projects/:slug` | Live | Course project workspaces, milestone deliverables, SSRF-safe GitHub Repo Verifier |
| `/assistant` | Planned (M2) | Dedicated **404 Found AI** engineering assistant workspace (provider setup, 8 modes, sessions, citations, export/delete) |
| `/tracks/advanced-nlp` | Planned (M5) | **Advanced NLP & Arabic Language Intelligence** specialization portal (`NLP-A`–`NLP-F`) |
| `/profile` | Live | OS track switching, theme/language/motion preferences, local export/delete, optional Firebase Cloud Sync, and BYOK security shortcut (M2) |
| `/author` | Live | Isolated Schema v3 JSON content validator & live preview |

---

## 4. Architecture Decision Records (ADRs)

### ADR-001: Keep Express 5 + Drizzle ORM + Cloud SQL PostgreSQL for the Academy Backend
- **Status:** Accepted (supersedes the earlier `docs/M1/04` draft proposal to use FastAPI for the academy backend).
- **Context:** The production academy server (`server.ts`) is already built, tested, and deployed on Express 5 + Drizzle ORM + Cloud SQL PostgreSQL (`src/db/schema.ts`, 6 tables) + Firebase Google Sign-In (`src/middleware/auth.ts`). Meanwhile, `AIB-301` teaches students how to build Python FastAPI services.
- **Decision:** Keep the TypeScript Express 5 + Drizzle + Cloud SQL backend for the academy platform. Do **not** rewrite it to FastAPI.
- **Consequences:** Zero wasted migration churn, unified TypeScript types across client and server, fast single-process Vite + Express runtime on port 3000, while keeping FastAPI strictly as a taught subject inside `AIB-301`–`AIB-490`.

### ADR-002: BYOK Direct Browser-to-Provider Architecture for 404 Found AI
- **Status:** Accepted (supersedes the `docs/M1/04` server-side Gemini proxy assumption for student tutoring).
- **Context:** Students must be able to use their own API keys across Gemini, OpenAI-compatible providers, local Ollama/vLLM/LM Studio, Anthropic, or custom endpoints without exposing keys to the academy operator or forcing the academy to fund unbounded LLM usage.
- **Decision:** All **404 Found AI** inference calls go directly from the student's browser to the selected provider endpoint. Student API keys are **never** transmitted to `/api/v1/*`, stored in PostgreSQL, written to Firebase, included in `LearnerState`, or synced to the cloud.
- **Consequences:** Zero server-side key liability, zero academy LLM operating cost, full provider choice. Browser CORS limits (notably Anthropic or non-CORS custom endpoints) must be disclosed honestly with clear actionable guidance rather than silently proxying keys through the academy server.

### ADR-003: Isolated Local Conversation Persistence (Separate from `LearnerState` & Cloud Sync)
- **Status:** Accepted.
- **Context:** `LearnerState` (`localStorage` v4) is serialized and sent to `POST /api/v1/progress/import-local` when a learner opts into Cloud Sync.
- **Decision:** Store **404 Found AI** provider config metadata (excluding raw keys by default), encrypted key blobs (if opted in), and chat history in dedicated browser storage (`IndexedDB` / isolated local keys under `404found_ai_*`) completely decoupled from `LearnerState`. Never include `404found_ai_*` stores in cloud sync payloads.
- **Consequences:** Impossible to accidentally leak API keys or private chats into Cloud Sync; supports independent "Clear Chat History", "Wipe Saved Keys", and "Export Markdown/JSON".

### ADR-004: Explicit 5-State Course Release Lifecycle (`catalog_only` → `published`)
- **Status:** Accepted.
- **Context:** The academy catalog lists all 16 courses from the official 148-page curriculum PDF, while 6 courses currently have published interactive lessons and 10 are catalog entries awaiting M4/M6 authoring. Previously `verifiedSource: false` overloaded both source provenance and authoring readiness.
- **Decision:** Introduce an explicit `releaseStatus: 'catalog_only' | 'draft' | 'in_review' | 'approved' | 'published'` on every `Course` record (distinct from `verifiedSource: boolean`). Only `approved`/`published` courses count toward overall academy completion percentages or unlock downstream mastery claims; `catalog_only` courses clearly display their official PDF syllabus overview, prerequisites, and planned milestone status.
- **Consequences:** Complete transparency for learners, accurate progress bars, and enforceable CI content validation (`npm run content:validate`).

### ADR-005: Independent Advanced NLP & Arabic Language Intelligence Specialization
- **Status:** Accepted.
- **Context:** `AIB-203` already covers core NLP, BPE, Transformers, Mini-GPT, AraBERT fine-tuning, and LoRA/QLoRA. Deep Arabic linguistic engineering and production NLP require dedicated depth without bloating Semester 3.
- **Decision:** Create **Advanced NLP & Arabic Language Intelligence** (`NLP-A` through `NLP-F`) as an optional specialization under `/tracks/advanced-nlp` and `Advanced Tracks` in the Curriculum Map, requiring `AIB-120` + `AIB-203` as prerequisites and explicitly referencing `AIB-203` without repeating foundational Transformer mechanics.
- **Consequences:** Preserves core 4-semester pacing while offering genuine graduate/production-grade Arabic NLP depth.

### ADR-006: Single Package Manager (`npm`) & Full-Stack CI Parity
- **Status:** Accepted.
- **Context:** The presence of both `bun.lock` and an out-of-sync `package-lock.json` broke GitHub Actions `npm ci` (`run 46409400791`), and `playwright.config.ts` previously launched `vite preview` in CI which did not serve `/api/v1/*` endpoints.
- **Decision:** Standardize exclusively on **npm** (`package-lock.json`, no `bun.lock`) matching `.github/workflows/ci.yml` (`Node 22` + `npm ci`), and boot the production Express server (`NODE_ENV=production npx tsx server.ts`) in `playwright.config.ts` so both static UI and `/api/v1/*` security gates are verified identically in local and CI runs.
- **Consequences:** Deterministic installs across Linux/macOS/Windows CI runners and true end-to-end verification of full-stack routes.

---

## 5. Non-Destructive Preservation Contract

Across M2–M7, every existing capability MUST remain intact and continuously tested by unit tests and Playwright E2E specs:
1. First-visit OS Onboarding (`Linux` vs `Windows PowerShell 7 + WSL2`) and `LearnerState` schema migrations.
2. Dual-Shell Virtual Terminal v2, Pyodide 3.12 Web Worker Python Sandbox, 4 Deep AI Simulators, and Production Incident Triage.
3. FSRS-4.5 Spaced Repetition, Skill Knowledge Graph, and Zero-Hint Diagnostic Placement.
4. All 6 currently published courses (`AIB-100`, `AIB-101`, `AIB-102`, `AIB-110`, `AIB-301`, `AIB-302`) and their 16 lessons, 37 questions, 4 terminal exercises, and 6 projects.
5. Optional Firebase Google Sign-In, Cloud SQL non-destructive merge sync, Right-to-Erasure account deletion, and SSRF-safe GitHub Repo Verifier.
6. Author Studio draft isolation and WCAG 2.2 AA accessibility compliance across AR RTL / EN LTR and Dark / Light modes.
