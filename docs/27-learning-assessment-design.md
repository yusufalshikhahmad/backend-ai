# 27 — Learning, Assessment, Mastery & Spaced-Review Design (Stage 3D & 3E)

> **Purpose**: Specify the 3-tier progressive hint engine, 5 question types (including accessible `matching`), honest `self_rubric` boundary, 5-level mastery engine, and configurable spaced-review scheduler.

---

## 1. 3-Tier Progressive Hint Engine (`src/engine/hintEngine.ts`)

Instead of jumping straight to answers or offering generic hints, every question scaffolds problem-solving across three distinct tiers:

1. **Tier 1 — Concept Pointer (`concept_nudge`)**: Reminds the learner which mental model or rule applies without narrowing options.
2. **Tier 2 — Narrow the Problem (`narrow_problem`)**: Focuses attention on the failing mechanism, flag, or boundary condition.
3. **Tier 3 — Method Without Spoiler (`method_without_spoiler`)**: Gives the diagnostic procedure or verification step without revealing the exact answer key.

On an incorrect or partial first submission, the UI displays the **misconception diagnostic note** first so the learner confronts *why* the trap happens before seeing the full solution on a second attempt or mastery reveal.

---

## 2. Assessment Types & Honest Grading Boundaries

- **Objective Machine-Graded (`assessmentMode: 'objective'`)**:
  - `single_choice`: Exact option match.
  - `multiple_select`: Distinguishes exact set (`correct`), subset overlap (`partial`), and wrong choices (`incorrect`).
  - `ordering`: Distinguishes exact sequence (`correct`), >= 2 aligned positions (`partial`), and wrong sequence (`incorrect`).
  - `matching`: Accessible button-based left-to-right pair mapping (works seamlessly with keyboard and RTL/LTR); distinguishes all pairs matched (`correct`), >= 50% matched (`partial`), and < 50% (`incorrect`).
- **Self-Assessment Rubric (`assessmentMode: 'self_rubric'`)**:
  - `short_answer`: Learner writes an engineering explanation and evaluates it honestly against explicit rubric items. The UI explicitly discloses that written prose is **self-checked, not AI-graded**.

---

## 3. 5-Stage Evidence-Based Mastery Model (`src/engine/masteryEngine.ts`)

Opening a lesson page never counts as completion or mastery. Lesson mastery is computed transparently from concrete evidence:

| Level | Label | Required Evidence |
|---|---|---|
| `not_started` | Not Started | Lesson has not been opened and zero blocks completed. |
| `opened` | Opened | Learner opened the lesson (`openedLessons[slug]`), `< 2` required blocks completed. |
| `studied` | Studied | Completed conceptual/reading/example blocks (`>= 2` blocks or `>= 50%` of non-interactive required blocks). |
| `practiced` | Practiced | Completed at least 1 active/interactive block (`prediction`, `code_trace`, `interactive_viz`, `terminal_sim`, `quiz`, `matching`, `flashcards`) or linked terminal exercise. |
| `completed` | Completed | 100% of required (`core` + `practice`) blocks completed (`enrichment` blocks are optional). |
| `mastered` | Mastered | `completed` **AND** all objective checkpoints tied to the lesson passed as `'correct'` **AND** all linked terminal exercises passed. |

---

## 4. Configurable Review Scheduler & Attempt History (`src/engine/reviewEngine.ts`)

- **Attempt History Log (`learner.attemptHistory`)**: Every submission appends an immutable history record (`timestamp`, `correctness`, `hintCount`, `intervalDays`, `assessmentMode`) while `learner.attempts[qid]` keeps the latest review schedule state.
- **Configurable Starter Heuristic (`ReviewSchedulerConfig`)**:
  - Default parameters (editable in `/review` and persisted in `localStorage` v3):
    - `incorrectIntervalDays = 0` (immediate due)
    - `hintAssistedIntervalDays = 1` (1 day when correct with hints)
    - `cleanBaseDays = 3` (first clean recall interval, doubling up to `maxIntervalDays = 14`)
    - `prioritizeFailed = true` (orders `incorrect` / `partial` concepts ahead of routine clean-recall renewals)
- **Transparency**: Clearly communicated in UI as a deterministic, configurable starter heuristic—not an empirical spaced-repetition memory model.
