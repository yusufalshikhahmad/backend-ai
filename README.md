# AI Engineering Academy by 404 Found

منصة تعليمية عربية/إنجليزية (RTL / LTR) تحول منهج **AI Backend Engineering — Python on Linux** (و **Windows PowerShell 7 + WSL2**) إلى استوديو هندسي تفاعلي ومبني على المشاريع، مقترن بالمساعد الهندسي **404 Found AI** (بمعمارية BYOK لحماية مفاتيح الطلاب).

**الحالة الحالية:** **Release Ready (M0 – M7 Complete)**  
- **البنية المعتمدة (`ADR-001` – `ADR-006`):** واجهة React 19 + TypeScript + Vite 6 (code-split) + Tailwind v4، مع خادم **Express 5 + Drizzle ORM + Cloud SQL PostgreSQL** ومصادقة **Firebase Google Sign-In** الاختيارية، وحزمة رؤوس أمان HTTP (CSP, COOP, `nosniff`, `no-store` على `/api/*`).
- **مدير الحزم الوحيد المعتمد:** **`npm`** (`package-lock.json` فقط؛ متطابق بالكامل مع GitHub Actions CI على Node 22).
- **المرجع المعماري الملزم:** **`docs/36` حتى `docs/43`** (المستندات الأقدم مثل `docs/35` ومسودة `docs/M1/04` محفوظة كسجل تاريخي فقط).

## Current Verified Inventory (Observed)
- **Full 16/16 Official Curriculum + Advanced NLP Specialization (`npm run content:validate`):** **22 published courses** (`16/16` core courses across Semesters 1–4 `AIB-100`..`AIB-490` + `6/6` Advanced NLP & Arabic Language Intelligence specialization modules `NLP-A`..`NLP-F`, `0` catalog-only), **41 interactive lessons**, **296 blocks**, **88 bilingual checkpoints**, **4 dual-shell terminal exercises**, **5 Pyodide Python sandbox challenges**, and **17 verified project workspaces**.
- **404 Found AI (Client-Side BYOK Assistant):** Direct browser-to-provider streaming for Gemini (`@google/genai`), OpenAI-compatible runtimes (OpenAI, OpenRouter, Groq, Together, Ollama/vLLM/LM Studio, Custom HTTPS/localhost), and Anthropic; optional Web Crypto AES-GCM PBKDF2 local vault; isolated IndexedDB chat store; local Arabic/English BM25 curriculum retriever; automatic **Quiz Spoiler Lock**; `<curriculum_source>` prompt-injection framing; and zero backend key leak.
- **Advanced NLP & Arabic Language Intelligence (`/tracks/advanced-nlp`, `/lab/arabic-nlp-studio`):** Dedicated specialization track (`NLP-A`–`NLP-F`) with interactive Unicode NFKC & Presentation Forms inspector, clitic segmenter, 3-tokenizer Arabic fertility & KV-Cache cost comparator, BIO `-100` subword alignment debugger, and Hybrid RRF error-slice evaluator.
- **Searchable Official Appendices Reference Hub (`/reference`):** Bilingual technical glossary (24 terms), senior AI Backend interview Q&A bank (12 Q&As with red flags), 18 verified university courses / books / official docs, and daily Linux Bash ↔ Windows PowerShell 7 CLI cheatsheet.
- **First-Visit OS Onboarding, Dual-Shell Engine & Deep AI Simulators:** Welcome OS selection (`Linux Bash` vs `Windows PowerShell 7 + WSL2`), `⌘K` Command Palette & Translator, 4 Deep AI Simulators (`/lab/ai-simulators`), Browser Python Sandbox (`/lab/python-sandbox`), Production Incident Triage (`/lab/incident-triage`), **FSRS-4.5 Spaced Repetition**, **Skill Knowledge Graph**, and **Zero-Hint Diagnostic Placement Check**.
- **Hybrid Cloud Sync, Auth & SSRF-Safe GitHub Repo Verifier (`server.ts`):** Express 5 + Cloud SQL PostgreSQL + Drizzle ORM (`6` tables) + Firebase Google Sign-In (`Local-First` Guest Mode + non-destructive merge + `DELETE /api/v1/account` Right-to-Erasure + automated GitHub Rubric Verifier with zero code execution).

## Development & Verification Commands (`npm` Only)
```bash
npm ci
npm run audit:prod
npm run lint
npm test
npm run content:validate
npm run eval:ai:offline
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

## 404 Found Authoritative Architecture & Master Roadmap (`docs/36` – `docs/44`)
- [Current Platform Audit & Reconciliation](docs/36-current-platform-audit.md)
- [404 Found Product Architecture & ADRs](docs/37-404-found-product-architecture.md)
- [404 Found AI — BYOK Provider Architecture & Security Model](docs/38-byok-ai-provider-security.md)
- [Full 16-Course Curriculum Completion Map](docs/39-curriculum-completion-map.md)
- [Advanced NLP & Arabic Language Intelligence Specialization](docs/40-advanced-nlp-specialization.md)
- [Execution Roadmap & Acceptance Gates (M0 – M7)](docs/41-roadmap-and-acceptance-gates.md)
- [404 Found AI Evaluation Plan & Golden Test Harness](docs/42-404-found-ai-evaluation-plan.md)
- [Release Readiness Report (M0 – M7 GO Gate)](docs/43-release-readiness-report.md)
- [Production Launch Guide with GitHub Student Pack (AR)](docs/44-production-launch-guide-github-student.md)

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
