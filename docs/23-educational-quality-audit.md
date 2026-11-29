# 23 — Educational Quality Audit & Content Review Rubric (Stage 3A)

> **Scope & Baseline**: Audit conducted against Prototype 0.2 (`main`, Stage 2 baseline) covering all 5 existing lessons (`aib-100` L1–L4 + `aib-302-rag-foundations`), 4 terminal exercises, 13 quiz questions, 2 project briefs, and the 16-course catalog (`src/data/curriculum.ts`).
> **Guiding Shift**: The repository curriculum is a starting point, not an educational ceiling. Primary optimization target is **scientific accuracy, deep mental models, real AI backend engineering readiness, and zero beginner overload**.

---

## 1. Executive Summary

Prototype 0.2 proved the interactive learning loop for basic shell commands (`pwd`, `ls`, `mkdir`, `.env`, `chmod`, `grep`, `ps`), bilingual RTL/LTR rendering, deterministic grading, and local persistence. However, auditing the learning experience as a computer science instructor, AI systems engineer, and platform architect reveals three structural gaps:

1. **Monolithic Content Engine**: `LessonPlayerPage.tsx` (657 lines) hardcodes block rendering in JSX switches, supports only 12 block types (lacking `code_trace`, `interactive_viz`, `flashcards`, `matching`, `project_checkpoint`, `instructor_note`), has no `schemaVersion` on lessons, no `qualityStatus` (`draft | in_review | approved | published`), and no tier distinction (`core | practice | enrichment | reference`).
2. **Shallow Workstation Scope in `AIB-100`**: An AI Backend Engineer setting up a Linux workstation needs more than POSIX file/chmod commands. Beginners currently graduate `AIB-100` without ever touching Python toolchains (`venv` vs `uv`, `pyproject.toml`, lockfiles), Git secret-leak mechanics, **CPU vs. GPU compute + PyTorch device checks** (`torch.cuda.is_available()`), or conceptual/practical mental models of **Docker containers, Ollama local LLM serving, and PostgreSQL/`pgvector`/Redis**—nor do they see a clear boundary between *sandbox-simulated* commands and *real Ubuntu host* commands.
3. **2-Hint Ceiling & Binary Progress**: `QuizQuestion` only allows 2 hints, lacks a `matching` pair question type, lacks a persisted per-submission `attemptHistory`, and `LearnerState` only tracks binary `completedBlockIds` rather than transparent multi-stage mastery (`opened` → `studied` → `practiced` → `completed` → `mastered`).

---

## 2. Unit-by-Unit Content Audit

### 2.1 Existing Lessons

| ID / Slug | Verdict | 10-Criteria Evaluation Summary | Concrete Action |
|---|---|---|---|
| `aib-100-linux-files-terminal` (L1) | **Improve** | Good motivation (`WorkingDirectory`), clear outcomes, worked example, prediction, terminal sim, misconceptions. Missing: explicit *Linux vs. Windows path/case-sensitivity* contrast, *Real Host vs. Sandbox* scope clarity, `code_trace` on how `systemd`/`Docker` resolves `APP_ROOT`, flashcards, and verified primary docs URLs (GNU Coreutils / Ubuntu). | Upgrade to `schemaVersion: 2`, `tier: core`, `qualityStatus: approved`, add primary docs links, interactive filesystem explorer, and 3-tier hints on linked questions. |
| `aib-100-files-env-secrets` (L2) | **Improve** | Strong `.env` vs `.env.example` distinction and `>` vs `>>` warning. Missing: explicit trace of *how Git stages and leaks secrets in history*, interactive secret-leak simulator, `os.environ.get` vs `dotenv` precedence explanation, and 3-tier hints. | Upgrade to v2 `core` lesson, add `SecretLeakViz` + `code_trace` showing `os.getenv()` resolution order & Git history risk + official Git / dotenv references. |
| `aib-100-permissions-pipes-logs` (L3) | **Improve** | Solid `rwx`/octal mental model and `chmod 777` warning. Missing: explicit `stdout` (`fd 1`) vs `stderr` (`fd 2`) streams explanation (`2>&1`), why pipelines compose cleanly in Linux, and real-world log-volume `tail -n` vs `cat` explanation. | Upgrade to v2 `core` lesson, add `code_trace` on `stdout` vs `stderr` & octal bitmask calculation (`4+2+1`), plus GNU/Linux man-page references. |
| `aib-100-processes-troubleshooting` (L4) | **Split & Expand** | Combines process basics with final troubleshooting capstone, leaving zero room for Python toolchains (`venv`/`uv`), GPU/CUDA awareness, or Docker/Ollama/DB stack literacy. | Refactor L4 into **Python Toolchains (`venv`, `uv`, `pyproject.toml`)**, add **L5: Hardware, CPU vs. GPU & PyTorch Device Check** (`practice` + optional `enrichment` note), and **L6: Local AI Infrastructure (Docker, Ollama, PostgreSQL/`pgvector`, Redis) & Systematic Troubleshooting** (retaining the L4 debugging terminal lab `ex-aib100-debug-crash`). |
| `aib-302-rag-foundations` (`AIB-302` L1) | **Rewrite (Future Stage) — Mark `draft` Clearly** | Only 3 blocks (`outcome`, `diagram`, `quiz`). Lacks motivation, chunking math worked example, prediction, misconceptions, reflection, and primary docs references. | Keep clearly labeled as `qualityStatus: draft` preview in Stage 3 (since AIB-100 is the deep reference course), flag in Author Studio diagnostics, and schedule full rewrite in Stage 4. |

