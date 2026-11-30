# AI Engineering Academy by 404 Found

منصة تعليمية عربية/إنجليزية (RTL / LTR) تحول منهج **AI Backend Engineering — Python on Linux** (و **Windows PowerShell 7 + WSL2**) إلى استوديو هندسي تفاعلي ومبني على المشاريع، مقترن بالمساعد الهندسي **404 Found AI** (بمعمارية BYOK لحماية مفاتيح الطلاب).

**الحالة الحالية:** Prototype 0.7 + **M0/M1 Recovery & Architecture Reconciliation**  
- **البنية المعتمدة حالياً (`ADR-001` – `ADR-006`):** واجهة React 19 + TypeScript + Vite 6 + Tailwind v4، مع خادم **Express 5 + Drizzle ORM + Cloud SQL PostgreSQL** ومصادقة **Firebase Google Sign-In** الاختيارية.
- **مدير الحزم الوحيد المعتمد:** **`npm`** (`package-lock.json` فقط؛ تم حذف `bun.lock` لتطابق كامل مع GitHub Actions CI على Node 22).
- **ملاحظة التوثيق التاريخي:** المستندات الأقدم مثل `docs/35-stage4-delivery-report.md` (مرحلة ما قبل الخادم) و `docs/M1/04` (مسودة FastAPI/خادم AI بروكسي) محفوظة كسجل تاريخي فقط؛ المرجع المعماري الملزم حالياً هو **`docs/36` حتى `docs/42`**.

## Current Verified Inventory (Observed)
- **Curriculum Catalog & Published Content (`npm run content:validate`):** **16 courses** mapped to the 148-page official PDF (`6 published`: `AIB-100`, `AIB-101`, `AIB-102`, `AIB-110`, `AIB-301`, `AIB-302`; `10 catalog_only` scheduled for M4 & M6), **16 lessons**, **126 interactive blocks**, **37 checkpoints**, **4 dual-shell terminal exercises**, **5 Pyodide Python sandbox challenges**, and **6 project workspaces**.
- **First-Visit OS Onboarding & Dual-Shell Engine:** Welcome OS selection canvas (`Linux Bash` vs `Windows PowerShell 7 + WSL2 Bridge`), `LearnerState` schema v4 migration, `osContentResolver.ts`, `commandTranslator.ts`, and Dual-Shell Virtual Terminal v2 with `Tab` autocomplete and inline Cross-OS equivalents.
- **Precision Engineering Studio UI:** 60-30-10 Graphite Dark / Alabaster Light palette, `IBM Plex Sans Arabic` + `Plus Jakarta Sans` + `JetBrains Mono`, Zero-Pill metadata hierarchy, global `⌘K / Ctrl+K` Command Palette, Two-Zone Interactive Workbench, and Interactive SVG Curriculum Dependency Graph.
- **Deep AI Simulators, Python Sandbox & Incident Triage:**
  - 4 interactive engineering simulators (`/lab/ai-simulators`): VRAM & KV-Cache OOM lab, 2D Vector + BM25 Hybrid RAG Space, Bilingual AR/EN BPE & Causal Attention Lens, and FastAPI Async vs Blocking Sync timeline.
  - Client-Side Browser Python Lab (`/lab/python-sandbox`): 5 AI backend challenges with visible + hidden tests and optional Pyodide 3.12 Web Worker (`4000ms` infinite-loop kill switch).
  - Production Incident Triage Mode (`/lab/incident-triage`): `02:14 UTC — RAG API 503` live debugging scenario.
  - **FSRS-4.5 Spaced Repetition**, **Skill Knowledge Graph**, and **Zero-Hint Diagnostic Placement Check**.
- **Hybrid Cloud Sync, Auth & Automated GitHub Repo Verifier (`server.ts`):**
  - Express 5 + Cloud SQL PostgreSQL + Drizzle ORM (`6` tables) + Firebase Google Sign-In (`Local-First` Guest Mode + non-destructive merge + `DELETE /api/v1/account` Right-to-Erasure).
  - Automated SSRF-safe public GitHub Repo Rubric Verifier (`POST /api/v1/projects/verify-github`) with zero code execution.
