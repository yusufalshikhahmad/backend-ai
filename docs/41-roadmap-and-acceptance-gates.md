# 41 — Execution Roadmap & Acceptance Gates (M0 – M7)

**Governance Principle:** One milestone at a time. No milestone may be declared complete without actually running its automated verification suite, recording real observed outputs, and passing its explicit **GO / NO-GO** gate.

---

## Master Phase Sequence

```text
M0 (CI & Lockfile Recovery) ──▶ M1 (Architecture & Reconciliation Docs) ──▶ [GATE: User GitHub Sync + Green Remote CI]
                                                                                  │
                                                                                  ▼
M2 (404 Found AI UI & BYOK Providers) ──▶ M3 (Context-Aware Tutor, Retriever & Golden Eval)
                                                                                  │
                                                                                  ▼
M4 (Core Semesters 2–3: AIB-111, 120, 201, 202, 203 + Release Statuses)
                                                                                  │
                                                                                  ▼
M5 (Advanced NLP & Arabic Language Intelligence: NLP-A – NLP-F + Arabic Lab)
                                                                                  │
                                                                                  ▼
M6 (Production Sem 4: AIB-303, 304, 401, 402, 490 + Official Appendices Hub)
                                                                                  │
                                                                                  ▼
M7 (Pilot Validation, Security Hardening, Performance & Production Release)
```

---

## Detailed Phase Plan & Measurable Acceptance Gates

### M0 — Baseline Recovery & CI Parity
- **Scope:** Remove conflicting `bun.lock`, regenerate clean cross-platform `package-lock.json` under `npm`, fix `playwright.config.ts` so CI boots full-stack Express + `dist/` (`NODE_ENV=production npx tsx server.ts`), and verify the exact GitHub Actions workflow sequence locally (`npm ci`, `npm run lint`, `npm test`, `npm run content:validate`, `npm run build`, `npm run test:e2e`).
- **GO Criteria:**
  - `bun.lock` absent; `package-lock.json` contains complete cross-platform optional binaries (e.g., `@esbuild/*`).
  - `npm ci` exits `0` cleanly.
  - `npm run lint`, `npm test`, `npm run content:validate`, `npm run build`, and `npm run test:e2e` all exit `0`.
  - **Remote Verification Dependency:** After syncing to GitHub `main`, remote GitHub Actions CI run must turn green before advancing to M2.

### M1 — Product & Architecture Reconciliation
- **Scope:** Create `docs/36` through `docs/42` (`docs/36-current-platform-audit.md`, `docs/37-404-found-product-architecture.md`, `docs/38-byok-ai-provider-security.md`, `docs/39-curriculum-completion-map.md`, `docs/40-advanced-nlp-specialization.md`, `docs/41-roadmap-and-acceptance-gates.md`, `docs/42-404-found-ai-evaluation-plan.md`), reconcile `README.md` with verified current state and **AI Engineering Academy by 404 Found** roadmap, and record ADRs `ADR-001`–`ADR-006`.
- **GO Criteria:**
  - All 7 documents exist, are mutually consistent, contain zero fabricated metrics, and reconcile contradictions in older Stage 4 and M1 draft docs.
  - `README.md` reflects verified observed inventory counts and links cleanly to `docs/36`–`docs/42`.

### M2 — 404 Found AI Foundation, BYOK Key Vault & Provider Adapters
- **Scope:**
  - Brand identity update (`AI Engineering Academy by 404 Found` + `404 Found AI`).
  - `src/ai/providers/`: `types.ts`, `geminiAdapter.ts` (`@google/genai`), `openaiCompatibleAdapter.ts` (OpenAI, OpenRouter, Groq, Together, Ollama/vLLM/LM Studio, Custom URL), `anthropicAdapter.ts` (with honest browser/CORS warning), and `registry.ts`.
  - `src/ai/security/`: `keyVault.ts` (in-memory default + optional Web Crypto AES-GCM PBKDF2 local vault), `secretRedactor.ts`, `urlValidator.ts`.
  - `src/ai/storage/chatStore.ts`: isolated `IndexedDB` session store (strictly separated from `LearnerState` and Cloud Sync) with Export Markdown/JSON and Wipe All.
  - UI: `/assistant` dedicated workspace + contextual **404 Found AI** drawer/panel accessible from Navbar & `⌘K`, Safe Markdown renderer (no raw HTML), streaming output + `Stop generating`, Connection Test, and actionable bilingual error cards.
- **GO Criteria:**
  - Unit tests (`node:test`) covering Web Crypto AES-GCM encrypt/decrypt/wrong-passphrase/wipe, secret redaction, URL validation, SSE stream parsing, and mock provider error mapping (`401`/`429`/`404`/CORS/abort).
  - Playwright E2E test proving: `/assistant` renders in AR RTL & EN LTR with 0 Axe WCAG 2.2 AA violations; mocked provider chat streams & saves locally; **0 requests to `/api/v1/*` contain API keys or prompts**; `LearnerState` export contains zero key fields.

