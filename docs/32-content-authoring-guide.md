# Stage 4F — Content Authoring & Validation Guide (Schema v2)

## 1. Purpose
This guide defines how instructors and curriculum authors create, validate, preview, and publish bilingual (`ar` / `en`) lessons, checkpoints, and labs using Schema v2 without writing custom React JSX.

---

## 2. Authoring Boundary & Preview Isolation
- **`/author` (Author & Preview Studio)** runs **100% locally in browser memory**.
- Editing or previewing JSON in `/author` **never** mutates `src/data/*.ts`, **never** publishes to a server, and **never** alters the student-facing `LESSONS` catalog.
- To ship a new or updated lesson into the academy, authors validate their JSON draft in `/author`, add it to the typed curriculum data files under `src/data/`, and pass `npm run content:validate` + CI gates.

---

## 3. Schema v2 Lesson Checklist (`src/types/academy.ts`)

Every `Lesson` object must include:
- `schemaVersion: 2`
- `id` (unique across all lessons), `slug` (URL-safe kebab-case, unique)
- `courseCode` (must match an existing course in `COURSES`) and `courseSlug` (must match that course's `slug`)
- `qualityStatus`: `'draft' | 'in_review' | 'approved' | 'published'`
- `tier`: `'core' | 'practice' | 'enrichment' | 'reference'`
- `environmentScope`: `'simulated' | 'host_command_reference'` (required when referencing shell/host commands)
- `title: { ar, en }` and `subtitle: { ar, en }` (both non-empty)
- `estimatedMinutes: number` (> 0)
- `verifiedSource: boolean` and `sourceRef: { ar, en }`
- `references`: array of `{ title: { ar, en }, url: 'https://...', publisher? }` — primary `https://` documentation links are required for `approved` / `published` lessons
- `blocks`: non-empty array of `LessonBlock` objects using the 18 supported `BlockType`s:
  - Conceptual: `outcome`, `text`, `callout`, `diagram`, `code`, `misconceptions`, `instructor_note`, `source`
  - Active practice: `prediction`, `code_trace`, `interactive_viz`, `terminal_sim`, `quiz`, `matching`, `flashcards`, `reflection`, `project_link`, `project_checkpoint`
  - Optional deep-dive blocks set `tier: 'enrichment'` so they render inside an expandable container and never block lesson completion.

---

## 4. Automated Validation Rules (`src/engine/contentValidator.ts`)

Both `/author` (`validateSingleLessonDraft`) and the repository CLI (`npm run content:validate` / `validateContentBundle`) enforce:
1. **Structural Root & Non-Empty Blocks**: Rejects arrays/primitives and empty `blocks[]`.
2. **Bilingual Completeness**: Every lesson title/subtitle, `sourceRef`, block title, prediction options/hint/explanation, code-trace step explanations, flashcard front/back, and question prompt/options/hints/explanation must include both `ar` and `en`.
3. **Referential Integrity**:
   - `courseCode` and `courseSlug` exist in `COURSES`.
   - `quizQuestionId` exists in `QUIZ_QUESTIONS` (and `matching` blocks resolve to `type: 'matching'`).
   - `terminalConfig.exerciseId` exists in `TERMINAL_EXERCISES`.
   - `nextLessonSlug` (bundle check), `nextLabSlug`, and `projectLinkConfig.projectSlug` / `milestoneId` exist.
   - `interactiveVizConfig.vizId` matches a registered visualization (`filesystem-explorer`, `secret-leak-sim`, `venv-uv-compare`, `cpu-gpu-device`, `docker-lifecycle`, `local-ai-stack`).
4. **Source & Reference URL Hygiene**: Every `references[]` entry must use `https://` and have a bilingual title.
5. **Actionable Diagnostics**: Every `ContentValidationIssue` includes `severity`, `category`, `code`, `path` (e.g., `blocks[2].quizQuestionId`, `references[0]`), and `blockIndex`, and JSON parse failures in `/author` display exact line & column numbers.

---

## 5. Step-by-Step Workflow to Publish a New Lesson
1. Open `/author` → **JSON Draft Preview** tab.
2. Start from the sample draft (`Reset Sample`) or paste a Schema v2 lesson JSON object.
3. Resolve any JSON syntax errors (line/col indicator) and schema diagnostics (`[ERROR] path • code: message`) until the green status banner reports `0 errors`.
4. Step through every block in the live preview pane (`Previous` / `Next Block`), verifying Arabic RTL and English LTR rendering and checking that all commands/code snippets stay isolated in LTR.
5. Add the validated lesson (plus any new questions in `src/data/aib100Questions.ts` or new dataset files) to `src/data/lessonsAndProjects.ts` and wire its `lessonSlug` inside `src/data/curriculum.ts`.
6. Run full local verification before committing:
   ```bash
   npm run lint
   npm test
   npm run content:validate
   npm run build
   npm run test:e2e
   ```
7. Mark `qualityStatus: 'approved'` only after technical accuracy, bilingual clarity, and primary `https://` citations are reviewed.
