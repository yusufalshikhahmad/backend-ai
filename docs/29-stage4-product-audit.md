# Stage 4 Product Audit — Prototype 0.3 Baseline & Findings

**Baseline Audited:** Prototype 0.3 (`yusufalshikhahmad/backend-ai`, Stage 3 Learning Engine MVP)  
**Scope:** Full inspection of routing, learning engine, mastery & grading logic, `localStorage` state management, accessibility, responsive layout, RTL/LTR bilingual isolation, and Author Studio.

---

## 1. Existing Behavior That Works Well
- **Schema-Driven Lesson Architecture (`schemaVersion: 2`)**: `LessonBlockRenderer` cleanly renders all 18 block types from structured data (`src/data/aib100Lessons.ts`, `src/data/ragAgentLessons.ts`) without custom per-lesson JSX.
- **Bilingual Arabic RTL / English LTR Isolation**: Global `dir="rtl"` / `dir="ltr"` switches work cleanly while shell commands, file paths, JSON, and code snippets remain isolated via `.ltr-isolate`.
- **Safe Deterministic Sandboxes**: `SimulatedTerminal` and `terminalFs.ts` enforce strict command allowlists, virtual permissions (`chmod`), environment variables (`export`/`env`), pipes (`|`, `grep`, `head`, `tail`, `wc`), and `ps` with zero OS or backend execution.
- **Content Integrity CLI**: `npm run content:validate` verifies all 16 courses, 7 lessons, 75 blocks, 18 questions, 4 exercises, and 2 projects with 0 broken references or missing translations.
- **Course Prerequisite Graph**: Generic cycle-safe DAG evaluation unlocks `AIB-101` only after genuine practice/mastery on `AIB-100`.

---

## 2. Incomplete Behavior, UX Friction & Learning Friction Found in Prototype 0.3

### A. Mastery & State Integrity Defects (Fixed in Stage 4C)
1. **Backward Lesson Navigation Inflated Completion**: In `LessonPlayerPage.tsx`, `goToStep(idx)` marked non-interactive `currentBlock` items complete on *any* click (including clicking **Previous** or jumping backward), allowing a learner who stepped backward from an unread text block to earn completion credit without reading forward.
2. **Hint-Assisted Correct Answers Earned Full `mastered` Tier**: `masteryEngine.ts` and `prerequisites.ts` promoted a lesson/course to `mastered` whenever `correctness === 'correct'`, even if the learner relied on 3-tier hints (`hintCount > 0`), blurring the distinction between assisted practice and independent recall.
3. **Regression Not Surfaced in Mastery Breakdown**: If a learner previously passed a checkpoint cleanly in `attemptHistory` and later failed it (`incorrect` / `partial`), `LessonPlayerPage` did not surface which concepts regressed.
4. **Incomplete Project Drafts Set `submittedAt`**: In `ProjectsPage.tsx`, clicking **Save Draft Locally** when deliverables/lessons/exercises were incomplete still wrote `submittedAt: Date.now()`, and unchecking a deliverable after submission did not invalidate `submittedAt`.
5. **Strict Artifact URL Validation Gap**: `isValidArtifactUrl` relied on prefix + length checks rather than `new URL(...)` hostname validation.
6. **Self-Rubric `short_answer` Block Completion Without Checking Any Rubric Item**: `LessonBlockRenderer.tsx` marked a `short_answer` block complete even when `onAnswered` returned `'incorrect'` (0 rubric items checked).
7. **Synchronous `recordAttempt` Return Closure**: `AcademyContext.tsx` returned a fallback object mutated inside React's async `setLearner` updater; refactored to compute synchronously against `learnerRef.current`.
8. **Shared Mutable Default State Reference**: `DEFAULT_LEARNER_STATE` could share nested references if spread shallowly; replaced with `createDefaultLearnerState()`.

