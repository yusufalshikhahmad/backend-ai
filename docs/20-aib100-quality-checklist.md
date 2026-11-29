# AIB-100 Quality & Verification Checklist (Stage 2)

**Course:** `AIB-100` — Linux Environment for AI Engineering  
**Last Reviewed:** 2026-11-27

---

## 1. Content & Pedagogical Integrity

- [x] **4 Sequential Lessons:** Motivation → measurable outcomes → Arabic/English explanation → diagram → worked example → prediction → terminal exercise → misconceptions → checkpoint → reflection → project link → source notice (`src/data/aib100Lessons.ts`).
- [x] **Evidence-Gated Block Progression:** Interactive blocks (`prediction`, `terminal_sim`, `quiz`, `reflection`) only mark completed upon verified interaction (`src/pages/LessonPlayerPage.tsx`).
- [x] **12-Question AIB-100 Bank:** Covers `single_choice`, `multiple_select`, `ordering`, and `short_answer` with 2 progressive hints, misconception notes, skill tags, difficulty, and reference metadata (`src/data/aib100Questions.ts`).
- [x] **Transparent Self-Assessment:** `short_answer` questions explicitly set `assessmentMode: 'self_rubric'` and state in Arabic & English UI that rubric checklists are self-scored rather than AI-graded (`src/components/QuizCheckpoint.tsx`).
- [x] **Project Evidence Enforcement:** `proj-aib100-env-audit` never marks `evidence_ready` merely on page open; requires completed linked lessons, lab exercises, deliverables, valid artifact URL, and reflection note (`src/engine/projectEvidence.ts`, `src/pages/ProjectsPage.tsx`).

## 2. Safety & Sandboxing

- [x] **Strict Allowlist:** `src/engine/terminalFs.ts` runs entirely on an in-memory virtual filesystem and virtual `env` map; arbitrary commands (e.g. `rm -rf /`) return safe allowlist errors.
- [x] **No Secrets or Real Execution:** Zero host shell spawning, zero backend APIs, zero external secret storage.
- [x] **Least-Privilege Pedagogy:** Exercises teach `chmod 600` for `.env` and `chmod +x` (`755`) for startup scripts while explicitly warning against `chmod 777`.

## 3. Technical, RTL/LTR & Accessibility Checks

- [x] **RTL/LTR Code & Path Isolation:** Paths, commands, and terminal inputs use `.ltr-isolate` (`dir="ltr"`, `unicode-bidi: isolate`) inside Arabic RTL layouts.
- [x] **State Schema Migration & Resilience:** `learnerStore.ts` safely migrates missing/legacy fields including `completedExercises` and recovers gracefully from corrupted JSON.
- [x] **Automated Validation CLI:** `npm run content:validate` executes `src/engine/contentValidator.ts` across all courses, modules, lessons, blocks, exercises, questions, and projects.
- [ ] **Official PDF Page/Section Sign-Off:** Blocked — original curriculum PDF is not present in the repository; all `verifiedSource` flags remain `false`.
- [ ] **Instructor / Beginner Pilot Review:** Pending human instructor walkthrough and live student usability pilot (scheduled in Stage 4).
