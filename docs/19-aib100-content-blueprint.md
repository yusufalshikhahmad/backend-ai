# AIB-100 Content Blueprint (Stage 2)

**Course:** `AIB-100` — Linux Environment for AI Engineering (`بيئة Linux لهندسة الذكاء الاصطناعي`)  
**Status:** Complete Interactive Draft (`verifiedSource: false` — pending official curriculum PDF verification)

---

## 1. Instructional Arc (4 Sequential Lessons)

AIB-100 is structured as a progressive 4-lesson track (~65 minutes total) designed for an independent beginner:

1. **Lesson 1 (`aib-100-linux-files-terminal`) — Terminal, Filesystem & Path Navigation**
   - Focus: `pwd`, `ls -la`, `cd`, `..`/`.`, `mkdir -p`, `touch`, absolute vs. relative paths, AI workspace tree.
   - Diagram: `linux-tree`
   - Exercise: `ex-aib100-nav-tree`
   - Primary Checkpoint: `q-aib100-relative-absolute`
   - Project Link: Milestone `ms-1`

2. **Lesson 2 (`aib-100-files-env-secrets`) — File Inspection, Environment Variables & `.env` Hygiene**
   - Focus: `cat`, `echo`, `>` vs `>>`, `export`, `env`, `$VAR`, `.env.example` vs. `.env`, `.gitignore`.
   - Diagram: `env-flow`
   - Exercise: `ex-aib100-env-config`
   - Primary Checkpoint: `q-aib100-env-hygiene`
   - Project Link: Milestone `ms-2`

3. **Lesson 3 (`aib-100-permissions-pipes-logs`) — Permissions, Pipes & Log Inspection**
   - Focus: octal modes (`600`, `644`, `755`), `chmod +x`, least privilege (never `777`), pipes (`|`), `grep`, `tail`, `wc -l`.
   - Diagram: `permissions-pipes`
   - Exercise: `ex-aib100-logs-perms`
   - Primary Checkpoint: `q-aib100-chmod-secrets`
   - Project Link: Milestone `ms-3`

4. **Lesson 4 (`aib-100-processes-troubleshooting`) — Processes, Exit Codes & Service Troubleshooting**
   - Focus: `ps`, exit code `0` vs non-zero, diagnosing `mode 000` permission denied + missing `MODEL_API_KEY`.
   - Diagram: `service-debug`
   - Exercise: `ex-aib100-debug-crash`
   - Primary Checkpoint: `q-aib100-teachback-env` (explicit self-assessment rubric)
   - Project Link: Milestone `ms-4`

---

## 2. 14-Point Lesson Pedagogy Structure

Every AIB-100 lesson enforces active learning through typed blocks (`src/types/academy.ts`, `src/data/aib100Lessons.ts`):

1. **Engineering motivation** (`text` block explaining real AI backend failure context)
2. **Measurable outcomes** (`outcome` block with concrete command/skill targets)
3. **Arabic explanation + English terminology** (preserved with `.ltr-isolate` for paths/commands)
4. **Visual SVG diagram** (`diagram` block rendered via `ConceptDiagrams.tsx`)
5. **Worked example with reasoning** (`code` block + explanatory `callout`)
6. **Prediction before reveal** (`prediction` block requiring choice before showing explanation)
7. **Guided / independent virtual lab** (`terminal_sim` block linked to `TERMINAL_EXERCISES`)
8. **Progressive hints** (2-step hint ladder inside both terminal exercises and quiz checkpoints)
9. **Common misconceptions** (`misconceptions` block contrasting mistake vs. correction)
10. **Checkpoint quiz** (`quiz` block using `QuizCheckpoint.tsx` + spaced review logging)
11. **Teach-back reflection** (`reflection` block persisted locally per lesson)
12. **Project milestone link** (`project_link` block linking directly to `linux-ai-service-scaffold`)
13. **Source verification notice** (`source` block disclosing draft status)
14. **Evidence-gated progression** (`LessonPlayerPage` does not mark interactive blocks complete on click alone)

---

## 3. Question Bank & Safe Lab Inventory

- **12 AIB-100 Questions (`src/data/aib100Questions.ts`):**
  - `single_choice`: 5 questions
  - `multiple_select`: 3 questions
  - `ordering`: 3 questions
  - `short_answer`: 1 teach-back question (`assessmentMode: 'self_rubric'`, explicitly labeled not auto-graded)
- **4 Safe Terminal Exercises (`src/data/terminalExercises.ts`):**
  - Pure deterministic in-memory virtual filesystem (`src/engine/terminalFs.ts`) with virtual mode bits, virtual env vars, redirection, and piped filters — zero host OS execution.
- **Course Project (`proj-aib100-env-audit`):**
  - Scenario, expected outcome, 4 milestones linked to lessons & exercises, acceptance criteria, rubric, reflection prompts, and strict evidence readiness evaluation (`src/engine/projectEvidence.ts`).
