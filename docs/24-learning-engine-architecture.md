# 24 — Learning Engine Architecture (Stage 3)

> **Purpose**: Document the modular, schema-driven learning engine separating content data, pedagogical evaluation rules, interactive UI renderers, and authoring diagnostics.

---

## 1. Architectural Separation of Concerns

```text
  src/data/*                 Pure Typed Content (Lessons v2, Questions, Terminal Exercises, Courses)
       │
       ▼
  src/engine/*               Pure Deterministic Logic (Node-testable, zero DOM dependencies)
   ├── contentValidator.ts   Schema v2 validation, reference auditing, draft preview validation
   ├── prerequisites.ts      Generic acyclic prerequisite DAG & course unlock rules
   ├── quizGrader.ts         Objective grading (single, multi, ordering, matching) + self-rubric
   ├── hintEngine.ts         3-tier progressive hint progression & tier labels
   ├── masteryEngine.ts      5-tier evidence-based mastery (opened -> studied -> practiced -> completed -> mastered)
   ├── reviewEngine.ts       Configurable heuristic spaced-review scheduler & attempt history
   ├── projectEvidence.ts    Project milestone & evidence verification
   ├── terminalFs.ts         Deterministic virtual Linux filesystem & allowlisted command parser
   └── ragSim.ts             Deterministic toy RAG chunking & overlap simulator
       │
       ▼
  src/state/learnerStore.ts  LocalStorage v3 Schema & Safe Migrator (v1/v2 -> v3)
       │
       ▼
  src/components/lesson/*    Generic Modular UI Renderers (zero per-lesson JSX switches)
   ├── LessonBlockRenderer.tsx
   ├── CodeTraceBlock.tsx
   ├── FlashcardsBlock.tsx
   ├── PredictionBlock.tsx
   └── InteractiveVisualizations.tsx
```

---

## 2. Why Pure Logic Lives in `src/engine/`

Every core pedagogical rule—grading, hint progression, mastery thresholds, spaced-review scheduling, prerequisite graph resolution, and schema validation—is implemented as pure TypeScript functions under `src/engine/` and tested directly with `node:test` + `tsx`. UI components (`LessonPlayerPage`, `QuizCheckpoint`, `DashboardPage`, `ReviewPage`, `AuthorPreviewPage`) only bind React state and render accessible HTML.

---

## 3. Reusable Interactive Visualizations

Interactive widgets are keyed declaratively via `interactiveVizConfig.vizId` inside lesson blocks rather than custom page code:
- `filesystem-explorer`: Relative vs. absolute path resolution and `WorkingDirectory` failure simulation.
- `secret-leak-sim`: `.gitignore` protection vs. accidental `git add .` secret commit + `os.environ` vs `.env` precedence.
- `venv-uv-compare`: System Python vs. `venv + pip` vs. `uv + pyproject.toml + uv.lock` comparison.
- `cpu-gpu-device`: CPU vs. GPU workload behavior, NVIDIA driver → CUDA → cuDNN stack, and `torch.cuda.is_available()` check.
- `docker-lifecycle`: Image → Container lifecycle, port mapping (`-p`), env injection, and volume mounts.
- `local-ai-stack`: FastAPI + Ollama + PostgreSQL/`pgvector` + Redis role & failure-mode explorer.

---

## 4. Authoring & Preview Studio (`/author`)

Provides an in-app workflow (without backend CMS complexity) to:
1. Audit all lessons, questions, and exercises by `qualityStatus` and `tier`.
2. Inspect live `validateContentBundle` errors/warnings and primary documentation URLs.
3. Load, edit, validate, and live-preview any lesson JSON payload directly through `LessonBlockRenderer`.