- **Automated Verification (`npm` + Playwright + Axe):** **80 unit tests** (`node:test`), `@axe-core/playwright` WCAG 2.2 AA scans, responsive reflow checks, content schema validation, and full-stack Playwright E2E suite.
- **Next Approved Milestones (`docs/41-roadmap-and-acceptance-gates.md`):** **M2** (`404 Found AI` UI & BYOK Providers) → **M3** (Context-Aware Tutor, Local Retriever & Golden Eval) → **M4** (Core Semesters 2–3) → **M5** (Advanced NLP & Arabic Language Intelligence) → **M6** (Semester 4 & Capstone) → **M7** (Pilot & Production Hardening).

## Development & Verification Commands (`npm` Only)
```bash
npm ci
npm run lint
npm test
npm run content:validate
npm run build
npm run test:e2e
```

## Start building with Gemini
**استخدم حزمة Gemini Build الجاهزة الموجودة في المستودع:**
- [ابدأ من هنا — Gemini Build Kit](builder-kit/README.md)
- [البرومبت الرئيسي الكامل](builder-kit/prompts/00-master-prompt.md)
- [برومبت UX وتحليل المنتج](builder-kit/prompts/01-product-and-ux.md)
- [برومبت Design System](builder-kit/prompts/02-design-system.md)
- [برومبت Home المستوحاة من الصورة المرجعية](builder-kit/prompts/03-home-prompt-first.md)
- [بقية برومبتات الشاشات والاختبار](builder-kit/prompts/)

**مهم:** أرفق لقطة الشاشة المرجعية بنفسك في Gemini Build، وأرفق ملفات SVG الموجودة أدناه. استخدم اللقطة لتكوين Home فقط، ولا تنسخ اسم Gemini أو شعاره أو هويته.

## Visual mockups — attach these to Gemini
![Home prompt-first](assets/mockups/home-prompt-first.svg)
![Dashboard](assets/mockups/dashboard.svg)
![Lesson and lab](assets/mockups/lesson-lab.svg)
![Curriculum map](assets/mockups/course-map.svg)
![Quiz and review](assets/mockups/quiz-review.svg)
![Project workspace](assets/mockups/project-workspace.svg)
![Design system board](assets/mockups/design-system-board.svg)

## Concept diagrams
![Learning journey](assets/concepts/learning-path.svg)
![RAG playground](assets/concepts/rag-playground.svg)
![Agent tool loop](assets/concepts/agent-tool-loop.svg)

## Vision
افهم → جرّب → اكتب كودًا → اختبر → اشرح → ابنِ مشروعًا → احصل على feedback.

