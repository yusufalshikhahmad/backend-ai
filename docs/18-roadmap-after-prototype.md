# Roadmap After Prototype 0.1

This plan replaces the original linear Stage 0–10 roadmap with milestones based on the code now present. Work is staged so each increment is demoable, testable and useful to students.

## Stage 0 — Prototype inventory & reproducibility (DONE)
**Goal:** establish the exact state and make everyone able to run the same code.
- Update README and status labels.
- Node version, lockfile (`package-lock.json`), clean-install instructions (`npm ci`).
- Typecheck, production build and record results.
- Establish issues, test plan, demo data/reset steps.
- CI: install → lint/typecheck → test → content:validate → build.
**Deliverable:** reproducible Prototype 0.1 / 0.2.
**Gate:** clean clone builds (`npm ci`); no unreported errors; current feature/limitation list verified.

## Stage 1 — UX and correctness stabilization (DONE)
**Goal:** make the existing journeys reliable before adding features.
- Central route table; unknown slug and route 404s; browser back/forward.
- Generic prerequisite graph evaluator and course state definitions.
- Review queue: actual due items only, sample/demo mode separate, active item updates.
- Checkpoint reset, repeated-submit, hint-count, feedback focus and keyboard fixes.
- Terminal simulator command/goal/reset test coverage and truthful help.
- localStorage schema version/migration/corruption handling (`schemaVersion: 2`).
- Error boundary and empty/loading states.
**Deliverable:** stable core flows.
**Gate:** automated unit tests for grading, progress, course state, review scheduler, terminal path resolution; route and mobile smoke test passes.

## Stage 2 — Content foundation & AIB-100 complete (IMPLEMENTED — PENDING OFFICIAL PDF SIGN-OFF)
**Goal:** prove the learning methodology with one high-quality course, not 16 thin courses.
- Crosswalk each AIB-100 objective to internal docs & placeholder PDF mapping (`content/curriculum/aib-100-source-map.md`, `verifiedSource: false` pending owner PDF).
- Technical correctness, bilingual Arabic/English copy, examples, and allowlisted command safety.
- 4 sequential lessons (`src/data/aib100Lessons.ts`): motivation → measurable outcomes → concept → SVG visual → worked example → prediction → terminal exercise → hints → misconceptions → checkpoint → reflection → project link.
- Linux lab (`src/data/terminalExercises.ts`, `src/engine/terminalFs.ts`): 4 sequential exercises, virtual permissions (`chmod`), `export`/`env`, pipes/filters, `ps`, goal evaluation, and reset.
- Quiz bank (`src/data/aib100Questions.ts`): 12 questions with misconceptions, objective grading, self-rubric disclosure, explanations, and retry rules.
- Project brief (`proj-aib100-env-audit`), 4 milestones, acceptance criteria, rubric, and evidence readiness engine (`src/engine/projectEvidence.ts`).
- Content schema and validation CLI (`src/engine/contentValidator.ts`, `npm run content:validate`).
**Deliverable:** complete interactive AIB-100 module ready for PDF cross-check and Stage 4 pilot.
**Gate:** automated content validation green; build/test/E2E green; PDF page/section cross-check awaits official PDF file upload.

## Stage 3 — Learning engine MVP (DONE — Prototype 0.3)
**Goal:** turn lesson data into a reusable platform rather than page-specific experiences.
- Versioned lesson-block schema (`schemaVersion: 2`) and data-driven renderer (`LessonBlockRenderer` supporting 18 block types including `code_trace`, `interactive_viz`, `flashcards`, `matching`, `instructor_note`, collapsible `enrichment`).
- Generic quiz engine (`single_choice`, `multiple_select`, `ordering`, `matching`; `short_answer` self-review clearly labelled `self_rubric`).
- 3-tier progressive hints (`hintEngine.ts`), attempt history & 5-tier mastery engine (`masteryEngine.ts`).
- `localStorage` state migration (`schemaVersion: 3`) with `openedLessons`, `attemptHistory`, and configurable `reviewConfig`.
- Configurable spaced-review scheduler (`reviewEngine.ts` + `/review` settings panel) and explicit demo mode.
- Expanded `AIB-100` to 6 approved lessons with verified primary `https://` docs references, plus `/author` Content Audit & Live JSON Draft Preview Studio.
**Deliverable:** reusable course engine, 6-lesson AIB-100 track, and authoring workflow.
**Gate:** add a new lesson/quiz through data only (`validateSingleLessonDraft`); all block types, grading, mastery tiers, and migrations unit-tested and browser-verified.

