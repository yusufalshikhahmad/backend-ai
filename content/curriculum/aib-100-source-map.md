# AIB-100 Curriculum Source Map

**Course Code:** `AIB-100`  
**Working Course Title (EN):** Linux Environment for AI Engineering  
**Working Course Title (AR):** بيئة Linux لهندسة الذكاء الاصطناعي  
**Verification Status:** `DRAFT — Pending Official PDF Verification`

---

## 1. Official Curriculum PDF Inspection Status

- **Expected Source of Truth:** Original *AI Backend Engineering — Python on Linux* curriculum PDF supplied by the project owner.
- **Repository Check Result (`2026-11-27`):** No `.pdf` file exists in the repository (`find . -iname '*.pdf'` returned zero files).
- **Compliance Policy:** No PDF page numbers, section numbers, official durations, or grading rules have been fabricated. All AIB-100 objectives, lesson metadata, lab exercises, questions, and project criteria below are traced to the existing internal repository specifications (`docs/01-product-vision.md`, `docs/02-learning-experience.md`, `docs/03-curriculum-map.md`, `docs/16-implementation-brief.md`) and explicitly flagged as **draft pending PDF verification** (`verifiedSource: false`).

### Extracted & Verified Repository Facts (Internal Docs)

| Field | Value in Repository | Repository Source | Official PDF Verification |
| :--- | :--- | :--- | :--- |
| Course Code & Title | `AIB-100` — Linux Environment for AI Engineering | `docs/03-curriculum-map.md` (line 6) | Pending PDF |
| Semester | Semester 1 — Foundations | `docs/03-curriculum-map.md` (line 5) | Pending PDF |
| Prerequisites | None (entry course) | `docs/03-curriculum-map.md` (line 6), `src/data/curriculum.ts` | Pending PDF |
| Core Topics Listed | Shell, filesystem paths (`pwd`, `ls`, `cd`, `mkdir`, `touch`), debugging wrong paths/permissions, project tree, absolute vs. relative paths, simulated terminal | `docs/02-learning-experience.md` (line 49), `docs/03-curriculum-map.md` (line 30) | Pending PDF |
| Estimated Duration / Weekly Cadence | ~65 minutes across 4 interactive lessons + lab + project (prototype pacing only) | `src/data/lessonsAndProjects.ts` | **Unverified — Pending PDF** |
| Official References | Internal design specs (`docs/02`, `docs/03`) only | `docs/03-curriculum-map.md` (line 45) | **Unverified — Pending PDF** |

---

## 2. Objective-to-Content Traceability Matrix

> Once the official PDF is uploaded or excerpted by the project owner, replace `Pending PDF` in the first column with exact `Page X / Section Y.Z` citations and toggle `verifiedSource: true` after review.

| Objective ID | PDF Page / Section | Objective Text (Bilingual Draft) | Lesson & Block(s) | Interactive Activity | Assessment Question / Project Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `OBJ-100-01` | Pending PDF (aligned with `docs/02` line 49) | Navigate Linux directories and distinguish absolute (`/`) vs. relative (`..`, `.`) paths without path bugs. | `aib-100-linux-files-terminal` (`b2-outcome`, `b3-diagram`, `b4-example`, `b6-prediction`) | Path output prediction (`cd services/rag-api && cd .. && pwd`) + Safe Terminal (`ex-aib100-nav-tree`) | `q-aib100-pwd-vs-ls`, `q-aib100-relative-absolute` |
| `OBJ-100-02` | Pending PDF (aligned with `docs/02` line 49) | Scaffold clean AI backend directory trees (`src/`, `configs/`, `services/`) and inspect hidden dotfiles (`ls -la`). | `aib-100-linux-files-terminal` (`b4-example`, `b7-terminal`), `aib-100-files-env-secrets` (`l2-terminal`) | Guided scaffold (`ex-aib100-nav-tree`) | `q-aib100-project-scaffold-order`, Project Milestone `ms-1` |
| `OBJ-100-03` | Pending PDF (aligned with `docs/02` & `docs/16`) | Separate environment templates (`.env.example`) from secrets (`.env`), inspect files (`cat`), and manage shell environment variables (`export`, `env`). | `aib-100-files-env-secrets` (`l2-diagram`, `l2-predict`, `l2-terminal`) | Env variable prediction + Safe Terminal (`ex-aib100-env-config`) | `q-aib100-env-hygiene`, `q-aib100-export-var`, Project Milestone `ms-2` |
| `OBJ-100-04` | Pending PDF (aligned with `docs/02` line 49 — permissions/debugging) | Read Linux file permissions (`rwx`), apply least-privilege modes (`chmod 600`, `chmod +x`), and filter AI service logs with pipes (`grep`, `tail`, `wc`). | `aib-100-permissions-pipes-logs` (`l3-diagram`, `l3-predict`, `l3-terminal`) | Permission & pipe output prediction + Safe Terminal (`ex-aib100-logs-perms`) | `q-aib100-chmod-secrets`, `q-aib100-pipe-grep-logs`, Project Milestone `ms-3` |
| `OBJ-100-05` | Pending PDF (aligned with `docs/02` line 49 — debug wrong path/permissions) | Inspect running processes (`ps`), interpret exit codes, and systematically troubleshoot broken AI backend startup errors (`Permission denied`, missing `.env`, bad CWD). | `aib-100-processes-troubleshooting` (`l4-diagram`, `l4-predict`, `l4-terminal`) | Diagnostic troubleshooting lab (`ex-aib100-debug-crash`) | `q-aib100-exit-codes`, `q-aib100-diagnose-failure`, `q-aib100-teachback-env` (self-rubric), Project Milestone `ms-4` |

---

## 3. Unverified Items Requiring Owner Sign-Off

1. Exact official PDF module titles, lecture numbering, and reading list for `AIB-100`.
2. Official weekly hour budget and whether `AIB-100` spans 1 or 2 weeks in the syllabus.
3. Official grading weights or pass/fail thresholds (currently replaced by honest local evidence thresholds + explicit self-assessment rubric disclosures).