### 2.2 Existing Terminal Exercises (`src/data/terminalExercises.ts`)

| ID | Verdict | Assessment | Action |
|---|---|---|---|
| `ex-aib100-nav-tree` | **Keep + Upgrade Hints** | Directly verifies `ls -la` + `mkdir -p` + `touch`. Needs 3-tier hint metadata compatibility and clearer real-vs-sandbox note. | Keep and align hints/scope with Lesson 1. |
| `ex-aib100-env-config` | **Keep** | Verifies `.env.example` inspection, `.env` write, and `export MODEL_PORT=8080`. | Keep linked to Lesson 2. |
| `ex-aib100-logs-perms` | **Keep** | Tests `grep ERROR`, `chmod 600 .env`, and `chmod +x scripts/start.sh`. | Keep linked to Lesson 3. |
| `ex-aib100-debug-crash` | **Keep + Relink** | Realistic multi-fault triage (`mode 000` + missing `MODEL_API_KEY` + `ps`). | Relink to Lesson 6 (Systematic Service Troubleshooting & Stack Readiness) so troubleshooting culminates after workstation + stack concepts. |

### 2.3 Existing Quiz Questions (`src/data/aib100Questions.ts` & `lessonsAndProjects.ts`)

- All 13 existing questions pass bilingual checks and have solid `misconceptionNote` fields, **but**:
  1. They only have **2 hints** instead of the 3-tier scaffold (`1: Concept Pointer` → `2: Narrow the Problem` → `3: Method Without Answer`).
  2. Their `sourceRef` cites internal design docs (`docs/02`) rather than primary technical documentation URLs.
  3. None use the `matching` question format, which is ideal for testing conceptual mapping (permissions octals ↔ meanings, AI infrastructure tools ↔ roles, CPU vs GPU trade-offs).
  4. `q-aib100-teachback-env` and `q-aib302-rag-grounding` cleanly label `self_rubric` (honest non-AI self-grading); keep that strict honesty invariant.

### 2.4 Existing Projects (`src/data/lessonsAndProjects.ts`)

- `linux-ai-service-scaffold` (`AIB-100`): Strong 4-milestone evidence structure (`projectEvidence.ts`). Update milestone/project links to align smoothly with the enriched 6-lesson `AIB-100` workstation track (and preserve milestone evidence integrity for all 4 core terminal exercises).
- `grounded-rag-service` (`AIB-302`): Minimal 1-milestone preview; mark `draft` honestly until `AIB-302` full build-out.

---

## 3. Missing Engineering Foundations Identified

To make `AIB-100` genuinely prepare a beginner for real AI Backend Engineering on Linux **without drowning them**:

1. **Tiered Pedagogical Separation (Guardrail Against Overload)**:
   - **`core` (Essential Foundation)**: Must-know daily workstation habits (Linux tree/paths, `.env` & Git hygiene, `rwx` permissions + pipes/streams, Python `venv`/`uv`/`pyproject.toml`).
   - **`practice` (Practical AI Workstation & Local Stack)**: Hands-on awareness of CPU vs. GPU execution + PyTorch `torch.cuda.is_available()` verification, Docker container lifecycle, Ollama local inference endpoint mental model, PostgreSQL+`pgvector` & Redis roles, and full service crash triage.
   - **`enrichment` (Optional Deeper Engineering Notes)**: Clearly badged, collapsible/non-blocking notes (e.g., NVIDIA Driver vs CUDA Toolkit vs cuDNN ABI separation, why `uv` resolves dependencies faster via Rust + PEP 517 metadata, Linux file descriptors `0/1/2`).
   - **`reference` (Primary Docs & Cheat Sheets)**: Verified official documentation URLs (`gnu.org`, `help.ubuntu.com`, `docs.python.org`, `docs.astral.sh/uv`, `git-scm.com`, `pytorch.org`, `docs.nvidia.com`, `docs.docker.com`, `ollama.com`, `postgresql.org`, `redis.io`).

---

## 4. Content Quality Rubric & Lifecycle States

Every lesson and question in the engine carries an explicit `qualityStatus`:
- `draft`: Initial structure or preview (e.g. `aib-302-rag-foundations`). Visible with explicit Draft badge; flagged in Author Studio.
- `in_review`: Complete blocks and exercises, undergoing technical accuracy / reference audit.
- `approved`: Meets all 10 rubric criteria below; verified primary URLs; ready for learners.
- `published`: Verified and promoted for production track delivery.

### 10-Dimension Content Quality Rubric
1. **Motivation First**: Concrete production problem before syntax.
2. **Measurable Outcomes**: Actionable verbs (`verify`, `configure`, `diagnose`), not vague "understand".
3. **Mental Model & Visual**: Conceptual diagram or interactive visualization clarifying *why it works internally*.
4. **Worked Example / Code Trace**: Line-by-line reasoning and state tracing (`code_trace`), not raw command dumps.
5. **Prediction Before Reveal**: Forces active hypothesis testing prior to seeing output.
6. **Guided Practice**: Deterministic terminal sandbox or interactive lab with clear environment scope (`simulated` vs `host_command_reference`).
7. **Misconceptions Explicitly Addressed**: Anti-patterns (`chmod 777`, committing `.env`, bare `pip install` globally) contrasted with engineering fixes.
8. **3-Tier Hints + Diagnostic Feedback**: `concept_nudge` → `narrow_problem` → `method_without_spoiler` before full explanation.
9. **Transfer & Teach-Back**: Self-reflection or project milestone linkage tying the skill to an authentic deliverable.
10. **Source Traceability**: Primary official documentation URLs (`https://...`) attached directly to lessons and questions.
