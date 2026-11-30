# 39 — Full 16-Course Curriculum Completion Map

**Primary Reference:** `AI-Backend-Engineering-Python-Curriculum-1.pdf` (Version 1.0, November 2026 — 148 pages, 12 PLOs, 4 Semesters, 16 Courses, 7 Appendices).  
**Pedagogical Philosophy:** The attached PDF is our verified baseline floor, **not** our ceiling. Every course preserves and traces all official PDF objectives and projects while adding interactive visualizers, OS-adaptive Linux/Windows/WSL2 equivalents where relevant, production failure modes, 3-tier Socratic hints, misconception diagnostics, and FSRS-tracked checkpoints.

---

## 1. Program Learning Outcomes (`PLO1` – `PLO12`) Coverage

| PLO | Program Competency (Official PDF) | Primary Courses |
| :--- | :--- | :--- |
| **PLO1** | Linux, Git, SSH, venv/uv, Docker & modern Python engineering | `AIB-100`, `AIB-101`, `AIB-102` |
| **PLO2** | Linear algebra, calculus, probability & statistics for ML/DL | `AIB-110`, `AIB-111` |
| **PLO3** | Reproducible ETL, SQL/Parquet & Arabic/English text preprocessing | `AIB-120` |
| **PLO4** | Classical ML modeling, validation, leakage prevention & calibration | `AIB-201` |
| **PLO5** | PyTorch deep learning, autograd, CNN/RNN/Attention & transfer learning | `AIB-202` |
| **PLO6** | NLP, BPE tokenization, Transformers, Mini-GPT, fine-tuning & LoRA/QLoRA | `AIB-203` *(+ Advanced NLP Track)* |
| **PLO7** | Async production backend APIs with FastAPI, SQLAlchemy 2.0, JWT & SSE | `AIB-301` |
| **PLO8** | Grounded LLM applications, hybrid RAG (pgvector + BM25 + RRF) & golden evals | `AIB-302` |
| **PLO9** | Safe tool-using AI Agents, HITL approvals & MCP servers | `AIB-303` |
| **PLO10** | Inference optimization, ONNX, vLLM PagedAttention, VRAM/KV-cache sizing | `AIB-304` |
| **PLO11** | MLOps, MLflow, DVC, CI/CD eval gates, Prometheus/Grafana & drift alerts | `AIB-401` |
| **PLO12** | OWASP LLM Top 10 security, prompt-injection defense, privacy & Capstone | `AIB-402`, `AIB-490` |

---

## 2. Explicit 5-State Course Release Lifecycle (`ADR-004`)

Every course in `src/data/curriculum.ts` will carry an explicit `releaseStatus`:
- **`catalog_only`**: Syllabus overview, official PDF metadata, prerequisites, and planned milestone are visible; **0% counted toward learner completion**.
- **`draft`**: Authoring in progress; hidden from completion calculations and surfaced only in Author Studio.
- **`in_review`**: Passes `content:validate`; undergoing technical & bilingual accuracy audit.
- **`approved`**: Ready for learner release; passes all schema, misconception, reference, and E2E checks.
- **`published`**: Live to all learners and counted in academy mastery & FSRS tracking.

---

## 3. Master 16-Course Inventory & Completion Matrix

### Semester 1 — Foundations (14 Credits)

| Code | Course Title | PDF Scope (Cr / Wks / Prereq) | Current Repo State | Target Release & Deepening Plan | Official PDF Project |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AIB-100** | Linux & Windows/WSL2 AI Workstation | 2 cr · 2 wks · None *(MIT Missing Semester)* | **Published** (6 lessons, 4 terminal labs, 17+ Qs, OS-adaptive, project) | **Published** — Maintain & link `scripts/check_env.py` PDF checklist | `scripts/check_env.py` + AI Service Scaffold |
| **AIB-101** | Python (1) Fundamentals | 4 cr · 6 wks · `AIB-100` *(MIT 6.100L / CS50P)* | **Published** (2 lessons, Pyodide challenge, project) | **M4 Deepening** — Expand with AR/EN CLI Text Analyzer lab + additional checkpoints | CLI Text Analyzer (AR/EN stats + JSON + 5 pytest) |
| **AIB-102** | Python (2) Professional | 4 cr · 6 wks · `AIB-101` *(MIT 6.102 / CS41)* | **Published** (2 lessons, Pyodide challenge, project) | **M4 Deepening** — Add `asyncio` + `Semaphore` concurrency & `llmkit` patterns | `llmkit` Async LLM Client (retry, Semaphore, JSONL, 80% tests) |
| **AIB-110** | Linear Algebra & Calculus | 4 cr · 8 wks · HS Math *(MIT 18.06 / 18.01-02)* | **Published** (2 lessons, Cosine Pyodide + Simulators, project) | **M4 Deepening** — Add SVD/LoRA rank intuition & numerical gradient check | Vector/Tensor & Gradient Verification Lab |

