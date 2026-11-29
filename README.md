# AI Backend Engineering — Interactive Learning Platform

منصة تعليمية عربية/إنجليزية تحول منهج AI Backend Engineering — Python on Linux إلى رحلة تفاعلية ومبنية على المشاريع، بدل تجربة PDF وفيديوهات فقط.

**الحالة:** Prototype 0.3 / Stage 3 (Learning Engine MVP & Enhanced 6-Lesson AIB-100 Track)  
المنصة تطبّق محرك تعلم مبني على المخططات (`Schema v2`) ومقرر **AIB-100** موسعاً (٦ دروس تفاعلية، ٦ محاكيات مفاهيم تفاعلية، ٤ تمارين طرفية آمنة، ١٧ سؤال تحقق مع تلميحات من ٣ مستويات ومطابقة، ومشروع بـ ٤ محطات أدلة)، مع لوحة **استوديو التأليف والمعاينة (`/author`)**، وخريطة المنهج الكاملة (١٦ مقرراً) ومعاينة `AIB-302` / `AIB-303`.

## Current Verified Inventory (Stage 3)
- **Catalog:** 16 courses across 4 semesters (`src/data/curriculum.ts`)
- **Published Lessons:** 7 schema v2 interactive lessons (`6` sequential `AIB-100` approved lessons covering Linux, `.env`, permissions/logs, Python/`uv`, CPU/GPU/CUDA/PyTorch, and Docker/Ollama/pgvector/Redis debugging + `1` draft `AIB-302` lesson)
- **Question Bank:** 18 bilingual questions (`17` for `AIB-100` across `single_choice`, `multiple_select`, `ordering`, `matching`, and `self_rubric` + `1` `AIB-302` `self_rubric`), all with 3-tier hints on approved items and primary documentation `https://` references
- **Learning Engine:** Data-driven `LessonBlockRenderer` supporting 18 block types (`code_trace`, `interactive_viz`, `flashcards`, `matching`, `instructor_note`, collapsible `enrichment`, etc.), 5-tier mastery model (`masteryEngine.ts`), configurable spaced-review scheduler (`reviewEngine.ts`), and `/author` live JSON draft previewer
- **Interactive Labs:** Safe Linux terminal sandbox (`4` sequential `AIB-100` exercises with virtual permissions, `export`/`env`, pipes, and `ps`), 6 in-lesson interactive sandboxes, Toy RAG Playground, and Agent Tool Loop visualizer
- **Projects:** 2 workspaces (`AIB-100` 4-milestone service scaffold with evidence verification + `AIB-302` draft)
- **Known Limitations:** Persistence uses browser `localStorage` (`schemaVersion: 3`) only; no backend, user authentication, AI tutor, or arbitrary OS/Python execution yet.

## Development & Verification Commands
```bash
npm ci
npm run lint
npm test
npm run content:validate
npm run build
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

## MVP
Course map, schema-based lesson blocks, checkpoints, hints, quizzes, local progress, spaced review, dashboard, responsive RTL/LTR, complete AIB-100 content track and safe simulated terminal.

## Safety
Do not run student code in the main API/worker. Real code execution later requires isolated sandboxing, resource limits, blocked network/secrets, cleanup and security review.

## Stage gates
Each stage has defined output, validation and acceptance criteria. Don't advance until reviewed.