## Docs
- [Product Vision](docs/01-product-vision.md)
- [Learning Experience](docs/02-learning-experience.md)
- [Curriculum Map](docs/03-curriculum-map.md)
- [Architecture](docs/04-architecture.md)
- [Roadmap](docs/05-roadmap.md)
- [Original stage prompts](docs/06-stage-prompts.md)
- [Visual direction](docs/07-visual-direction.md)
- [MVP backlog](docs/08-mvp-backlog.md)
- [Reference screenshot analysis](docs/09-reference-analysis.md)
- [Design system research & palette](docs/10-design-system-research.md)
- [Screen-by-screen specification](docs/11-visual-screen-spec.md)
- [Gemini Build master prompt](docs/12-gemini-build-master-prompt.md)
- [Expanded stage prompts](docs/13-stage-prompts-expanded.md)
- [UI prompt library](docs/14-ui-prompt-library.md)
- [Image asset briefs](docs/15-image-asset-briefs.md)
- [Implementation handoff](docs/16-implementation-brief.md)
- [Current State Review](docs/17-current-state-review.md)
- [Roadmap After Prototype](docs/18-roadmap-after-prototype.md)
- [AIB-100 Content Blueprint](docs/19-aib100-content-blueprint.md)
- [AIB-100 Quality Checklist](docs/20-aib100-quality-checklist.md)
- [AIB-100 Source Traceability](docs/21-aib100-source-traceability.md)
- [AIB-100 Curriculum Source Map](content/curriculum/aib-100-source-map.md)
- [Educational Quality Audit](docs/23-educational-quality-audit.md)
- [Learning Engine Architecture](docs/24-learning-engine-architecture.md)
- [Content Schema v2](docs/25-content-schema.md)
- [Improved Curriculum Proposal](docs/26-improved-curriculum-proposal.md)
- [Learning Assessment Design](docs/27-learning-assessment-design.md)
- [Stage 3 Delivery Report](docs/28-stage-3-delivery-report.md)
- [Stage 4 Full Product Audit](docs/29-stage4-product-audit.md)
- [Stage 4 Mastery & Assessment Validation](docs/30-mastery-validation.md)
- [Stage 4 Accessibility & Responsive Audit](docs/31-accessibility-audit.md)
- [Content Authoring Guide (Schema v2)](docs/32-content-authoring-guide.md)
- [Student Pilot Protocol & Observation Guide](docs/33-student-pilot-protocol.md)
- [Local Data, Privacy & Storage Audit](docs/34-local-data-and-privacy-audit.md)
- [Stage 4 Delivery Report (Historical Pre-Backend Baseline)](docs/35-stage4-delivery-report.md)

## 404 Found Authoritative Architecture & Master Roadmap (`docs/36` – `docs/42`)
- [Current Platform Audit & Reconciliation](docs/36-current-platform-audit.md)
- [404 Found Product Architecture & ADRs](docs/37-404-found-product-architecture.md)
- [404 Found AI — BYOK Provider Architecture & Security Model](docs/38-byok-ai-provider-security.md)
- [Full 16-Course Curriculum Completion Map](docs/39-curriculum-completion-map.md)
- [Advanced NLP & Arabic Language Intelligence Specialization](docs/40-advanced-nlp-specialization.md)
- [Execution Roadmap & Acceptance Gates (M0 – M7)](docs/41-roadmap-and-acceptance-gates.md)
- [404 Found AI Evaluation Plan & Golden Test Harness](docs/42-404-found-ai-evaluation-plan.md)

## Historical M1 Planning Docs (`docs/M1/` — Partially Superseded by `docs/36`–`docs/42`)
- [M1 Master Plan Overview](docs/M1/00-M1-MASTER-PLAN.md)
- [M1.1 — First-Visit OS Onboarding (Linux vs. Windows/WSL2) & Adaptive Content](docs/M1/01-M1-OS-ONBOARDING-AND-ADAPTIVE-CONTENT.md)
- [M1.2 — Precision Engineering Studio UI/UX & Design System Revolution](docs/M1/02-M1-UI-UX-DESIGN-SYSTEM-REVOLUTION.md)
- [M1.3 — Dual-Shell Engine, Pyodide Python Lab, Deep Simulators & FSRS](docs/M1/03-M1-LEARNING-ENGINE-AND-SIMULATORS.md)
- [M1.4 — Hybrid Backend & AI Tutor Draft (Superseded by ADR-001 & ADR-002)](docs/M1/04-M1-PLATFORM-ARCHITECTURE-BACKEND-AND-AI-TUTOR.md)
- [M1.5 — Execution Roadmap, Sprints, Risk Register & Starter Prompts](docs/M1/05-M1-EXECUTION-ROADMAP-SPRINTS-AND-PROMPTS.md)

## MVP
Course map, schema-based lesson blocks, checkpoints, hints, quizzes, local progress, spaced review, dashboard, responsive RTL/LTR, complete AIB-100 content track and safe simulated terminal.

## Safety
Do not run student code in the main API/worker. Real code execution later requires isolated sandboxing, resource limits, blocked network/secrets, cleanup and security review.

## Stage gates
Each stage has defined output, validation and acceptance criteria. Don't advance until reviewed.
