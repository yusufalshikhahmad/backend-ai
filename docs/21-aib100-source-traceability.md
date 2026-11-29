# AIB-100 Source Traceability & Verification Report (Stage 2)

**Date:** 2026-11-27  
**Status:** Transparent Draft (`verifiedSource: false`)

---

## 1. Curriculum PDF Availability Blocker

- **Instruction:** Verify `AIB-100` course title, learning objectives, duration, weekly structure, prerequisites, topic sequence, labs, project, assessment requirements, and official references against the original *AI Backend Engineering — Python on Linux* PDF.
- **Inspection Result:** No PDF file exists anywhere in the repository (`find . -iname '*.pdf'` returned 0 files).
- **Honesty Policy Applied:**
  1. Zero PDF page numbers, section numbers, syllabus lecture hours, or official exam weights were invented.
  2. `verifiedSource` remains `false` across `AIB-100` in `src/data/curriculum.ts`, all 4 lessons in `src/data/aib100Lessons.ts`, and `proj-aib100-env-audit` in `src/data/lessonsAndProjects.ts`.
  3. All draft source labels (`sourceRef`) explicitly state that verification against the official curriculum PDF is pending.

## 2. Verified Internal Repository Sources Used

Every objective, lesson, exercise, quiz question, and project milestone is traced directly to the design specifications already committed in this repository:

| Item | Internal Source Document | Traceability Link |
| :--- | :--- | :--- |
| Course code (`AIB-100`), Semester 1 placement, zero prerequisites, Linux Environment focus | `docs/03-curriculum-map.md` (lines 5–6, 30) | `content/curriculum/aib-100-source-map.md` |
| Core topics (shell, filesystem paths, permissions, debugging wrong path/permissions, project tree, simulated terminal) | `docs/02-learning-experience.md` (line 49) & `docs/03-curriculum-map.md` (line 30) | `OBJ-100-01` .. `OBJ-100-05` |
| Active learning loop (motivation, prediction, hints, misconception feedback, reflection, project workspace) | `docs/01-product-vision.md`, `docs/02-learning-experience.md`, `docs/16-implementation-brief.md` | Lesson blocks `b1-why` .. `l4-source` |
| Self-assessment rubric transparency & evidence-gated progression | `docs/17-current-state-review.md` & `docs/18-roadmap-after-prototype.md` | `q-aib100-teachback-env`, `src/engine/projectEvidence.ts` |

## 3. Handoff Procedure When PDF Is Provided

1. Place the official syllabus PDF (or excerpted syllabus table) in `content/curriculum/` or share its `AIB-100` pages.
2. Update column 2 (`PDF Page / Section`) in `content/curriculum/aib-100-source-map.md` with exact page/section citations and official durations/grading weights.
3. Update `sourceRef` strings in `src/data/aib100Lessons.ts` and `src/data/aib100Questions.ts`, set `verifiedSource: true`, and run `npm run content:validate`.
