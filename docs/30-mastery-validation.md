# Stage 4C — Mastery, Grading & State Integrity Validation

## 1. 5-Tier Lesson Mastery Model (`src/engine/masteryEngine.ts`)

Every lesson in `LESSONS` is evaluated deterministically from `LearnerState` via `getLessonMasterySummary(lesson, learner, QUIZ_QUESTIONS)`:

| Level | Exact Evidence Required |
|---|---|
| `not_started` | Lesson never opened, no block index recorded, and 0 blocks completed. |
| `opened` | Lesson opened (`openedLessons[slug]`), block visited, or 1 block completed. |
| `studied` | At least 2 required blocks or half of required conceptual blocks completed. |
| `practiced` | At least 1 active practice block (`prediction`, `code_trace`, `interactive_viz`, `terminal_sim`, `quiz`, `matching`, `flashcards`), linked terminal exercise, or passed objective question completed. |
| `completed` | All required (`tier !== 'enrichment'`) blocks completed. Optional `enrichment` blocks never block completion. |
| `mastered` | **All** required blocks completed + **all** linked terminal exercises passed + **100% of objective checkpoints** (`single_choice`, `multiple_select`, `ordering`, `matching`) passed **independently with `hintCount === 0`** and **0 regressed concepts**. |

### Key Stage 4C Invariants Enforced
1. **Independent vs. Hint-Assisted Recall**:
   - `independentQuestionsPassed`: latest non-demo attempt has `correctness === 'correct'` and `hintCount === 0`.
   - `hintAssistedQuestionsPassed`: latest non-demo attempt has `correctness === 'correct'` and `hintCount > 0`. Passing with hints counts toward `practiced`/`completed` and updates spaced review (`hintAssistedIntervalDays`), **never** `mastered`.
2. **Regression Detection**:
   - `regressedQuestionIds`: populated when a checkpoint's latest attempt is `incorrect` or `partial` despite an earlier `correct` attempt recorded in `learner.attemptHistory`. Regressed concepts demote `mastered` back to `completed` until re-passed cleanly with `hintCount === 0`.
3. **Course-Level Mastery (`src/engine/prerequisites.ts`)**:
   - `evaluateCourseEvidenceStatus` requires unassisted objective recall (`hintCount === 0`) alongside completed labs/lessons to award course `mastered` status. Hint-assisted passes still qualify for `practiced` so prerequisite chains unlock without trapping learners.
4. **Honest Self-Rubric Separation (`LessonBlockRenderer.tsx`)**:
   - `short_answer` questions return `assessmentMode: 'self_rubric'` and **never** count toward `objectiveQuestionsPassed` or `mastered`.
   - Checking `0` rubric items (`incorrect`) does not mark the `short_answer` lesson block complete; at least 1 rubric item must be verified (`partial` or `correct`).
5. **Forward-Only Block Auto-Completion (`LessonPlayerPage.tsx`)**:
   - `goToStep(idx)` marks a non-interactive block complete **only when advancing forward** (`idx > stepIndex`). Clicking `Previous` or jumping backward never inflates progress.

---

## 2. Project Readiness & Evidence Integrity (`src/engine/projectEvidence.ts`, `ProjectsPage.tsx`)

- **Strict URL Verification (`isValidArtifactUrl`)**: Parses with `new URL(trimmed)`, requiring `http:` or `https:` protocol and a valid dotted hostname (rejects `https://`, `https://localhost`, `javascript:`, `ftp://`).
- **Draft vs. Verified Submission**:
  - `handleSave` sets `submittedAt: Date.now()` **only** when `readiness.isEvidenceReady === true` (all linked lessons, terminal exercises, milestone deliverables, valid artifact URL, and `>= 15`-char reflection note satisfied).
  - Incomplete saves persist user notes/URL/checkboxes locally with `submittedAt: undefined` so `status` remains `'in_progress'`.
  - Any subsequent edit to deliverables, `artifactUrl`, or `reflectionNote` clears `submittedAt: undefined` until re-verified and saved.

---

## 3. Automated Verification Coverage
- **Unit Tests (`npm test`)**:
  - `src/engine/masteryEngine.test.ts`: Tests full 6-level progression, hint-assisted ceiling (`completed`), and regression demotion (`regressedQuestionIds`).
  - `src/engine/projectEvidence.test.ts`: Tests empty/partial/unsubmitted-complete drafts vs submitted `evidence_ready`, plus strict `isValidArtifactUrl` edge cases.
  - `src/engine/quizGrader.test.ts`: Tests `single_choice`, `multiple_select`, `ordering`, `matching`, and `short_answer` `self_rubric`.
  - `src/state/learnerStore.test.ts`: Tests isolated `createDefaultLearnerState()`, corrupted JSON fallback, and v1/v2→v3 migrations.
- **Browser E2E (`tests/e2e/student-journey.spec.ts`)**: Verifies backward-step non-completion, hint-assisted mastery breakdown display, project draft `submittedAt` integrity, reload persistence, and synchronous attempt logging.