### M3 — Context-Aware Pedagogical Engine, Local Curriculum Retriever & Golden Eval Harness
- **Scope:**
  - `src/ai/retriever/curriculumIndex.ts`: deterministic local BM25/TF-IDF index over all approved/published lessons, misconceptions, glossary, and official reference links (Arabic-normalized + English).
  - `src/ai/promptComposer.ts`: 8 structured modes (`explain_concept`, `socratic_hint`, `debug_error`, `translate_os`, `review_code`, `quiz_me`, `project_coach`, `general_engineering`), OS-aware (`Linux` vs `Windows/WSL2`), automatic **Quiz Spoiler Lock**, `<curriculum_source>` / `<student_code>` prompt-injection framing, and explicit Academy-vs-General citation formatting.
  - Contextual **404 Found AI** side panel embedded in `LessonPlayerPage`, `LabPage` (Terminal/Pyodide/Simulators/Incident), `ReviewPage`, and `ProjectsPage`.
  - `scripts/eval-assistant.ts` + Golden Eval dataset (`docs/42`) runnable in deterministic offline retriever/policy mode (CI) and optional live BYOK provider mode (manual).
- **GO Criteria:**
  - Unit tests for Arabic/English retrieval recall, Spoiler Lock enforcement on unanswered checkpoints, prompt-injection framing, and citation separation.
  - Deterministic policy/retrieval eval suite passes `>= 95%` on local CI gate without external API keys.
  - Playwright E2E verifying contextual side panel receives current lesson/OS context and activates Spoiler Lock inside an unanswered quiz.

### M4 — Complete Core Curriculum (Semesters 2–3: `AIB-111`, `AIB-120`, `AIB-201`, `AIB-202`, `AIB-203`) + Course Release Lifecycle
- **Scope:**
  - Add explicit `releaseStatus` (`catalog_only` | `draft` | `in_review` | `approved` | `published`) to `Course` schema, `contentValidator.ts`, `CurriculumMapPage`, and `masteryEngine.ts`.
  - Author & approve full bilingual lessons, Pyodide/interactive labs, checkpoints with 3-tier hints & misconception diagnostics, and projects for:
    - Wave 1: `AIB-111` (Probability & Statistics) + `AIB-120` (Data Engineering & Arabic Text Prep)
    - Wave 2: `AIB-201` (Machine Learning) + `AIB-202` (Deep Learning with PyTorch)
    - Wave 3: `AIB-203` (NLP, Transformers & LLMs — Mini-GPT, AraBERT, LoRA)
  - Deepen `AIB-101`, `AIB-102`, `AIB-110` links to official PDF projects (`CLI Text Analyzer`, `llmkit`, `SVD/LoRA` intuition).
- **GO Criteria:**
  - `npm run content:validate` exits `0` with 0 errors across all 11 published core courses (`AIB-100` through `AIB-302`).
  - `AIB-111`–`AIB-203` automatically indexed in **404 Found AI** local retriever.
  - Unit + E2E tests verify prerequisite DAG unlocking, progress math excluding `catalog_only` courses, and WCAG 2.2 AA compliance.

### M5 — Advanced NLP & Arabic Language Intelligence Specialization (`NLP-A` – `NLP-F`)
- **Scope:**
  - Add `track: 'core' | 'advanced_nlp'` support, `/tracks/advanced-nlp` page, and `Advanced Tracks` tab in `/learn`.
  - Build all 6 bilingual specialization modules (`NLP-A`–`NLP-F`), dedicated **Arabic Text Normalization, Clitic & Fertility Lab**, BIO alignment & Arabic hybrid retrieval labs, and the `nlp-ar-intelligence-service` capstone workspace.
- **GO Criteria:**
  - `npm run content:validate` exits `0` with zero duplication of `AIB-203` foundational lessons and verified prerequisites (`AIB-120`, `AIB-203`).
  - Unit tests for Arabic normalization/clitic/fertility engine (`src/engine/arabicNlpLab.ts`).
  - E2E + Axe WCAG 2.2 AA checks on `/tracks/advanced-nlp` and the Arabic NLP interactive lab in AR RTL & EN LTR.

### M6 — Production Engineering & Capstone (`AIB-303`, `AIB-304`, `AIB-401`, `AIB-402`, `AIB-490`) + Reference Hub
- **Scope:**
  - Author & approve all 5 remaining Semester 4 courses (`AIB-303` Agents & MCP, `AIB-304` Model Serving & Inference, `AIB-401` MLOps, `AIB-402` AI Security & OWASP LLM Top 10, `AIB-490` 5-Track Capstone).
  - Integrate searchable Reference Hub covering the 7 official PDF appendices (Books, Lectures, Official Docs, Bilingual Glossary, Linux/Windows Cheatsheet, Interview Q&A).
- **GO Criteria:**
  - All 16/16 official curriculum courses + 6/6 Advanced NLP modules are `published` and pass `npm run content:validate` with 0 errors.
  - Every course has at least one verified project workspace and FSRS-tracked assessment bank.

### M7 — Pilot Validation, Security Hardening & Production Readiness
- **Scope:**
  - Final OWASP/BYOK security audit (CSP review, Markdown XSS fuzz tests, zero-leak network assertions, SSRF & rate-limit tests, `npm audit --omit=dev`).
  - Performance & bundle check (code-splitting heavy labs, lazy-loading Pyodide and `404 Found AI` SDKs so initial paint stays fast).
  - Updated Student Pilot Protocol (`docs/33`) covering OS onboarding, core tracks, Advanced NLP, and **404 Found AI** BYOK setup, plus final Release Readiness Report.
- **GO Criteria:**
  - Full CI pipeline (`npm ci`, `lint`, `test`, `content:validate`, `build`, `test:e2e`, `audit`) green locally and on GitHub Actions `main`.
  - Zero high/critical production dependency vulnerabilities and 0 WCAG 2.2 AA Axe violations across all routes.
