# 26 — Improved Curriculum Proposal & Prerequisite Graph (Stage 3A)

> **Purpose**: Improve the 16-course `AI Backend Engineering` curriculum structure for maximum scientific value, realistic prerequisites, zero redundancy, and clean pacing for beginners transitioning to production AI systems.

---

## 1. Key Structural Findings on the Original 16-Course Catalog

Reviewing `docs/03-curriculum-map.md` and `src/data/curriculum.ts` shows an already sensible 4-semester arc (`Linux → Python → Math/Data → ML/DL → Transformers → FastAPI → RAG → Agents → Serving/MLOps/Security → Capstone`), with **five concrete opportunities to elevate technical depth and pacing**:

1. **AIB-100 Scope Modernization (AI Workstation Foundations)**:
   - *Before*: Only POSIX shell navigation, `.env`, `chmod`, `grep`, `ps`.
   - *Improvement*: Expand `AIB-100` into a **6-lesson Linux AI Engineering Workstation** course without overloading beginners by separating `core`, `practice`, and optional `enrichment` layers:
     - L1 (`core`): Filesystem, Paths & Service Scaffolding
     - L2 (`core`): `.env`, Git Hygiene & Secret Leak Prevention
     - L3 (`core`): Permissions, Streams (`stdout`/`stderr`), Pipes & Log Triage
     - L4 (`core`): Python Toolchains on Linux (`python3`, `venv`, Astral `uv`, `pyproject.toml`, `uv.lock`)
     - L5 (`practice` + optional `enrichment`): Hardware & Compute Reality — CPU vs. GPU, NVIDIA Driver/CUDA/cuDNN stack, and PyTorch device check (`torch.cuda.is_available()`)
     - L6 (`practice`): Local AI Infrastructure Overview (Docker container lifecycle, Ollama local inference API, PostgreSQL+`pgvector` & Redis roles) & Systematic Crash Troubleshooting
   - *Why here and not all deferred to AIB-401?*: Students installing PyTorch or FastAPI in Semester 1 immediately hit Python environment pollution, `CUDA out of memory` / `cpu` fallback confusion, and Docker/Postgres dependencies. Giving them a **practical conceptual workstation mental model** early prevents months of trial-and-error, while keeping deep multi-stage Dockerfiles, CUDA kernel profiling, and `pgvector` HNSW tuning in `AIB-120`, `AIB-202`, `AIB-304`, and `AIB-401`.

2. **Math Prerequisites & Alignment (`AIB-110`, `AIB-111`, `AIB-202`)**:
   - *Finding*: `AIB-110` (Linear Algebra & Calculus) has `prerequisitesRecommended: ['AIB-101']`—good, keeping math unblocked early while encouraging Python coding for NumPy vector experiments.
   - *Recommendation*: Make `AIB-110` explicitly a **required prerequisite** (or co-requisite) for `AIB-202` (Deep Learning with PyTorch), not merely recommended, because understanding autograd, matrix multiplication shapes `(B, T, D)`, and dot-product attention fails without basic matrix/gradient literacy.

3. **Data Stores & Vector Databases Placement (`AIB-120` → `AIB-302`)**:
   - *Finding*: Currently `AIB-302` (LLM Applications & RAG) only requires `AIB-301` (FastAPI), with zero link to `AIB-120` (Data Engineering / PostgreSQL + `pgvector`).
   - *Recommendation*: Keep `AIB-301` required for `AIB-302`, add `AIB-120` as **recommended** prerequisite for `AIB-302` so learners understand relational metadata filtering, hybrid search (BM25 + vector), and indexing tradeoffs before building RAG.

4. **Inference & Serving Engineering (`AIB-304`) Prerequisite Tightening**:
   - *Finding*: `AIB-304` requires `AIB-301` and `AIB-202`. Adding `AIB-203` (Transformers & LLM Foundations) as **recommended** ensures learners understand KV-cache memory growth with sequence length before sizing VRAM budgets.

