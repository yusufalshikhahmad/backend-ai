import { Lesson } from '../types/academy';

export const M5_ADVANCED_NLP_LESSONS: Record<string, Lesson> = {
  // =========================================================================
  // NLP-A: Modern NLP Foundations & Text Representation Diagnostics
  // =========================================================================
  'nlp-a-sparse-dense-representation-diagnostics': {
    schemaVersion: 3,
    id: 'nlp-a-sparse-dense-representation-diagnostics',
    slug: 'nlp-a-sparse-dense-representation-diagnostics',
    courseCode: 'NLP-A',
    courseSlug: 'nlp-representation-diagnostics',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'تشخيص تمثيلات النص: المتناثر (BM25) مقابل الكثيف (Dense) وظاهرة اللاتناحي (Anisotropy)',
      en: 'Text Representation Diagnostics: Sparse (BM25) vs Dense Vectors & Anisotropy',
    },
    subtitle: {
      ar: 'لماذا تفشل التضمينات الكثيفة وحدها أمام الأكواد الدقيقة؟ وكيف تشخّص تكدس الفضاء الشعاعي في نماذج اللغة؟',
      en: 'Why dense embeddings alone fail on exact identifiers, and how to audit representation anisotropy before shipping.',
    },
    estimatedMinutes: 26,
    prerequisites: [
      { ar: 'إتقان أساسيات المحولات و BPE و AraBERT من AIB-203.', en: 'Transformer, BPE, and AraBERT foundations from AIB-203.' },
      { ar: 'المعالجة المسبقة وتقييم النماذج من AIB-120.', en: 'Data preprocessing and evaluation discipline from AIB-120.' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'تخصص Advanced NLP & Arabic Language Intelligence — وحدة NLP-A (يبني على AIB-203 دون تكرار).',
      en: 'Advanced NLP & Arabic Language Intelligence Specialization — Module NLP-A (builds on AIB-203 without duplication).',
    },
    references: [
      {
        title: { ar: 'معيار BEIR لتقييم الاسترجاع الصفري (BM25 مقابل Dense)', en: 'BEIR: Heterogeneous Benchmark for Zero-shot IR' },
        url: 'https://arxiv.org/abs/2104.08663',
        publisher: 'NeurIPS',
      },
      {
        title: { ar: 'دراسة Ethayarajh (EMNLP 2019) حول اللاتناحي في تمثيلات المحولات', en: 'How Contextual are Contextualized Word Representations? (Ethayarajh, EMNLP 2019)' },
        url: 'https://aclanthology.org/D19-1006/',
        publisher: 'ACL Anthology',
      },
    ],
    nextLessonSlug: 'nlp-b-unicode-orthography-morphology-dialects',
    nextLabSlug: 'arabic-nlp-studio',
    blocks: [
      {
        id: 'bnlpa-outcome',
        type: 'outcome',
        title: { ar: 'أهداف التشخيص في NLP-A', en: 'NLP-A Diagnostic Outcomes' },
        items: [
          {
            ar: 'التفريق العملي بين التمثيل المتناثر المعجمي (TF-IDF / BM25) والتمثيل الكثيف الدلالي (Contrastive Dense Embeddings).',
            en: 'Distinguish sparse lexical representations (TF-IDF/BM25) from contrastively trained dense embeddings.',
          },
          {
            ar: 'تشخيص ظاهرة اللاتناحي (Anisotropy / Narrow-Cone Collapse) عند استخدام طبقات Transformer خام للاسترجاع.',
            en: 'Diagnose representation anisotropy (narrow-cone collapse) when pooling raw non-contrastive transformer layers.',
          },
          {
            ar: 'تصميم خريطة أخطاء مبدئية (Failure Modes) تفصل بين فشل التمثيل وفشل الاستدلال.',
            en: 'Build a failure taxonomy separating representation collapse from downstream reasoning errors.',
          },
        ],
      },
      {
        id: 'bnlpa-callout-contract',
        type: 'callout',
        calloutTone: 'info',
        title: { ar: 'عقد عدم التكرار مع AIB-203', en: 'Non-Duplication Boundary with AIB-203' },
        body: {
          ar: 'تعلّمت في AIB-203 كيف يعمل Scaled Dot-Product Attention و BPE و Mini-GPT. هنا في مسار التخصص ننتقل مباشرة إلى الهندسة التشخيصية والإنتاجية للغة العربية: لماذا ينهار الفضاء الشعاعي؟ وكيف نقيس التمثيلات على شرائح أخطاء حقيقية؟',
          en: 'AIB-203 already covered Scaled Dot-Product Attention, standard BPE, and Mini-GPT. This specialization moves straight into production NLP diagnostics and deep Arabic language engineering.',
        },
      },
      {
        id: 'bnlpa-text-sparse-dense',
        type: 'text',
        title: { ar: '١. متى ينتصر BM25 ومتى ينتصر Dense Embedding؟', en: '1. Where BM25 Wins vs Where Dense Embeddings Win' },
        body: {
          ar: 'التمثيل المتناثر (BM25) يحتفظ بهوية كل مصطلح بدقة 100% داخل فهرس مقلوب، لذا يتفوق دوماً في رموز الأخطاء الدقيقة (مثل ERR-503 و MODEL_PORT)، أرقام القوانين، والأسماء النادرة خارج التوزيع. في المقابل، تضغط التضمينات الكثيفة (Dense Bi-Encoders) الجملة في متجه 768–1024 بُعداً فتربط الترادف واللهجات (مثل "السيرفر عم يعلق" ↔ "ارتفاع زمن الاستجابة"). استبدال BM25 بالتضمينات الكثيفة وحدها خطأ معماري متكرر في الإنتاج.',
          en: 'Sparse BM25 preserves exact lexical identity inside an inverted index, dominating on error codes (ERR-503, MODEL_PORT), statutory numbers, and rare out-of-distribution names. Dense bi-encoders compress meaning into 768–1024 dimensions, bridging synonyms and dialects ("عم يعلق" ↔ "latency spike"). Dropping BM25 for dense-only retrieval creates blind spots on exact identifiers.',
        },
      },
      {
        id: 'bnlpa-code-anisotropy',
        type: 'code',
        language: 'python',
        title: { ar: 'تشخيص اللاتناحي (Anisotropy) على أزواج جمل عربية عشوائية', en: 'Auditing Anisotropy on Random Unrelated Arabic Pairs' },
        code: `import numpy as np

def audit_anisotropy(embeddings: np.ndarray, seed: int = 42) -> dict:
    """Measure average cosine similarity between random unrelated vectors."""
    rng = np.random.default_rng(seed)
    normed = embeddings / np.linalg.norm(embeddings, axis=1, keepdims=True)
    idx_a = rng.integers(0, len(normed), size=500)
    idx_b = rng.integers(0, len(normed), size=500)
    mask = idx_a != idx_b
    cos = np.sum(normed[idx_a[mask]] * normed[idx_b[mask]], axis=1)
    return {
        "random_pair_mean_cosine": float(np.mean(cos)),
        "p95_random_cosine": float(np.percentile(cos, 95)),
        # Raw BERT/AraBERT often scores > 0.75 (narrow cone!).
        # Contrastive E5/BGE-M3 models keep random pairs spread cleanly.
        "anisotropy_warning": bool(np.mean(cos) > 0.65),
    }`,
      },
      {
        id: 'bnlpa-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: فجوة BM25 مقابل المتجهات الكثيفة', en: 'Check 1: Sparse BM25 vs Dense Identifiers' },
        quizQuestionId: 'q-nlpa-bm25-vs-dense-ids',
      },
      {
        id: 'bnlpa-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: تشخيص اللاتناحي (Anisotropy)', en: 'Check 2: Representation Anisotropy Audit' },
        quizQuestionId: 'q-nlpa-anisotropy-error-slices',
      },
      {
        id: 'bnlpa-source',
        type: 'source',
        title: { ar: 'توثيق المصادر العلمية لـ NLP-A', en: 'NLP-A Source Attribution' },
        body: {
          ar: 'مبني على نتائج معيار BEIR (NeurIPS 2021) ودراسة Ethayarajh (EMNLP 2019) حول سياقية ولا تناحي تمثيلات المحولات.',
          en: 'Grounded in BEIR (NeurIPS 2021) and Ethayarajh (EMNLP 2019) on contextualized transformer anisotropy.',
        },
      },
    ],
  },

  // =========================================================================
  // NLP-B: Arabic Language Engineering — Unicode, Orthography, Morphology & Dialects
  // =========================================================================
  'nlp-b-unicode-orthography-morphology-dialects': {
    schemaVersion: 3,
    id: 'nlp-b-unicode-orthography-morphology-dialects',
    slug: 'nlp-b-unicode-orthography-morphology-dialects',
    courseCode: 'NLP-B',
    courseSlug: 'arabic-unicode-morphology-dialects',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'هندسة اللغة العربية: Unicode، أشكال العرض، التطبيع المزدوج، الزوائد الصرفية واللهجات',
      en: 'Arabic Language Engineering: Unicode Hygiene, Dual Normalization, Clitics & Dialects',
    },
    subtitle: {
      ar: 'تجاوز التطبيع الأعمى: كيف تحل أعطال PDF/OCR وتمنع تصادم (مدرسة/مدرسه) و(على/علي) وتتعامل مع الزوائد اللصيقة؟',
      en: 'Beyond blind regex: fix PDF Presentation Forms, prevent (مدرسة/مدرسه) and (على/علي) collisions, and handle clitics and code-switching.',
    },
    estimatedMinutes: 30,
    prerequisites: [
      { ar: 'وحدة NLP-A: تشخيص تمثيلات النص.', en: 'Module NLP-A: Text Representation Diagnostics.' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'تخصص Advanced NLP & Arabic Language Intelligence — وحدة NLP-B (معيار Unicode TR15 وكتاب Nizar Habash و CAMeL Tools).',
      en: 'Advanced NLP & Arabic Language Intelligence — Module NLP-B (Unicode TR15, Nizar Habash, CAMeL Tools).',
    },
    references: [
      {
        title: { ar: 'معيار Unicode TR15: أشكال التطبيع NFKC', en: 'Unicode Standard Annex #15 (NFKC)' },
        url: 'https://unicode.org/reports/tr15/',
        publisher: 'Unicode Consortium',
      },
      {
        title: { ar: 'أدوات CAMeL Tools لمعالجة اللغة العربية (NYU Abu Dhabi)', en: 'CAMeL Tools: Open Source Arabic NLP Toolkit' },
        url: 'https://aclanthology.org/2020.lrec-1.868/',
        publisher: 'LREC / ACL Anthology',
      },
    ],
    nextLessonSlug: 'nlp-c-fertility-context-cost-engineering',
    nextLabSlug: 'arabic-nlp-studio',
    blocks: [
      {
        id: 'bnlpb-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات هندسة النص العربي في NLP-B', en: 'NLP-B Arabic Text Engineering Outcomes' },
        items: [
          {
            ar: 'تشخيص وإصلاح أشكال عرض PDF/OCR (Presentation Forms U+FB50–FEFF) ومحارف التحكم الخفية (BiDi/ZWJ) والتطويل (U+0640) عبر NFKC.',
            en: 'Detect and normalize PDF Presentation Forms (U+FB50–FEFF), hidden BiDi controls, and Tatweel (U+0640) via NFKC.',
          },
          {
            ar: 'تطبيق معمارية التمثيل المزدوج (Dual Representation) للتمييز بين التنظيف الآمن والتطبيع الهدّام (ة→ه، ى→ي، حذف التشكيل).',
            en: 'Apply Dual Representation architecture separating lossless hygiene from destructive folding (ة→ه, ى→ي, diacritic removal).',
          },
          {
            ar: 'تحليل الزوائد اللصيقة (Proclitics + Stem + Enclitics) وفهم أثر اللهجات والخلط اللغوي (Code-Switching) على الاسترجاع والتصنيف.',
            en: 'Analyze Arabic clitics (proclitics + stem + enclitics) and handle dialectal and code-switched production traffic.',
          },
        ],
      },
      {
        id: 'bnlpb-text-unicode',
        type: 'text',
        title: { ar: '١. الفخاخ الصامتة في Unicode العربي وملفات PDF/OCR', en: '1. Silent Arabic Unicode Traps in PDFs & OCR' },
        body: {
          ar: 'كثير من المستندات العربية المسحوبة من PDF تحتوي "أشكال عرض" (Arabic Presentation Forms مثل U+FCCC لكلمة "محمد" أو U+FEFB لـ "لا") تبدو للعين مطابقة تماماً للحروف العادية، لكنها تفشل في المطابقة وتضاعف التوكنات! كذلك يسبّب التطويل (Kashida U+0640) والأرقام الهندية (٠–٩) ومحارف BiDi الخفية أخطاء فهرسة و Regex صامتة. الحل الأول دائماً هو unicodedata.normalize("NFKC", text) + حذف التطويل + توحيد الأرقام عند استخراج الرموز والمعرّفات.',
          en: 'Legacy Arabic PDFs frequently emit Arabic Presentation Forms (e.g., U+FCCC, U+FEFB) that look identical on screen yet fail exact string matching and shatter subword vocabularies. Tatweel (U+0640), Arabic-Indic digits (٠–٩), and invisible BiDi controls add further silent bugs. Always start with NFKC normalization, Tatweel stripping, and deliberate digit handling.',
        },
      },
      {
        id: 'bnlpb-code-dual',
        type: 'code',
        language: 'python',
        title: { ar: 'معمارية التمثيل المزدوج (Dual Representation) في بايثون', en: 'Dual Representation Arabic Pipeline in Python' },
        code: `import re
import unicodedata

DIACRITICS_RE = re.compile(r"[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]")
ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789")

def canonical_display_and_ner(text: str) -> str:
    """Lossless hygiene: safe for display, citations, and NER."""
    text = unicodedata.normalize("NFKC", text)
    text = text.replace("\\u0640", "")  # Strip Tatweel (Kashida)
    return text.translate(ARABIC_DIGITS)

def search_index_key(text: str, aggressive: bool = False) -> str:
    """Secondary search key ONLY — never overwrite raw display/NER text."""
    s = canonical_display_and_ner(text)
    s = DIACRITICS_RE.sub("", s)
    s = re.sub(r"[أإآٱ]", "ا", s)
    if aggressive:
        # Warning: collides (مدرسة/مدرسه) and (على/علي)! Use only for recall key.
        s = s.replace("ة", "ه").replace("ى", "ي")
    return s`,
      },
      {
        id: 'bnlpb-callout-clitics',
        type: 'callout',
        calloutTone: 'warning',
        title: { ar: 'لماذا كلمة واحدة بالعربية = جملة كاملة بالإنجليزية؟', en: 'Why One Arabic Whitespace Token Packs Multiple Morphemes' },
        body: {
          ar: 'كلمة مثل "وبالمستشفيات" تجمع أربع وحدات (و + ب + ال + مستشفيات)، و"فسيكتبونها" تجمع (ف + س + يكتبون + ها). هذا التشابك الصرفي (Clitic Attachment) يرفع تنوع المفردات (OOV)، ويفسد حدود كيانات NER (مثل "بالقاهرة")، ويستلزم اختبار مختبر Arabic NLP Studio المرفق مع هذا الدرس.',
          en: 'A single token like "وبالمستشفيات" fuses 4 morphemes (و + ب + ال + مستشفيات), and "فسيكتبونها" packs conjunction + future + verb + object pronoun. Clitic attachment drives vocabulary sparsity and NER boundary bugs ("بالقاهرة"). Practice directly in Arabic NLP Studio.',
        },
      },
      {
        id: 'bnlpb-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: أشكال عرض PDF وتطبيع NFKC', en: 'Check 1: PDF Presentation Forms & NFKC' },
        quizQuestionId: 'q-nlpb-unicode-clitics-oov',
      },
      {
        id: 'bnlpb-matching-2',
        type: 'matching',
        title: { ar: 'تحقق فهم ٢: مطابقة التطبيع الآمن مقابل الهدّام', en: 'Check 2: Safe vs Destructive Normalization Match' },
        quizQuestionId: 'q-nlpb-normalization-tradeoffs',
      },
      {
        id: 'bnlpb-project-link',
        type: 'project_link',
        title: { ar: 'ربط بالمشروع التخصصي: المعلم ١', en: 'Capstone Milestone 1 Link' },
        projectLinkConfig: {
          projectSlug: 'nlp-ar-intelligence-service',
          milestoneId: 'ms-nlp-1',
          rationale: {
            ar: 'طبّق خط Unicode المزدوج واختبارات تصادم التطبيع في المعلم الأول من مشروع التخرج التخصصي.',
            en: 'Apply the dual-representation Unicode pipeline and collision regression tests in Capstone Milestone 1.',
          },
        },
      },
      {
        id: 'bnlpb-source',
        type: 'source',
        title: { ar: 'المصادر المعتمدة لـ NLP-B', en: 'NLP-B Verified Sources' },
        body: {
          ar: 'مستند إلى معيار Unicode TR15 (NFKC)، كتاب Nizar Habash لمعالجة العربية، وتوثيق CAMeL Tools (NYU Abu Dhabi).',
          en: 'Grounded in Unicode TR15 (NFKC), Nizar Habash Arabic NLP, and CAMeL Tools (NYU Abu Dhabi).',
        },
      },
    ],
  },

  // =========================================================================
  // NLP-C: Tokenization Economics, Fertility & Multilingual Context Engineering
  // =========================================================================
  'nlp-c-fertility-context-cost-engineering': {
    schemaVersion: 3,
    id: 'nlp-c-fertility-context-cost-engineering',
    slug: 'nlp-c-fertility-context-cost-engineering',
    courseCode: 'NLP-C',
    courseSlug: 'arabic-tokenization-fertility-economics',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'اقتصاديات التقطيع في العربية: خصوبة التوكنايزر (Fertility)، النافذة الفعلية وذاكرة KV-Cache',
      en: 'Arabic Tokenization Economics: Fertility, Effective Context & KV-Cache Pressure',
    },
    subtitle: {
      ar: 'كيف تحسب ضريبة التوكنات في النماذج متعددة اللغات؟ ولماذا تتضاعف فاتورة العربية 3× دون علم الفريق؟',
      en: 'Quantifying the multilingual tokenization tax: why Arabic billing and KV-cache footprint can triple silently.',
    },
    estimatedMinutes: 25,
    prerequisites: [
      { ar: 'بناء خوارزمية BPE الأساسية من AIB-203 وهندسة Unicode من NLP-B.', en: 'Core BPE mechanics from AIB-203 and Unicode hygiene from NLP-B.' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'تخصص Advanced NLP & Arabic Language Intelligence — وحدة NLP-C (دراسة Petrov et al. NeurIPS 2023).',
      en: 'Advanced NLP & Arabic Language Intelligence — Module NLP-C (Petrov et al., NeurIPS 2023).',
    },
    references: [
      {
        title: { ar: 'دراسة NeurIPS 2023: عدم عدالة التقطيع بين اللغات في LLMs', en: 'Language Model Tokenizers Introduce Unfairness Between Languages (NeurIPS 2023)' },
        url: 'https://arxiv.org/abs/2305.15425',
        publisher: 'NeurIPS 2023',
      },
      {
        title: { ar: 'توثيق Hugging Face Tokenizers', en: 'Hugging Face Tokenizers Docs' },
        url: 'https://huggingface.co/docs/tokenizers/index',
        publisher: 'Hugging Face',
      },
    ],
    nextLessonSlug: 'nlp-d-arabic-ner-bio-extraction-qa',
    nextLabSlug: 'arabic-nlp-studio',
    blocks: [
      {
        id: 'bnlpc-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات هندسة اقتصاديات التقطيع في NLP-C', en: 'NLP-C Tokenization Economics Outcomes' },
        items: [
          {
            ar: 'حساب خصوبة التقطيع (Fertility = Tokens / Words) ومقارنتها بين الفصحى واللهجات والخلط اللغوي والإنجليزية.',
            en: 'Measure tokenizer fertility (Tokens / Words) across MSA, dialects, code-switching, and English baselines.',
          },
          {
            ar: 'تقدير الأثر المباشر لارتفاع الخصوبة على النافذة السياقية الفعلية (Effective Context)، الفوترة، وزمن Prefill / KV-Cache.',
            en: 'Quantify how elevated fertility shrinks effective context windows and inflates API billing and KV-cache VRAM.',
          },
          {
            ar: 'تطبيق تقسيم RAG الموزون بالتوكنات الفعلية وتوجيه المهام الروتينية لـ Encoders عربية مدمجة.',
            en: 'Implement tokenizer-aware RAG chunking and route structured workloads to compact Arabic encoders.',
          },
        ],
      },
      {
        id: 'bnlpc-text-tax',
        type: 'text',
        title: { ar: '١. ضريبة البايتات في UTF-8 وخصوبة التقطيع العربية', en: '1. UTF-8 Byte Fallback & Arabic Fertility Tax' },
        body: {
          ar: 'كل حرف عربي يشغل 2 بايت في UTF-8 مقابل بايت واحد للحرف اللاتيني. في المقطّعات إنجليزية-المركز (32K BPE)، تتفكك الكلمة العربية غير المتكررة إلى بايتات فردية فترتفع الخصوبة إلى 3.5–4.5 توكن/كلمة مقارنة بـ ~1.25 للإنجليزية. النتيجة العملية: نافذة 8,192 توكن تتسع لـ ~6,500 كلمة إنجليزية، لكنها تضيق إلى ~2,000 كلمة عربية فقط، بينما يتضاعف استهلاك KV-Cache وتكلفة الفوترة ثلاث مرات!',
          en: 'Every Arabic letter takes 2 UTF-8 bytes vs 1 byte for ASCII. On English-centric 32K BPE tokenizers, infrequent Arabic words fall back to individual UTF-8 bytes, pushing fertility to 3.5–4.5 tokens/word versus ~1.25 in English. Consequently, an 8,192-token window fits ~6,500 English words but barely ~2,000 Arabic words while tripling KV-cache VRAM and billing.',
        },
      },
      {
        id: 'bnlpc-viz-token',
        type: 'interactive_viz',
        title: { ar: 'عدسة التقطيع والانتباه التفاعلية', en: 'Interactive Token & Attention Lens' },
        interactiveVizConfig: {
          vizId: 'token-attention-lens',
          goal: {
            ar: 'لاحظ كيف يؤثر عدد التوكنات على مصفوفة الانتباه التربيعية O(T²)، ثم افتح تبويب "خصوبة التقطيع" في مختبر Arabic NLP Studio لمقارنة 3 مقطّعات عربية وإنجليزية.',
            en: 'Inspect how sequence length T scales quadratic attention O(T²), then open Tab 2 in Arabic NLP Studio to compare 3 tokenizer profiles.',
          },
        },
      },
      {
        id: 'bnlpc-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: أثر خصوبة التقطيع على السياق و KV-Cache', en: 'Check 1: Fertility Impact on Context & KV-Cache' },
        quizQuestionId: 'q-nlpc-fertility-cost-kv',
      },
      {
        id: 'bnlpc-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: استراتيجيات خفض الهدر التوكني في العربية', en: 'Check 2: Mitigating Arabic Token Waste' },
        quizQuestionId: 'q-nlpc-mitigation-strategies',
      },
      {
        id: 'bnlpc-source',
        type: 'source',
        title: { ar: 'مصادر وحدة NLP-C', en: 'NLP-C References' },
        body: {
          ar: 'مبني على ورقة Petrov et al. (NeurIPS 2023) حول عدم عدالة التقطيع بين اللغات وتوثيق Hugging Face Tokenizers.',
          en: 'Grounded in Petrov et al. (NeurIPS 2023) on cross-lingual tokenizer unfairness and Hugging Face Tokenizers.',
        },
      },
    ],
  },

  // =========================================================================
  // NLP-D: Information Extraction, Arabic NER & Structured Understanding
  // =========================================================================
  'nlp-d-arabic-ner-bio-extraction-qa': {
    schemaVersion: 3,
    id: 'nlp-d-arabic-ner-bio-extraction-qa',
    slug: 'nlp-d-arabic-ner-bio-extraction-qa',
    courseCode: 'NLP-D',
    courseSlug: 'arabic-ner-structured-extraction',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'استخراج المعلومات والكيانات العربية (BIO NER): محاذاة المقاطع الفرعية (-100) ومصفوفة Encoder مقابل LLM',
      en: 'Arabic NER & Structured Extraction: BIO Subword Masking (-100) & Encoder vs LLM Matrix',
    },
    subtitle: {
      ar: 'كيف تتجنب أخطاء حدود حروف الجر اللصيقة في "بالقاهرة"؟ ومتى يهزم MARBERT/AraBERT النماذج التوليدية العملاقة؟',
      en: 'Fixing clitic boundary drift ("بالقاهرة"), subword loss leakage, and deciding between Arabic encoders and LLMs.',
    },
    estimatedMinutes: 28,
    prerequisites: [
      { ar: 'وحدتا NLP-B و NLP-C (الصرف العربي وخصوبة التقطيع).', en: 'Modules NLP-B & NLP-C (Arabic morphology and tokenizer fertility).' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'تخصص Advanced NLP & Arabic Language Intelligence — وحدة NLP-D (AraBERT/MARBERT وتوثيق Hugging Face Token Classification).',
      en: 'Advanced NLP & Arabic Language Intelligence — Module NLP-D (AraBERT/MARBERT & Hugging Face Token Classification).',
    },
    references: [
      {
        title: { ar: 'دليل Hugging Face: تصنيف التوكنات ومحاذاة NER', en: 'Hugging Face Token Classification Guide' },
        url: 'https://huggingface.co/docs/transformers/tasks/token_classification',
        publisher: 'Hugging Face',
      },
      {
        title: { ar: 'ورقة ARBERT & MARBERT (ACL 2021) للفصحى واللهجات العربية', en: 'ARBERT & MARBERT: Deep Bidirectional Transformers for Arabic (ACL 2021)' },
        url: 'https://aclanthology.org/2021.acl-long.551/',
        publisher: 'ACL 2021',
      },
    ],
    nextLessonSlug: 'nlp-e-arabic-hybrid-rerank-error-slicing',
    nextLabSlug: 'arabic-nlp-studio',
    blocks: [
      {
        id: 'bnlpd-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات استخراج الكيانات في NLP-D', en: 'NLP-D Extraction Outcomes' },
        items: [
          {
            ar: 'تنفيذ محاذاة وسوم BIO الصحيحة مع المقاطع الفرعية (Subword Pieces) عبر ignore_index = -100 دون كسر الانتباه.',
            en: 'Implement exact BIO subword label alignment using PyTorch ignore_index = -100 without masking attention.',
          },
          {
            ar: 'معالجة مشكلة التصاق السوابق الصرفية بحدود الكيانات العربية (مثل "بالقاهرة" و"لشركة") قبل الربط بقاعدة المعرفة.',
            en: 'Resolve Arabic proclitic boundary bugs ("بالقاهرة", "لشركة") before entity linking.',
          },
          {
            ar: 'اتخاذ قرار معماري مبرّر بين Encoders عربية مضبوطة (AraBERT/MARBERT) مقابل LLMs مع Structured Outputs.',
            en: 'Choose rigorously between fine-tuned Arabic encoders (AraBERT/MARBERT) and structured-output LLMs.',
          },
        ],
      },
      {
        id: 'bnlpd-code-bio',
        type: 'code',
        language: 'python',
        title: { ar: 'محاذاة وسوم BIO الصحيحة مع word_ids و -100', en: 'Exact Subword BIO Label Alignment with word_ids and -100' },
        code: `def align_labels_with_subwords(word_ids: list[int | None], word_labels: list[int]) -> list[int]:
    """Keep first subword active in loss; mask continuation pieces with -100."""
    aligned = []
    prev_word_idx = None
    for word_idx in word_ids:
        if word_idx is None:
            aligned.append(-100)  # [CLS], [SEP], [PAD]
        elif word_idx != prev_word_idx:
            aligned.append(word_labels[word_idx])  # First piece gets B-/I-/O
        else:
            aligned.append(-100)  # Continuation piece (##رة) ignored in CrossEntropyLoss
        prev_word_idx = word_idx
    return aligned`,
      },
      {
        id: 'bnlpd-text-matrix',
        type: 'text',
        title: { ar: '٢. متى تختار AraBERT/MARBERT ومتى تختار LLM؟', en: '2. Decision Matrix: Compact Arabic Encoder vs Generative LLM' },
        body: {
          ar: 'عند التعامل مع 500 طلب/ثانية لاستخراج كيانات ثابتة أو تصنيف لهجات ونوايا بميزانية P95 < 25ms، يتفوق نموذج Encoder عربي مضبوط (AraBERT للفصحى أو MARBERT للهجات) بتكلفة تقل 40× عن LLM مع دقة ثابتة وسهل التدقيق. أما عندما يتغير مخطط JSON أسبوعياً أو تنعدم البيانات الموسومة أو يتطلب الاستخراج استنتاجاً معقّداً عبر فقرات، فحينها يُستخدم LLM توليدي مع مخطط Pydantic صارم والتحقق من إزاحات النص.',
          en: 'For 500 RPS fixed-schema NER or dialect/intent routing under a 25ms P95 SLA, a fine-tuned AraBERT (MSA) or MARBERT (dialects) encoder beats frontier LLMs by ~40x on cost and latency. Reserve generative LLMs with strict Pydantic structured outputs for zero-shot rapidly evolving schemas or multi-hop reasoning.',
        },
      },
      {
        id: 'bnlpd-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: إخفاء المقاطع الفرعية (-100) وحدود الزوائد', en: 'Check 1: Subword -100 Masking & Clitic Boundaries' },
        quizQuestionId: 'q-nlpd-bio-subword-masking',
      },
      {
        id: 'bnlpd-matching-2',
        type: 'matching',
        title: { ar: 'تحقق فهم ٢: مصفوفة اختيار Encoder مقابل LLM', en: 'Check 2: Encoder vs LLM Architecture Matrix' },
        quizQuestionId: 'q-nlpd-encoder-vs-llm-matrix',
      },
      {
        id: 'bnlpd-project-link',
        type: 'project_link',
        title: { ar: 'ربط بالمشروع التخصصي: المعلم ٢', en: 'Capstone Milestone 2 Link' },
        projectLinkConfig: {
          projectSlug: 'nlp-ar-intelligence-service',
          milestoneId: 'ms-nlp-2',
          rationale: {
            ar: 'نفّذ اختبارات محاذاة BIO وخط الاسترجاع المقطّع بالشرائح في المعلم الثاني من مشروع التخرج.',
            en: 'Implement BIO alignment tests and slice-evaluated retrieval in Capstone Milestone 2.',
          },
        },
      },
      {
        id: 'bnlpd-source',
        type: 'source',
        title: { ar: 'مصادر وحدة NLP-D', en: 'NLP-D References' },
        body: {
          ar: 'مبني على توثيق Hugging Face Token Classification وورقتي AraBERT (OSACT 2020) و ARBERT/MARBERT (ACL 2021).',
          en: 'Grounded in Hugging Face Token Classification docs, AraBERT (OSACT 2020), and ARBERT/MARBERT (ACL 2021).',
        },
      },
    ],
  },

  // =========================================================================
  // NLP-E: Arabic Retrieval, Reranking, Hybrid Search & NLP Evaluation
  // =========================================================================
  'nlp-e-arabic-hybrid-rerank-error-slicing': {
    schemaVersion: 3,
    id: 'nlp-e-arabic-hybrid-rerank-error-slicing',
    slug: 'nlp-e-arabic-hybrid-rerank-error-slicing',
    courseCode: 'NLP-E',
    courseSlug: 'arabic-hybrid-retrieval-eval',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'الاسترجاع العربي الهجين وإعادة الترتيب وتقطيع الأخطاء (Light Stemming + RRF + Reranker + Error Slicing)',
      en: 'Arabic Hybrid Retrieval, Reranking & Error-Sliced NLP Evaluation',
    },
    subtitle: {
      ar: 'لماذا يدمّر التجذير الجذري دقة البحث العربي؟ وكيف تبني بوابة تقييم بـ Macro-F1 و Recall@K و nDCG على شرائح حرجة؟',
      en: 'Why aggressive root stemming ruins Arabic precision, and how to gate releases with Recall@K, nDCG, and Error Slicing.',
    },
    estimatedMinutes: 28,
    prerequisites: [
      { ar: 'أساسيات RAG و Recall@K من AIB-302 وهندسة الصرف العربي من NLP-B.', en: 'RAG fundamentals from AIB-302 and Arabic morphology from NLP-B.' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'تخصص Advanced NLP & Arabic Language Intelligence — وحدة NLP-E (Larkey SIGIR 2002 و Cormack RRF SIGIR 2009).',
      en: 'Advanced NLP & Arabic Language Intelligence — Module NLP-E (Larkey SIGIR 2002 & Cormack RRF SIGIR 2009).',
    },
    references: [
      {
        title: { ar: 'ورقة Larkey et al. (SIGIR 2002): التجذيع الخفيف للاسترجاع العربي', en: 'Improving Stemming for Arabic Information Retrieval (Larkey et al., SIGIR 2002)' },
        url: 'https://dl.acm.org/doi/10.1145/564376.564425',
        publisher: 'ACM SIGIR',
      },
      {
        title: { ar: 'ورقة Reciprocal Rank Fusion (SIGIR 2009)', en: 'Reciprocal Rank Fusion (Cormack et al., SIGIR 2009)' },
        url: 'https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf',
        publisher: 'ACM SIGIR',
      },
    ],
    nextLessonSlug: 'nlp-f-production-serving-pii-drift-capstone',
    nextLabSlug: 'arabic-nlp-studio',
    blocks: [
      {
        id: 'bnlpe-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات الاسترجاع والتقييم في NLP-E', en: 'NLP-E Retrieval & Evaluation Outcomes' },
        items: [
          {
            ar: 'التمييز بين التجذيع الخفيف (Light Stemming) والتجذير الجذري المفرط (Root Over-Stemming) في محركات البحث العربية.',
            en: 'Distinguish Arabic light stemming from root over-stemming in inverted indexes.',
          },
          {
            ar: 'بناء خط استرجاع هجين مرحلي: (Light-Stemmed BM25 + Multilingual Dense) ← RRF ← Cross-Encoder Reranker.',
            en: 'Architect a two-stage hybrid pipeline: (Light-Stemmed BM25 + Dense) -> RRF -> Cross-Encoder Reranker.',
          },
          {
            ar: 'اعتماد تقطيع الأخطاء (Error Slicing) عبر 4 شرائح: أكواد دقيقة، صرف فصيح، لهجات، ونفي قبل أي قرار إطلاق.',
            en: 'Enforce Error Slicing across exact IDs, MSA clitics, dialectal queries, and negation before releasing.',
          },
        ],
      },
      {
        id: 'bnlpe-text-stem',
        type: 'text',
        title: { ar: '١. فخ الجذر الثلاثي (Over-Stemming) ولماذا نحتاج Reranker للنفي', en: '1. The Triliteral Root Trap & Why Negation Needs a Cross-Encoder' },
        body: {
          ar: 'إرجاع الكلمات العربية إلى جذرها الثلاثي يجمع "مكتبة"، "كتّاب"، و"مكتب" في مفتاح واحد (ك-ت-ب) فيُغرق المستخدم بنتائج غير ذات صلة. الحل المثبت هو التجذيع الخفيف (إزالة السوابق واللواحق اللصيقة فقط) لمسار BM25 مع متجهات دلالية متعددة اللغات للهجات، ثم دمج القائمتين بـ RRF (score = Σ 1/(k + rank)) وتمرير أفضل Top-20 مرشح إلى Cross-Encoder Reranker الذي يرى الاستعلام والوثيقة معاً فيلتقط النفي والقيود مثل "بدون دمج التاء المربوطة".',
          en: 'Aggressive triliteral root stemming merges "مكتبة" (library), "كتّاب" (authors), and "مكتب" (office) into one key (ك-ت-ب), destroying precision. Production Arabic IR uses light stemming for BM25, multilingual dense vectors for dialects, scale-invariant RRF fusion, and a Top-20 Cross-Encoder Reranker that attends jointly across query and passage to respect negation.',
        },
      },
      {
        id: 'bnlpe-viz-rag',
        type: 'interactive_viz',
        title: { ar: 'استكشاف الفضاء الدلالي والبحث الهجين', en: 'Vector Space & Hybrid Search Visual' },
        interactiveVizConfig: {
          vizId: 'vector-rag-space-2d',
          goal: {
            ar: 'استكشف هندسة التشابه الشعاعي هنا، ثم جرّب تبويب ٣ في مختبر Arabic NLP Studio لمقارنة BM25 و Dense و Hybrid RRF على الشرائح الأربع الحقيقية.',
            en: 'Inspect semantic geometry here, then switch to Tab 3 in Arabic NLP Studio to compare BM25 vs Dense vs Hybrid RRF across all 4 error slices.',
          },
        },
      },
      {
        id: 'bnlpe-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: التجذيع الخفيف مقابل التجذير الجذري', en: 'Check 1: Light Stemming vs Root Over-Stemming' },
        quizQuestionId: 'q-nlpe-light-stemming-vs-root',
      },
      {
        id: 'bnlpe-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: ترتيب خط الاسترجاع الهجين وتقطيع الأخطاء', en: 'Check 2: Hybrid Retrieval & Error-Slicing Workflow' },
        quizQuestionId: 'q-nlpe-macro-f1-error-slicing',
      },
      {
        id: 'bnlpe-source',
        type: 'source',
        title: { ar: 'مصادر وحدة NLP-E', en: 'NLP-E References' },
        body: {
          ar: 'مبني على أبحاث Larkey et al. (SIGIR 2002) حول التجذيع الخفيف للعربية وورقة Cormack et al. (SIGIR 2009) حول RRF.',
          en: 'Grounded in Larkey et al. (SIGIR 2002) on Arabic light stemming and Cormack et al. (SIGIR 2009) on RRF.',
        },
      },
    ],
  },

  // =========================================================================
  // NLP-F: Production NLP Engineering, Serving, Privacy, Drift & Capstone
  // =========================================================================
  'nlp-f-production-serving-pii-drift-capstone': {
    schemaVersion: 3,
    id: 'nlp-f-production-serving-pii-drift-capstone',
    slug: 'nlp-f-production-serving-pii-drift-capstone',
    courseCode: 'NLP-F',
    courseSlug: 'production-arabic-nlp-serving',
    qualityStatus: 'published',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'هندسة NLP للإنتاج: التقديم المتدرج (ONNX INT8 مقابل vLLM)، حجب PII العربي ومراقبة انحراف اللهجات',
      en: 'Production Arabic NLP: Tiered Serving (ONNX INT8 vs vLLM), Arabic PII Redaction & Drift',
    },
    subtitle: {
      ar: 'كيف تنشر خدمة NLP عربية بزمن P95 < 35ms وتحمي البيانات الشخصية وتكتشف انحراف اللهجات قبل شكاوى العملاء؟',
      en: 'Shipping sub-35ms P95 Arabic NLP services with pre-inference PII redaction and dialect/fertility drift telemetry.',
    },
    estimatedMinutes: 30,
    prerequisites: [
      { ar: 'إتمام وحدات NLP-A حتى NLP-E.', en: 'Completion of NLP-A through NLP-E.' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'تخصص Advanced NLP & Arabic Language Intelligence — وحدة NLP-F ومشروع التخرج التخصصي.',
      en: 'Advanced NLP & Arabic Language Intelligence — Module NLP-F & Specialization Capstone.',
    },
    references: [
      {
        title: { ar: 'توثيق ONNX Runtime: تكميم INT8 للإنتاج', en: 'ONNX Runtime INT8 Quantization Guide' },
        url: 'https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html',
        publisher: 'ONNX Runtime',
      },
      {
        title: { ar: 'دليل OWASP لأمن تطبيقات LLM والخصوصية', en: 'OWASP Top 10 for LLM Applications' },
        url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
        publisher: 'OWASP Foundation',
      },
    ],
    nextLabSlug: 'arabic-nlp-studio',
    blocks: [
      {
        id: 'bnlpf-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات هندسة الإنتاج والخصوصية في NLP-F', en: 'NLP-F Production Engineering Outcomes' },
        items: [
          {
            ar: 'تصميم طوبولوجيا تقديم متدرجة تفصل مهام Encoder السريعة (ONNX INT8 على CPU) عن التوليد الثقيل (vLLM/GPU).',
            en: 'Architect tiered serving separating fast CPU ONNX INT8 encoders from GPU/vLLM generative workloads.',
          },
          {
            ar: 'بناء طبقة حجب بيانات شخصية عربية (Arabic PII Redactor) تعالج الأرقام الهندية والأسماء قبل السجلات أو استدعاء LLM.',
            en: 'Build a pre-log/pre-LLM Arabic PII redactor handling Arabic-Indic digits, national IDs, and person names.',
          },
          {
            ar: 'رصد انحراف اللهجات وخصوبة التوكنات وتفعيل حلقة تغذية راجعة مقطّعة بالشرائح.',
            en: 'Instrument dialect and tokenizer fertility drift telemetry tied to a slice-gated retraining loop.',
          },
        ],
      },
      {
        id: 'bnlpf-code-pii',
        type: 'code',
        language: 'python',
        title: { ar: 'طبقة حجب PII العربي قبل السجلات والاستدلال', en: 'Pre-Inference Arabic PII Redaction Middleware' },
        code: `import re
import unicodedata

ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789")
PHONE_RE = re.compile(r"(?:\\+?\\d{1,3}[\\s-]?)?(?:05|01|07|09)\\d{8}")
NATIONAL_ID_RE = re.compile(r"\\b[12]\\d{9}\\b")

def redact_arabic_pii(raw_text: str, ner_person_spans: list[tuple[int, int]] | None = None) -> str:
    """Normalize digits first so Arabic-Indic phones/IDs never leak into logs or LLM prompts."""
    text = unicodedata.normalize("NFKC", raw_text).translate(ARABIC_DIGITS)
    if ner_person_spans:
        for start, end in sorted(ner_person_spans, reverse=True):
            text = text[:start] + "[PER_REDACTED]" + text[end:]
    text = PHONE_RE.sub("[PHONE_REDACTED]", text)
    text = NATIONAL_ID_RE.sub("[ID_REDACTED]", text)
    return text`,
      },
      {
        id: 'bnlpf-callout-drift',
        type: 'callout',
        calloutTone: 'info',
        title: { ar: 'أربعة مؤشرات إنذار مبكر لانحراف NLP العربي في الإنتاج', en: 'Four Early-Warning Drift Signals in Production Arabic NLP' },
        body: {
          ar: '١) ارتفاع مفاجئ في خصوبة التقطيع (يشير لتزايد اللهجات أو أخطاء OCR). ٢) تزايد نسبة أشكال عرض PDF غير القياسية. ٣) تغيّر توزيع اللهجات (مثلاً توسع فجائي في الخليجية أو المغاربية). ٤) ارتفاع إنتروبيا ثقة المصنّف (Classifier Uncertainty) على شريحة معينة.',
          en: '1) Sudden tokenizer fertility spikes (dialect shift or OCR noise). 2) Rising PDF Presentation Form rate. 3) Dialect distribution shift (e.g., new regional launch). 4) Rising classifier confidence entropy on specific traffic slices.',
        },
      },
      {
        id: 'bnlpf-quiz-1',
        type: 'quiz',
        title: { ar: 'تحقق فهم ١: التقديم المتدرج ONNX INT8 مقابل vLLM', en: 'Check 1: Tiered Serving (ONNX INT8 vs vLLM)' },
        quizQuestionId: 'q-nlpf-onnx-int8-vs-vllm',
      },
      {
        id: 'bnlpf-quiz-2',
        type: 'quiz',
        title: { ar: 'تحقق فهم ٢: تصميم خطة حجب PII ومراقبة انحراف اللهجات', en: 'Check 2: Arabic PII Redaction & Drift Plan' },
        quizQuestionId: 'q-nlpf-arabic-pii-drift-design',
      },
      {
        id: 'bnlpf-project-link',
        type: 'project_link',
        title: { ar: 'ربط بالمشروع التخصصي: المعلم ٣ النهائي', en: 'Capstone Milestone 3 Link' },
        projectLinkConfig: {
          projectSlug: 'nlp-ar-intelligence-service',
          milestoneId: 'ms-nlp-3',
          rationale: {
            ar: 'أكمل المعلم الثالث والنهائي من مشروع التخرج التخصصي: التقديم، حجب PII العربي، ودليل مراقبة الانحراف.',
            en: 'Complete Milestone 3 of the Advanced NLP Capstone: serving SLA, Arabic PII redaction, and drift runbook.',
          },
        },
      },
      {
        id: 'bnlpf-source',
        type: 'source',
        title: { ar: 'مصادر وحدة NLP-F', en: 'NLP-F References' },
        body: {
          ar: 'مبني على توثيق ONNX Runtime Quantization ودليل OWASP LLM Security لأفضل ممارسات الخصوصية والإنتاج.',
          en: 'Grounded in ONNX Runtime Quantization Docs and OWASP Top 10 for LLM Applications.',
        },
      },
    ],
  },
};