## Stage 4 — Pilot UX, accessibility & reliability (IMPLEMENTED & VERIFIED — PILOT READY TO RUN)
**Goal:** validate that students actually learn with the interactions and eliminate usability, grading, accessibility, and mobile reliability gaps before backend investment.
- Full product & learning friction audit (`docs/29-stage4-product-audit.md`).
- 5–10 learner usability pilot protocol, task script, pre/post checks & observation sheet (`docs/33-student-pilot-protocol.md` — ready to execute, zero fabricated data).
- Mastery, grading, project evidence, and state integrity hardening (`docs/30-mastery-validation.md`): 0-hint `mastered` requirement, regression tracking, forward-only non-interactive completion, strict URL validation, and `submittedAt` integrity.
- WCAG 2.2 AA accessibility & 5-viewport + 200% zoom reflow fixes verified by Playwright + `@axe-core/playwright` (`docs/31-accessibility-audit.md`, `npm run test:e2e`).
- Author Studio schema hardening, line/column parse errors, local preview isolation (`docs/32-content-authoring-guide.md`), and full local data deletion/privacy disclosure (`docs/34-local-data-and-privacy-audit.md`).
**Deliverable:** Prototype 0.4 release candidate + automated E2E/Axe CI gate (`docs/35-stage4-delivery-report.md`).
**Gate:** Automated Stage 4 engineering/accessibility/CI gate PASSED; execute 5–10 real learner pilot sessions (`docs/33`) and sync GitHub `main` before starting Stage 5.

## Stage 5 — Backend & accounts (after prototype/pilot)
**Goal:** make progress available across devices and support cohort/instructor workflows.
- Architecture decision record for API, auth provider, deployment, cost and privacy.
- FastAPI service, Pydantic contracts, PostgreSQL, Alembic migrations.
- Auth/session with reviewed provider; secure cookies, CSRF, rate limits.
- User/course/enrollment/progress/attempt/review/project schema.
- Authorization tests; student can only access own records.
- API contract, generated client, integration tests.
- Content versioning and import pipeline.
- Storage only when project artifact upload is needed; signed URLs.
**Deliverable:** authenticated pilot with cross-device progress.
**Gate:** migration/backup restore, authorization tests, API contract tests, privacy and deletion flow.

## Stage 6 — AI Tutor (bounded and evaluated)
**Goal:** provide tutoring that teaches rather than gives away answers.
- Tutor modes: explain, hint, Socratic, debug reasoning, quiz me, summarize.
- Retrieval only from approved course content and cited references.
- Source citation in responses; fallback “not covered in material” when evidence absent.
- Prompt-injection/content boundary, rate limits, privacy, token/cost controls.
- Golden evaluation set: factual accuracy, groundedness, pedagogical helpfulness, answer leakage, Arabic quality.
- Teacher/learner feedback and monitoring.
**Deliverable:** limited beta tutor for AIB-100 content.
**Gate:** evaluation thresholds agreed and passed; hallucination and unsafe behavior reviewed; budget/latency tracked.

## Stage 7 — Real coding labs (separate security project)
**Goal:** support actual Python execution without risking application or learner data.
- Threat model and sandbox decision.
- Disposable isolated runner (separate service, non-root, quotas, timeouts, memory/PID limits, no network by default, isolated FS, no secrets).
- Compiler/runtime image pinning, input/output limits, cleanup, rate limit.
- Abuse, escape, resource-exhaustion and multi-tenant isolation tests.
- Secure admin and audit.
**Deliverable:** private beta code runner.
**Gate:** independent security review; do not launch publicly before sign-off. Keep virtual terminal as safe fallback.

## Stage 8 — Curriculum expansion
**Goal:** expand one course at a time with the same quality bar.
Order recommended:
1. AIB-101 Python fundamentals
2. AIB-102 professional Python
3. AIB-110 math foundations (parallel/independent path where prerequisites allow)
4. AIB-111 statistics
5. AIB-120 data engineering
6. AIB-201 ML
7. AIB-202 PyTorch
8. AIB-203 Transformers
9. AIB-301 FastAPI
10. AIB-302 RAG
11. AIB-303 agents/MCP
12. AIB-304 serving
13. AIB-401 MLOps
14. AIB-402 security
15. AIB-490 capstone
Sequence and prerequisite relationships must be verified against the actual syllabus, not assumed from this suggested delivery order.
**Deliverable:** source-verified courses, projects, quizzes, labs and assessment.
**Gate per course:** content source map, expert review, pilot learner, accessibility and automated content validation.

## Stage 9 — Production launch
- CI/CD with staging and rollback.
- Secrets management; security headers; CSP; dependency scanning.
- Observability: redacted logs, metrics, errors and uptime.
- Backup/restore drills, data retention and deletion.
- Privacy notice, consent, user data export, incident response.
- Load test, cost budget, operational runbooks.
- Accessibility and security audit.
- Pilot support process.
**Deliverable:** production launch candidate.
**Gate:** release checklist fully signed off; rollback verified.

## Stage 10 — Cohorts, community and scale
Only after core learning quality and platform reliability:
- Cohort/classroom, instructor dashboard, assignment feedback.
- Peer review and project showcase with moderation/privacy.
- Study groups, collaborative labs and calendar.
- Adaptive recommendations based on validated mastery signals.
- More languages, content authors, analytics and monetization decisions.

## Stage gate template (every stage)
- Scope and owner
- Risks and decisions (ADRs)
- User-visible deliverable
- Tests run and evidence
- Source verification
- Accessibility/security checks
- Demo and screenshots
- Known limitations
- Explicit Go / No-Go

## Immediate next sprint (recommended, 1–2 weeks depending on hours)
1. Reproducible install + build + CI.
2. Fix routing fallback, course status and review behavior.
3. Tests for learner store, quiz logic, terminal simulator.
4. Content-source crosswalk and AIB-100 instructor review.
5. Pilot-ready AIB-100 completion flow.
