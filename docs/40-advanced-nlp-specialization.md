# 40 — Advanced NLP & Arabic Language Intelligence Specialization

**Track Code:** `TRACK-NLP-AR` (`NLP-A` through `NLP-F`)  
**Placement:** Optional **Advanced Specialization Track** under `/tracks/advanced-nlp` and the `Advanced Tracks` tab in `/learn` (M5).  
**Prerequisites:** `AIB-120` (Data Engineering & basic text cleaning) and `AIB-203` (NLP, Transformers, BPE, Mini-GPT, AraBERT & LoRA).

---

## 1. Non-Duplication Contract with `AIB-203`

To prevent bloat and maintain sharp pedagogical boundaries:
- **`AIB-203` owns foundations:** BoW/TF-IDF, Word2Vec, standard BPE mechanics, Scaled Dot-Product Attention, Pre-Norm Transformer blocks, Mini-GPT, basic AraBERT sentiment fine-tuning, and introductory LoRA/QLoRA.
- **`TRACK-NLP-AR` owns deep linguistic engineering & production Arabic/multilingual NLP:** Unicode/orthographic normalization edge cases, morphological complexity, dialectal variation & code-switching, tokenizer fertility cost engineering, Arabic/bilingual retrieval & reranking, Arabic NER/QA/summarization/hallucination evaluation, and production Arabic NLP service architecture.

Every `NLP-*` module explicitly links back to the corresponding `AIB-203` foundation lesson rather than re-teaching Transformer matrix equations.

---

## 2. Specialization Module Architecture (`NLP-A` — `NLP-F`)

### `NLP-A` — Classical to Neural NLP Engineering & Representation Diagnostics
- **Focus:** When classical sparse/subword baselines (char/word TF-IDF, BM25+, FastText subword vectors) beat or complement neural encoders in latency, cost, and rare-entity recall; representational geometry (anisotropy, whitening, cosine collapse in multilingual embeddings).
- **Interactive Lab:** Representation & Error-Slice Diagnostic Lab (comparing sparse vs dense failures on Arabic named entities, technical codes, and negated queries).
- **Assessment:** 4 applied/architectural checkpoints with misconception diagnostics (e.g., assuming larger dense models always outperform BM25 on exact product/legal IDs).

### `NLP-B` — Arabic Linguistic Engineering: Unicode, Orthography, Morphology & Dialects
- **Focus:**
  - **Unicode traps:** Arabic Presentation Forms, Zero-Width Joiner/Non-Joiner (`ZWJ`/`ZWNJ`), Tatweel (`ـ`), mixed RTL/LTR directional markers (`RLM`/`LRM`), Arabic-Indic vs Western digits (`٠١٢٣` vs `0123`).
  - **Orthographic normalization tradeoffs:** Alef variants (`أ إ آ ا`), Teh Marbuta vs Heh (`ة` vs `ه` — when normalizing destroys meaning like `مدرسة` vs `مدرسه`!), Alef Maksura vs Yeh (`ى` vs `ي`), and diacritics (`تشكيل`) removal vs preservation for disambiguation and TTS/legal domains.
  - **Morphology & clitics:** Proclitics (`و ف ب ك ل ال`), enclitics (`ها هم كم نا`), templatic root-pattern morphology, and why whitespace tokenization explodes OOV rates in Arabic compared to English.
  - **MSA vs Dialects & Code-Switching:** Gulf, Levantine, Egyptian, Maghrebi lexical/syntactic shifts and Arabizi / Arabic-English code-switching in real customer support and social text.
- **Interactive Lab (Pyodide + Studio Visualizer):** **Arabic Text Normalization & Clitic Inspector** — toggle normalization flags live, inspect Unicode code points, see reversible vs destructive collisions, and run deterministic unit tests on Arabic edge cases.

### `NLP-C` — Tokenization Economics, Fertility & Long-Context Engineering for Arabic
- **Focus:**
  - Measuring **tokenizer fertility** (tokens per word / tokens per 1,000 characters) across English vs Arabic MSA vs Arabic dialects on BPE, Unigram/SentencePiece, and WordPiece tokenizers.
  - Direct engineering consequences: **2×–4× higher API cost**, faster **KV-Cache VRAM exhaustion**, shorter effective context window, and degraded few-shot capacity on Arabic prompts.
  - Mitigation engineering: vocabulary extension/continued pretraining tradeoffs, prompt compression, structured schema key naming, and chunk sizing by **token budget** (never raw character count alone).