### Semester 2 — Data, ML & Deep Learning (14 Credits)

| Code | Course Title | PDF Scope (Cr / Wks / Prereq) | Current Repo State | Target Release & Deepening Plan | Official PDF Project |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AIB-111** | Probability & Statistics | 3 cr · 6 wks · `AIB-110` *(Harvard Stat 110 / MIT 6.041)* | `catalog_only` | **M4 Wave 1** — Bayes/Naive Bayes, MLE/MAP → MSE & Cross-Entropy, Softmax Temperature, KL Divergence, Perplexity, Bootstrap CI (Pyodide labs + viz) | Statistical Model Comparison & Bootstrap CI Lab |
| **AIB-120** | Data Engineering | 3 cr · 6 wks · `AIB-102` *(Harvard CS109 / UMich DS)* | `catalog_only` | **M4 Wave 1** — NumPy vectorization, Pandas, EDA, PostgreSQL/Parquet, **Arabic text preprocessing**, anti-leakage splits, DVC & HF Datasets | Reproducible `scripts/prepare.py` Parquet + EDA + DVC Pipeline |
| **AIB-201** | Machine Learning | 4 cr · 10 wks · `AIB-111`, `AIB-120` *(Stanford CS229 / MIT 6.390)* | `catalog_only` | **M4 Wave 2** — ERM, Linear/Logistic, Bias-Variance/L1-L2/CV, PR-AUC vs ROC-AUC, Trees/RF/GB, K-Means/PCA, ColumnTransformer, safetensors vs pickle | End-to-End Churn Prediction (4 models + CI + ≥80% recall threshold) |
| **AIB-202** | Deep Learning with PyTorch | 4 cr · 10 wks · `AIB-201` *(EECS 498 / CS231n / Karpathy)* | `catalog_only` | **M4 Wave 2** — Micro-autograd from scratch, Tensor/GPU lifecycle, `nn.Module`/DataLoader, AdamW/Cosine, LayerNorm/BatchNorm/Dropout, bf16/safetensors, CNN, RNN/LSTM → Attention, Transfer Learning | Image Classifier (MLP vs CNN vs ResNet Transfer + Report) |

### Semester 3 — Transformers, Backend & RAG (12 Credits)

| Code | Course Title | PDF Scope (Cr / Wks / Prereq) | Current Repo State | Target Release & Deepening Plan | Official PDF Project |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AIB-203** | NLP, Transformers & LLMs | 4 cr · 10 wks · `AIB-202` *(Stanford CS224n / CS336 / Oxford Deep NLP)* | `catalog_only` | **M4 Wave 3** — BoW/TF-IDF/Word2Vec, BPE & Arabic token inflation (embedded `token-attention-lens`), Causal Self-Attention, Pre-Norm Transformer, Mini-GPT, Pretraining/SFT/DPO/Scaling Laws, KV Cache, HF + AraBERT fine-tune, LoRA/QLoRA 4-bit, LLM Eval. **Gateway prerequisite to M5 Advanced NLP Track.** | Arabic Char Mini-GPT + AraBERT vs TF-IDF + LoRA JSON Fine-Tune |
| **AIB-301** | Backend Engineering with FastAPI | 4 cr · 8 wks · `AIB-102` *(CS50W + FastAPI Docs)* | **Published** (2 lessons, Async Simulator, Incident Triage, project) | **Published** — Deepen async SQLAlchemy 2.0 + Alembic + JWT/Argon2id + Rate Limiting notes in M6 | Production Document API (async DB, auth, SSE, pytest-asyncio) |
| **AIB-302** | LLM Applications & RAG | 4 cr · 10 wks · `AIB-203`, `AIB-301` *(CS224n + Full Stack LLM)* | **Published** (2 lessons, RAG Playground + Vector 2D Sim, Pyodide chunker, project) | **Published** — Link directly to 60-Q Golden Set Evaluation protocol (`Recall@k`, MRR, Faithfulness) | "Ask Your Docs" Hybrid RAG + 60-Q Golden Evaluation |

