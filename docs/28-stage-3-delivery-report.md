# Stage 3 Delivery Report — Learning Engine & Maximized Educational Value

## 1. Summary
Stage 3 upgrades the platform from Prototype 0.2 (static per-page JSX lesson rendering and 4-lesson AIB-100 prototype) into **Prototype 0.3 — a schema-driven (`schemaVersion: 2`), multi-modal Learning Engine MVP** with maximized scientific/engineering depth for **AIB-100 — Linux & AI Workstation Setup**.

## 2. Pedagogical & Architectural Enhancements

### A. Schema-Driven Learning Engine (`schemaVersion: 2`)
- **Modular Block Renderer (`src/components/lesson/LessonBlockRenderer.tsx`)**: Renders all 18 `BlockType` variants (`outcome`, `text`, `callout`, `diagram`, `code`, `code_trace`, `interactive_viz`, `prediction`, `terminal_sim`, `quiz`, `matching`, `flashcards`, `misconceptions`, `reflection`, `project_link`, `project_checkpoint`, `instructor_note`, `source`) cleanly from data without page-specific JSX.
- **Content Tiers & Honest Scope Separation**:
  - `tier`: `core | practice | enrichment | reference` (`enrichment` blocks render inside an expandable container and never block `completed` or `mastered` status).
  - `environmentScope`: explicitly distinguishes `simulated` (in-browser deterministic sandbox) from `host_command_reference` (commands meant for a real Linux/WSL2 host).
  - `qualityStatus`: `draft | in_review | approved | published`.

### B. 5-Tier Mastery & Learner Store v3
- **`src/engine/masteryEngine.ts`**: Separates `not_started`, `opened`, `studied`, `practiced`, `completed`, and `mastered` using real evidence across required blocks, objective checkpoints (`single_choice`, `multiple_select`, `ordering`, `matching`), and linked terminal exercises.
- **`src/state/learnerStore.ts` (`CURRENT_SCHEMA_VERSION = 3`)**: Safely migrates v1/v2 `localStorage` records to include `openedLessons`, `attemptHistory`, and `reviewConfig`.

### C. Assessment, 3-Tier Hints & Configurable Spaced Review
- **`src/engine/hintEngine.ts`**: 3 progressive hint tiers (*Concept Pointer → Narrow the Problem → Method Without Spoiler*).
- **`src/engine/quizGrader.ts`**: Adds objective `matching` grading alongside `single_choice`, `multiple_select`, `ordering`, and explicitly-labeled `self_rubric` for `short_answer`.
- **`src/engine/reviewEngine.ts` + `src/pages/ReviewPage.tsx`**: Exposes configurable interval parameters (`incorrectIntervalDays`, `hintAssistedIntervalDays`, `cleanBaseDays`, `maxIntervalDays`, `prioritizeFailed`) and a Recent Attempt History table.

### D. Expanded AIB-100 Curriculum (6 Lessons, 17 AIB-100 Questions, 6 Interactive Sandboxes)
1. **Lesson 1 (`aib-100-linux-files-terminal`)**: Linux Filesystem, Paths & Shell (`filesystem-explorer` sandbox).
2. **Lesson 2 (`aib-100-files-env-secrets`)**: Dotfiles, Environment Variables & Secrets (`secret-leak-sim` sandbox).
3. **Lesson 3 (`aib-100-permissions-pipes-logs`)**: Permissions, Streams, Pipes & Logs (`permissions-match` checkpoint + terminal lab).
4. **Lesson 4 (`aib-100-python-toolchains`)**: Python Toolchains — `venv`, `uv`, and `pyproject.toml` (`venv-uv-compare` sandbox, `pyproject.toml` `code_trace`, matching).
5. **Lesson 5 (`aib-100-cpu-gpu-pytorch`)**: CPU vs GPU, VRAM, CUDA Stack & PyTorch Verification (`gpu-cuda-stack` SVG, `cpu-gpu-device` sandbox, device `code_trace`).
6. **Lesson 6 (`aib-100-local-ai-stack-debug`)**: Local AI Stack (Docker, Ollama, PostgreSQL/pgvector, Redis) & Process Debugging (`local-ai-infra` SVG, `docker-lifecycle` + `local-ai-stack` sandboxes, exit codes & debugging).

All AIB-100 lessons and questions carry verified primary documentation `https://` references (`references[]`), 3-tier hints, and explicit misconception diagnostics.

### E. Author & Preview Studio (`/author`)
- **`src/pages/AuthorPreviewPage.tsx`**: Provides a live Content Bundle Audit powered by `validateContentBundle` (filtering by `qualityStatus` and `tier`) plus an interactive **JSON Schema v2 Draft Editor & Live Preview** backed by `validateSingleLessonDraft` and `LessonBlockRenderer`.

## 3. Explicit Scope Boundaries
- No backend server, user authentication, cloud DB sync, payments, or arbitrary OS shell / host Python execution is included in Stage 3; all simulations and `localStorage` persistence operate deterministically inside the browser.