- **Interactive Lab:** **AR/EN Tokenizer Fertility & Context Cost Comparator** (extending `token-attention-lens` + `vram-kv-cache-lab` with Arabic MSA/Dialect/Code-Switched corpora).

### `NLP-D` — Task-Specific Modern NLP Pipelines (NER, Classification, QA, Summarization & Information Extraction)
- **Focus:**
  - Encoder fine-tuning (`AraBERTv2`, `MARBERTv2`, `CAMeLBERT`, `XLM-RoBERTa`) vs Instruction-tuned Decoder LLMs vs LoRA adapters — quantitative cost/latency/accuracy decision matrix.
  - **Arabic NER & Sequence Labeling:** Subword-to-word BIO alignment bugs (`-100` label masking), entity boundary drift across clitics (`بالقاهرة` -> `بـ` + `القاهرة`), span-level F1 (`seqeval`).
  - **Structured Information Extraction:** Constrained JSON / Pydantic decoding, abstain/null schemas for missing fields, and confidence calibration.
  - **Extractive vs Abstractive QA & Summarization:** Detecting Arabic factual drift, entity substitution, and number/date hallucination.
- **Interactive Lab:** BIO Subword Alignment Debugger & Schema Extraction Error Audit.

### `NLP-E` — Multilingual & Arabic Hybrid Retrieval, Reranking & Evaluation Science
- **Focus:**
  - Why naive dense-only multilingual retrieval fails on Arabic morphology, diacritized vs undiacritized queries, and cross-lingual (Arabic query → English technical doc) search.
  - Arabic-aware BM25 analyzers (light stemming vs root over-stemming) fused via Reciprocal Rank Fusion (RRF) with multilingual embeddings (`multilingual-e5`, `bge-m3`) and cross-encoder rerankers.
  - **Evaluation beyond accuracy:** Macro-F1 vs Micro-F1 under severe class imbalance, Exact Match / Token F1 with Arabic normalization rules, `Recall@k` / `MRR` / `nDCG@k`, Faithfulness & Citation Precision, and **error slicing** (MSA vs dialect, short vs long queries, negated vs affirmative, code-switched).
- **Interactive Lab:** Arabic/Cross-Lingual Hybrid Search & Error-Slice Evaluator.

### `NLP-F` — Production Arabic NLP Engineering & Specialization Capstone
- **Focus:** End-to-end production architecture: latency/throughput budgeting (CPU ONNX INT8 encoders vs GPU vLLM decoders), batching & caching normalized queries, PII redaction for Arabic names/IDs/phones, drift detection on dialect shifts, and regression CI gates.
- **Capstone Project (`nlp-ar-intelligence-service`):**
  - Build a documented, reproducible **Arabic & Bilingual Language Intelligence Pipeline** (choosing one of two applied tracks: *Bilingual Technical Support Triage + Arabic NER/Extraction* OR *Cross-Lingual Arabic/English Technical Knowledge Retrieval + Reranker + Error-Slice Eval*).
  - **Mandatory Deliverables & Rubric (GitHub Verifiable):**
    1. Clean Unicode/Arabic preprocessing module with explicit reversible-vs-destructive policy tests (`pytest`).
    2. Quantitative comparison of at least 3 modeling tiers (Classical Sparse Baseline vs Arabic Encoder Fine-Tune / Hybrid vs LLM Structured Extraction) with latency, token fertility, and Macro-F1 / nDCG@k table.
    3. Error-slice analysis report covering MSA, dialectal/noisy input, code-switching, and negation failures.
    4. Model Card + known linguistic limitations + reproducible evaluation script.

---

## 3. Data & UI Integration Plan (M5)

- Add optional `track: 'core' | 'advanced_nlp'` metadata to `Course` (`src/types/academy.ts`) so `NLP-A`–`NLP-F` never distort core 16-course semester percentages while still sharing `MasteryEngine`, `FsrsEngine`, `SkillGraph`, `ContentValidator`, and **404 Found AI**'s local curriculum retriever.
- Add dedicated route `/tracks/advanced-nlp` and an `Advanced Tracks` section inside `/learn`.
- Index all `NLP-A`–`NLP-F` lessons in **404 Found AI**'s local retriever (M3/M5) so students can ask deep Arabic NLP questions grounded directly in track modules.