### Semester 4 — Production Engineering & Capstone (17 Credits)

| Code | Course Title | PDF Scope (Cr / Wks / Prereq) | Current Repo State | Target Release & Deepening Plan | Official PDF Project |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AIB-303** | AI Agents & Multi-Agent | 3 cr · 8 wks · `AIB-302` *(UC Berkeley CS294/194-196)* | `catalog_only` *(interactive `agent-loop` lab exists)* | **M6 Wave 1** — Workflows vs Agents, safe AST-tool loop, HITL resume checkpoints, ReAct/Plan-and-Execute, Orchestrator-Workers, **FastMCP Server**, Tracing/Budgets/Indirect injection | Company Docs Research Agent + HITL + MCP + 20 Security/Eval Tests |
| **AIB-304** | Model Serving & Inference | 3 cr · 6 wks · `AIB-302` *(Stanford CS329S / CMU 17-445)* | `catalog_only` *(interactive `vram-kv-cache-lab` exists)* | **M6 Wave 1** — TTFT/TPOT/p95, FastAPI `to_thread` + MicroBatcher, ONNX INT8, vLLM Continuous Batching & PagedAttention, Ollama/llama.cpp VRAM math, Locust/Canary/Shadow/Rollback | Benchmarked Embeddings + LLM Inference Service |
| **AIB-401** | MLOps & Production Ops | 3 cr · 8 wks · `AIB-304` *(CMU 17-445 / FSDL)* | `catalog_only` | **M6 Wave 2** — MLflow, DVC `dvc.yaml`, CPU/GPU Docker with `uv`, systemd + Nginx (`proxy_buffering off` for SSE) + Certbot/UFW, GitHub Actions CI/CD Eval Gate, Prometheus/Grafana, Data/Concept/Prediction Drift | Deployed "Ask Your Docs" on Linux VPS + CI/CD + 5-Fault Runbook |
| **AIB-402** | AI Security & Ethics | 2 cr · 4 wks · `AIB-302` *(OWASP LLM Top 10 / NIST AI RMF)* | `catalog_only` | **M6 Wave 2** — OWASP LLM Top 10, Direct/Indirect Prompt Injection + `<document>` isolation, Safe HTML/SQL/PII/Multi-tenant boundaries, Fairness metrics, Model Cards/Datasheets/EU AI Act, Red Teaming | 40-Test OWASP Red Team Report + Mitigations + Model Card |
| **AIB-490** | Capstone Project | 6 cr · 10–12 wks · All Courses | `catalog_only` | **M6 Wave 3** — 5 Official Capstone Tracks (Enterprise Knowledge Platform, Multi-Agent Research, Voice Backend, Document Intelligence, Fine-tuned Arabic Model on vLLM), 6-phase workspace & weighted defense rubric | Production AI System + Defense + GitHub Verification |

---

## 4. Integration of the 7 Official PDF Appendices (pp. 142–147)

The 7 appendices from the PDF will be surfaced cleanly as searchable reference modules inside the academy and indexed by **404 Found AI**'s local curriculum retriever (M3):
1. **Books & University Lectures** (cited inside lesson `references[]`)
2. **Official Primary Documentation Links** (Python, PyTorch, Hugging Face, FastAPI, pgvector, vLLM, OWASP)
3. **Bilingual Engineering Glossary** (searchable via `⌘K` Command Palette & Reference Hub)
4. **Daily Linux AI Cheatsheet** (paired with Windows PowerShell/WSL2 equivalents in `commandTranslator.ts`)
5. **Technical Interview Q&A Bank** (linked to Review / FSRS optional interview mode)
6. **Post-Program Specialization Guidance** (gateway directly into **Advanced NLP & Arabic Language Intelligence** in M5)
