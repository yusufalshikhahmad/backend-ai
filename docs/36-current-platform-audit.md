# 36 — Current Platform Audit & Reconciliation Report (M0 / M1 Baseline)

**Audit Date:** 2026-11-30  
**Target Baseline:** Repository `yusufalshikhahmad/backend-ai` (Prototype 0.7 — Post-M1.4/M1.5 Workspace Recovery)  
**Runtime Audited:** Node.js `v22.23.5` · npm `10.9.9`  
**Official Curriculum Reference Verified:** `AI-Backend-Engineering-Python-Curriculum-1.pdf` (148 pages, v1.0 — November 2026)

---

## 1. Executive Summary

This audit inspects the actual codebase, CI configuration, dependencies, database schema, content inventory, and test results — replacing stale assumptions in earlier documentation with verified ground truth before building **404 Found AI** (M2–M3) and completing the remaining curriculum (M4–M6).

### Headline Findings
1. **CI Failure Root Cause Identified & Fixed (M0):**
   - Remote GitHub Actions run (`46409400791`) failed at `npm ci` because both `bun.lock` and an out-of-sync `package-lock.json` coexisted in the repository root, leaving optional platform binaries (`@esbuild/*`) mismatched with `package.json`.
   - **Hidden Second CI Bug Found & Fixed:** `playwright.config.ts` previously launched `npm run preview` (`vite preview`) when `CI=true`, which only serves static files and returns `404` on `/api/v1/*` routes tested by `tests/e2e/m14-m15-curriculum-sync-verifier.spec.ts`. Updated `playwright.config.ts` to boot the full-stack production Express server (`npx tsx server.ts` with `NODE_ENV=production`), verified cleanly with zero `SQL_*` environment variables present (`/api/v1/health` → `200`, `/api/v1/progress` → `401`, `/` → `200`).
2. **Real Platform Strength:** The existing application is already a rich, tested full-stack engineering studio with OS onboarding (`Linux` vs `Windows PowerShell 7 + WSL2`), 19 pure engine modules (`src/engine/`), 9 pages, 4 deep AI simulators, a Pyodide 3.12 Web Worker Python sandbox, Incident Triage, FSRS-4.5, Skill Graph, Diagnostic Placement, Cloud SQL PostgreSQL + Drizzle ORM, Firebase Google Sign-In, and an SSRF-safe GitHub Repo Verifier.
3. **Real Gaps to Close in M2–M7:**
   - **404 Found AI** assistant (`/assistant` + contextual side panel + BYOK providers + key vault + local retriever + eval harness) does **not** exist yet (planned for M2–M3).
   - **10 of 16 core curriculum courses** (`AIB-111`, `AIB-120`, `AIB-201`, `AIB-202`, `AIB-203`, `AIB-303`, `AIB-304`, `AIB-401`, `AIB-402`, `AIB-490`) are currently catalog entries without published interactive lessons (planned for M4 & M6).
   - **Advanced NLP & Arabic Language Intelligence** specialization (`NLP-A`–`NLP-F`) does **not** exist yet (planned for M5).
   - **Performance / Supply-Chain Hygiene:** Production bundle `dist/assets/index-*.js` is `1,741.01 kB` (`419.52 kB` gzip) and should be code-split before adding AI SDKs and 10 new courses; `npm audit --omit=dev` reports 8 transitive advisories (4 high via unused `@firebase/firestore -> @grpc/grpc-js <=1.13.5` bundled inside `firebase`, and 4 moderate via `drizzle-kit -> @esbuild-kit -> esbuild <=0.24.2`).

---

## 2. Verified Observed Codebase Inventory

| Layer | Observed Files & Counts |
| :--- | :--- |
| **Backend (`server.ts`, `src/db/`, `src/middleware/`, `src/lib/`)** | Express 5 (`server.ts`), Drizzle ORM (`src/db/schema.ts`, `repository.ts`, `index.ts`, `drizzle.config.ts` — 6 PostgreSQL tables: `users`, `learner_preferences`, `learner_snapshots`, `lesson_block_progress`, `checkpoint_attempts`, `project_submissions`), Firebase Auth (`src/lib/firebase.ts`, `firebase-admin.ts`, `src/middleware/auth.ts`). |
| **Pure Logic Engines (`src/engine/`)** | 19 engine modules + 18 unit test suites: `aiSimulatorsMath`, `commandTranslator`, `contentValidator`, `diagnosticEngine`, `fsrsEngine`, `githubVerifier`, `hintEngine`, `incidentEngine`, `masteryEngine`, `osContentResolver`, `prerequisites`, `projectEvidence`, `pythonSandbox`, `quizGrader`, `ragSim`, `reviewEngine`, `skillGraphEngine`, `syncMerge`, `terminalFs`. |
| **State & Persistence (`src/state/`, `src/context/`)** | `LearnerState` Schema v4 (`src/state/learnerStore.ts`, 5 `localStorage` keys: `ai_eng_academy_state_v1`, `ai_eng_lang`, `ai_eng_theme`, `ai_eng_reduced_motion`, `ai_eng_os_track`) + `AcademyContext.tsx` + `AuthContext.tsx` (optional non-destructive cloud merge + Right-to-Erasure `DELETE /api/v1/account`). |
| **UI Pages (`src/pages/`)** | 9 pages: `HomePage`, `DashboardPage`, `CurriculumMapPage`, `LessonPlayerPage`, `LabPage`, `ReviewPage`, `ProjectsPage`, `ProfilePage`, `AuthorPreviewPage`. |
| **Curriculum Content (`npm run content:validate`)** | **16 catalog courses** (`6 published`: `AIB-100`, `AIB-101`, `AIB-102`, `AIB-110`, `AIB-301`, `AIB-302`; `10 catalog_only`), **16 lessons**, **126 blocks**, **37 questions**, **4 terminal exercises**, **5 Python sandbox challenges**, **6 project workspaces**. |
| **Automated E2E & Accessibility (`tests/e2e/`)** | 5 spec files (`9` test cases total) covering student journey, WCAG 2.2 AA (`@axe-core/playwright`), keyboard navigation, 5 responsive viewports + `200%` zoom, OS onboarding/Windows track, Deep AI Simulators/FSRS, and M1.4/M1.5 API auth/SSRF & GitHub Verifier. |

