# AI Backend Engineering — Interactive Learning Platform

منصة تعليمية عربية/إنجليزية تحول منهج AI Backend Engineering — Python on Linux إلى رحلة تفاعلية ومبنية على المشاريع، بدل تجربة PDF وفيديوهات فقط.

**الحالة:** Prototype 0.6 / M2 (M1.3: Deep AI Systems Simulators, Browser Python Sandbox, Production Incident Triage, FSRS-4.5 & Skill Knowledge Graph)  
تجمع المنصة الآن بين تجربة **تخصيص نظام التشغيل عند الزيارة الأولى (`Linux Bash & POSIX` مقابل `Windows PowerShell 7 + WSL2 Bridge`)** وتصميم **Precision Engineering Studio** مع **محرك التعلم المتقدم M2 (M1.3)**: 4 محاكيات هندسة AI عميقة (`VRAM & KV-Cache`، فضاء المتجهات + `BM25`، عدسة التقطيع `BPE` والانتباه السببي، وخط `FastAPI Async`)، ومختبر **Python 3.12 داخل المتصفح** (مع تحقق فوري + دعم Web Worker لـ Pyodide وقاطع مهلة `4000ms`)، و**محاكاة أعطال الإنتاج الحية (`02:14 UTC — RAG 503`)**، ومجدول **FSRS-4.5** الشفاف (`S / D / R%`)، و**خريطة المهارات الهندسية**، و**اختبار تحديد المستوى السريع** لفتح `AIB-101`.

## Current Verified Inventory (M1.1 + M1.2 + M2/M1.3)
- **First-Visit OS Onboarding & Dual-Shell Engine (M1.1 + Terminal v2):** Welcome OS selection canvas (`Linux` vs `Windows PowerShell 7 + WSL2 Bridge`), `LearnerState` schema v4 migration, `osContentResolver.ts`, `commandTranslator.ts` (16+ command pairs), and Dual-Shell Virtual Terminal v2 with **`Tab` Autocomplete** and inline **Cross-OS Equivalent** strip.
- **Precision Engineering Studio UI (M1.2):** 60-30-10 Graphite Dark / Alabaster Light palette, `IBM Plex Sans Arabic` + `Plus Jakarta Sans` + `JetBrains Mono`, Zero-Pill metadata hierarchy, global **`⌘K / Ctrl+K` Command Palette & Live Translator**, Two-Zone Interactive Workbench, and Interactive SVG Curriculum Dependency Graph.
- **Deep AI Simulators, Python Sandbox & Incident Triage (M2 / M1.3):**
  - 4 interactive engineering simulators (`src/engine/aiSimulatorsMath.ts` + `/lab/ai-simulators`): VRAM & KV-Cache OOM lab, 2D Vector + BM25 Hybrid RAG Space, Bilingual AR/EN BPE & Causal Attention Lens, and FastAPI Async vs Blocking Sync timeline.
  - Tier-1 Client-Side Browser Python Lab (`/lab/python-sandbox` + `src/engine/pythonSandbox.ts`): 3 AI backend challenges (`AIB-101` Log Triage, `AIB-102` `pathlib` Path Guard, `AIB-110` Cosine Similarity) with visible + hidden tests, OS `pathlib` notes, progressive hints, and optional Pyodide 3.12 Web Worker with `4000ms` infinite-loop kill switch.
  - Production Incident Triage Mode (`/lab/incident-triage` + `src/engine/incidentEngine.ts`): live `02:14 UTC — RAG API 503` investigation with live file inspector, Dual-Shell terminal, root-cause check, `.env` hardening (`600` / ACL), and postmortem logger.
  - **FSRS-4.5 Spaced Repetition (`src/engine/fsrsEngine.ts`), Skill Knowledge Graph (`src/engine/skillGraphEngine.ts`), & Zero-Hint Diagnostic Placement Check (`src/engine/diagnosticEngine.ts`)**: unlocks `AIB-101` (`Tested Out`) at `>= 5/6`.
- **Accessibility, Privacy & Automated QA:** 69 unit tests (`node:test`), `@axe-core/playwright` WCAG 2.2 AA scans across all routes and M2 studios in AR RTL Dark & EN LTR Light, zero-overflow mobile checks, and Playwright E2E test suites (`npm run test:e2e`).
- **Next Planned Milestones (`docs/M1/`):** Full multi-course curriculum authoring (`M1.4`), FastAPI/PostgreSQL Backend + Auth + Cloud Sync (`M1.5`), and Grounded Socratic AI Tutor (`M1.6`).

## Development & Verification Commands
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
- [Stage 4 Delivery Report](docs/35-stage4-delivery-report.md)

## Next-Generation Plan — M1 (`docs/M1/`)
- [M1 Master Plan Overview](docs/M1/00-M1-MASTER-PLAN.md)
- [M1.1 — First-Visit OS Onboarding (Linux vs. Windows/WSL2) & Adaptive Content](docs/M1/01-M1-OS-ONBOARDING-AND-ADAPTIVE-CONTENT.md)
- [M1.2 — Precision Engineering Studio UI/UX & Design System Revolution](docs/M1/02-M1-UI-UX-DESIGN-SYSTEM-REVOLUTION.md)
- [M1.3 — Dual-Shell Engine, Pyodide Python Lab, Deep Simulators & FSRS](docs/M1/03-M1-LEARNING-ENGINE-AND-SIMULATORS.md)
- [M1.4 — Hybrid Backend, Cloud Sync, Grounded Socratic AI Tutor & Security](docs/M1/04-M1-PLATFORM-ARCHITECTURE-BACKEND-AND-AI-TUTOR.md)
- [M1.5 — Execution Roadmap, Sprints, Risk Register & Starter Prompts](docs/M1/05-M1-EXECUTION-ROADMAP-SPRINTS-AND-PROMPTS.md)

## MVP
Course map, schema-based lesson blocks, checkpoints, hints, quizzes, local progress, spaced review, dashboard, responsive RTL/LTR, complete AIB-100 content track and safe simulated terminal.

## Safety
Do not run student code in the main API/worker. Real code execution later requires isolated sandboxing, resource limits, blocked network/secrets, cleanup and security review.

## Stage gates
Each stage has defined output, validation and acceptance criteria. Don't advance until reviewed.