### B. Accessibility & Contrast Defects (Fixed in Stage 4D)
1. **Missing `<main>` Landmark on Home (`/`)**: `HomePage.tsx` used a root `<div>` instead of `<main>`, leaving `/` without a main landmark.
2. **Missing Skip-to-Content Link**: Keyboard users had to tab through all navbar links and controls on every route change.
3. **Light Mode Contrast Failures**: `--color-text-muted` (`#64748B` on `#FFFFFF` / `#F8FAFC`) and `--color-cyan` (`#0284C7` in badges/labels) fell below WCAG AA 4.5:1 on tinted surfaces; tightened to `#475569` and `#0369A1` (`var(--color-accent-text)`).
4. **Tailwind `dark:` Variant Alignment**: Added `@custom-variant dark (&:where(.dark, .dark *));` in `src/index.css` so theme-class toggles work consistently alongside CSS custom properties.
5. **Radiogroup Arrow-Key Navigation & `Escape` Drawer Focus Return**: `QuizCheckpoint` and `PredictionBlock` radios lacked `ArrowUp`/`ArrowDown` handling, and `Navbar` mobile drawer lacked `Escape` close + focus return to the menu button.
6. **Heading Hierarchy Skips (`h1 -> h3`)**: `HomePage`, `DashboardPage`, and `ReviewPage` had `<h3>` cards without preceding `<h2>` headings; added clean section `<h2>` / `sr-only` landmarks.
7. **Touch Targets Below `44×44px`**: Ordering buttons, reset buttons, terminal chips, lab tabs, and preview block buttons were `28px–40px` tall; raised interactive controls to `min-h-[44px]`.
8. **Terminal Live Region**: Added `role="log" aria-live="polite"` to `SimulatedTerminal` command output.

### C. Author Studio & Local Data / Privacy Gaps (Fixed in Stage 4F & 4H)
1. **Author Preview Isolation & Error Pinpointing**: `AuthorPreviewPage.tsx` lacked a prominent notice stating draft previews live strictly in browser memory, didn't map JSON parse `position N` to line/column, didn't print `err.path` on schema issues, allowed broken drafts with schema errors to render partially, and lacked interactive `reflection` state and Previous/Next preview controls.
2. **Draft `validateSingleLessonDraft` Gaps**: Did not guard against root arrays (`[]`), empty `blocks[]`, invalid `courseCode`/`courseSlug`, malformed `references[]`, or invalid `nextLabSlug`, and emitted generic `code` without JSON paths.
3. **Incomplete Data Deletion Control**: `ProfilePage.tsx` had a progress reset (`ai_eng_academy_state_v1`) but no full wipe of preference keys (`ai_eng_lang`, `ai_eng_theme`, `ai_eng_reduced_motion`), and lacked a clear local-storage & zero-telemetry privacy disclosure.

---

## 3. Prioritized Stage 4 Action Plan
1. **Priority 1 (Stage 4C — Learning Integrity)**: Fix backward-step completion, enforce 0-hint `mastered`, detect regressed checkpoints, harden `submittedAt` and `isValidArtifactUrl`, fix `recordAttempt` + `createDefaultLearnerState`, and cover with unit tests.
2. **Priority 2 (Stage 4D & 4E — Accessibility & Responsive)**: Fix `<main>`, Skip Link, contrast tokens, heading order, keyboard handlers, 44px touch targets, and verify all 10 routes across 5 viewports (`360×800` to `1440×900`) and 200% zoom via Playwright + Axe.
3. **Priority 3 (Stage 4F & 4H — Authoring & Privacy)**: Harden `validateSingleLessonDraft`, improve `/author` diagnostics and isolation UX, add `Delete All Local Data & Preferences` + privacy disclosure on `/profile`, and wire E2E + Axe into GitHub Actions CI.
4. **Priority 4 (Stage 4G — Pilot Protocol)**: Prepare a ready-to-run moderated pilot protocol (`docs/33-student-pilot-protocol.md`) with zero fabricated participant data.