5. **Eliminating Redundancy Between `AIB-100`, `AIB-102`, and `AIB-401`**:
   - **Virtual environments**: `AIB-100` teaches *workstation hygiene* (`venv`, `uv sync`, never `sudo pip install` into system Python); `AIB-102` builds on that with *package architecture, `pytest`, Ruff, `pydantic-settings`, and structured logging*.
   - **Docker**: `AIB-100` teaches *mental model & running/inspecting local containers (`docker ps`, `logs`, ports, volumes)*; `AIB-401` teaches *authoring multi-stage Dockerfiles, CI/CD registries, Prometheus/OpenTelemetry, and drift monitoring*.
   - **Secrets & Security**: `AIB-100` covers `.env` + `.gitignore` + `chmod 600`; `AIB-402` covers LLM-specific threat modeling (prompt injection, tool sandboxing, PII redaction, SSRF).

---

## 2. Proposed Course Sequence & Prerequisite Matrix

| Semester | Code | Course | Required Prereqs | Recommended Prereqs | Core Engineering Focus |
|---|---|---|---|---|---|
| 1 | `AIB-100` | Linux Environment for AI Engineering | — | — | Workstation shell, paths, `.env`/Git safety, perms/pipes, `venv`/`uv`, CPU vs GPU mental model, Docker/Ollama/DB overview, triage |
| 1 | `AIB-101` | Python Fundamentals | `AIB-100` | — | Data structures, control flow, files, JSON, CLI scripts |
| 1 | `AIB-102` | Professional Python | `AIB-101` | — | Type hints, Pydantic, `pytest`, structured logging, packaging (`pyproject.toml`) |
| 1 | `AIB-110` | Linear Algebra & Calculus for AI | — | `AIB-101` | Vectors, cosine similarity, matrix shapes, gradients & chain rule |
| 2 | `AIB-111` | Probability & Statistics | `AIB-110` | `AIB-101` | Distributions, Bayes, calibration, confidence intervals, evaluation |
| 2 | `AIB-120` | Data Engineering | `AIB-102` | `AIB-100` | ETL pipelines, Parquet, PostgreSQL, `pgvector` indexing, Redis caching |
| 2 | `AIB-201` | Machine Learning | `AIB-111`, `AIB-120` | — | Tabular baselines, cross-validation, bias/variance, precision/recall/PR-AUC |
| 2 | `AIB-202` | Deep Learning with PyTorch | `AIB-201`, `AIB-110` *(proposal)* | — | Tensors, autograd, GPU batching, training loops, mixed precision |
| 3 | `AIB-203` | Transformers & LLM Foundations | `AIB-202` | — | BPE tokenization, self-attention, positional encodings, decoding parameters |
| 3 | `AIB-301` | FastAPI Backend Engineering | `AIB-102` | `AIB-100` | Async I/O, Pydantic contracts, SSE streaming, timeouts, retries, healthchecks |
| 3 | `AIB-302` | LLM Applications & RAG | `AIB-301` | `AIB-203`, `AIB-120` | Chunking tradeoffs, hybrid retrieval, citation grounding, RAG evals |
| 4 | `AIB-303` | AI Agents & MCP | `AIB-302` | — | ReAct/tool loops, Model Context Protocol, allowlists, trace replay |
| 4 | `AIB-304` | Model Serving & Inference Engineering | `AIB-301`, `AIB-202` | `AIB-203` | vLLM/Ollama serving, KV-cache & VRAM budgets, quantization, batching |
| 4 | `AIB-401` | MLOps | `AIB-301` | `AIB-100` | Multi-stage Docker, GitHub Actions CI, OpenTelemetry, drift alerts |
| 4 | `AIB-402` | AI Security & Ethics | `AIB-302` | `AIB-303` | Prompt injection defense, tool sandboxing, PII/secret scrubbing |
| 4 | `AIB-490` | AI Backend Capstone | `AIB-302`, `AIB-401` | `AIB-303`, `AIB-402` | End-to-end evaluated AI backend service with runbook & CI |

---

## 3. Implementation Decision for Stage 3

- **Immediate Application in Stage 3**:
  - Update `src/data/curriculum.ts` with the enriched 6-module `AIB-100` structure and refined recommended prerequisites (`AIB-120` → `AIB-302`, `AIB-203` → `AIB-304`, `AIB-100` → `AIB-120`) while keeping existing Stage 2 prerequisite tests (`AIB-100` → `AIB-101` → `AIB-102`) cleanly passing.
  - Deliver all 6 lessons of `AIB-100` at `approved` / `published` quality with clear `Core`, `Practice`, and collapsible `Enrichment` tiers so beginners never feel overwhelmed.