---

## 3. Reconciliation of Contradictions in Earlier Documentation

Older documents remain in `docs/` as historical records, but the following statements are **explicitly superseded** by `docs/36`–`docs/42`:

| Superseded Historical Claim | Where It Appears | Current Verified Reality (Authoritative) |
| :--- | :--- | :--- |
| *"Zero Backend, Zero Auth, Zero Cloud Sync, Schema v3, 4 localStorage keys"* | `docs/34-local-data-and-privacy-audit.md`, `docs/35-stage4-delivery-report.md` | Full-stack Express 5 + Drizzle + Cloud SQL PostgreSQL + optional Firebase Google Sign-In is live; `LearnerState` is **Schema v4** with **5 `localStorage` keys** (`+ ai_eng_os_track`). |
| *"Backend will be built in FastAPI + SQLAlchemy 2.0 + Alembic"* | `docs/M1/00`, `docs/M1/04` | **ADR-001:** Academy backend stays on **Express 5 + Drizzle ORM + PostgreSQL**. FastAPI is taught as curriculum subject matter (`AIB-301`), not a platform rewrite target. |
| *"AI Tutor uses server-side Gemini proxy only — no API keys in browser"* | `docs/M1/04` (§3.2) | **ADR-002:** **404 Found AI** uses a **BYOK (Bring Your Own Key)** direct browser-to-provider model (Gemini, OpenAI-compatible/Ollama, Anthropic, Custom URL) with strict zero-server-key isolation (`docs/38`). |
| *"Original curriculum PDF is missing from repository (`verifiedSource: false` blocker)"* | `docs/21-aib100-source-traceability.md`, `docs/35-stage4-delivery-report.md` | **Resolved:** The official 148-page PDF (`AI-Backend-Engineering-Python-Curriculum-1.pdf`, v1.0) has been inspected in full and mapped to all 16 courses + 12 PLOs + 7 appendices in `docs/39-curriculum-completion-map.md`. |
| *"Dual lockfiles (`bun.lock` + `package-lock.json`)"* | Repository root prior to M0 | **ADR-006:** `bun.lock` deleted; **npm** (`package-lock.json`) is the sole package manager matching `.github/workflows/ci.yml`. |

---

## 4. M0 Verification Results (Observed After Clean `npm ci`)

All checks below were actually executed in this container after deleting `bun.lock`, regenerating a cross-platform `package-lock.json` (`26` `@esbuild/*` entries, `18` `@tailwindcss/oxide-*` entries), and updating `playwright.config.ts`:

| Command / Check | Observed Result |
| :--- | :--- |
| `npm ci` (Node `v22.23.5` / npm `10.9.9`) | **PASS** — `added 389 packages, and audited 396 packages in 20s` (exit `0`) |
| `npm run lint` (`tsc --noEmit`) | **PASS** — `0` errors |
| `npm test` (`tsx --test ...`) | **PASS** — **80/80 tests passed**, `6` suites, `0` failed (`~2.5s`) |
| `npm run content:validate` | **PASS** — `0` errors (`16 courses \| 16 lessons \| 126 blocks \| 37 questions \| 4 terminal exercises \| 6 projects`) |
| `npm run build` (`vite build`) | **PASS** — built in `7.01s` (`dist/assets/index-*.js`: `1,741.01 kB`, gzip `419.52 kB`) |
| CI-like Express boot without `SQL_*` env vars | **PASS** — `/api/v1/health` → `200`, `/api/v1/progress` → `401`, `/` → `200` |
| `npm run test:e2e -- --reporter=list` | **PASS** — **9/9 Playwright E2E + Axe WCAG 2.2 AA tests passed** (`1.4m`) |
| `npm audit --omit=dev` | **Observed Warning (Tracked for M7):** `8` transitive vulnerabilities (`4` moderate in `drizzle-kit -> @esbuild-kit -> esbuild <=0.24.2`; `4` high in `firebase -> @firebase/firestore -> @grpc/grpc-js <=1.13.5`). Moving `drizzle-kit` to `devDependencies` and auditing Firebase modular imports is tracked for M7 hardening. |

### Remote GitHub Actions Status (Honest Boundary)
- This container does not contain `.git` metadata or remote push credentials (`git status` returns `not a git repository`).
- **Required Human Action to Complete M0 Gate:** Synchronize these M0/M1 workspace changes (deleted `bun.lock`, regenerated `package-lock.json`, updated `playwright.config.ts`, `README.md`, and `docs/36`–`docs/42`) to `yusufalshikhahmad/backend-ai` (`main`) via the AI Studio GitHub Sync UI and confirm that GitHub Actions workflow **CI** runs green on the synchronized commit before starting **M2**.
