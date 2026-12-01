import { ProjectBrief } from '../types/academy';

export const M5_ADVANCED_NLP_PROJECTS: ProjectBrief[] = [
  {
    id: 'proj-nlp-ar-intelligence',
    slug: 'nlp-ar-intelligence-service',
    courseCode: 'NLP-F',
    qualityStatus: 'published',
    title: {
      ar: 'مشروع التخرج التخصصي (NLP-F): خدمة ذكاء اللغة العربية الإنتاجية (Arabic Language Intelligence Service)',
      en: 'Advanced NLP Capstone (NLP-F): Production Arabic Language Intelligence Service',
    },
    summary: {
      ar: 'بناء خدمة NLP عربية متكاملة للإنتاج تجمع خط تطبيع مزدوجاً لـ Unicode، محاذاة وسوم NER العربية، استرجاعاً هجيناً (BM25 + Dense + Reranker) مقاساً بشرائح الأخطاء، وإخفاء PII العربي مع تقديم ONNX INT8/vLLM.',
      en: 'Architect and deliver a production Arabic NLP service combining dual-representation Unicode pipelines, clitic-aware Arabic NER, error-sliced Hybrid RAG (BM25 + Dense + Reranker), Arabic PII redaction, and latency-budgeted ONNX INT8/vLLM serving.',
    },
    scenario: {
      ar: 'تحتاج منصة دعم وتوثيق عربية–إنجليزية إلى خدمة خلفية تعالج تذاكر العملاء ومستندات PDF المسحوبة بـ OCR (تحتوي فصحى ولهجات وخلطاً لغوياً Code-Switching). الخدمة الحالية تفشل بسبب تطبيع عدواني يدمج (على/علي) و(مدرسة/مدرسه)، خصوبة توكنايزر عالية تضاعف الفاتورة 3×، وعدم وجود حجب آلي لبيانات PII العربية قبل الاستدلال.',
      en: 'An Arabic-English enterprise knowledge and support platform needs a backend service handling OCR PDFs and mixed MSA/dialect/code-switched tickets. The legacy stack suffers from destructive normalization collisions (على/علي, مدرسة/مدرسه), 3x tokenizer fertility cost blowups, and unredacted Arabic PII leaking into prompts.',
    },
    expectedOutcome: {
      ar: 'خدمة FastAPI منظمة مع خط تطبيع مزدوج قابل للعكس، مصفوفة تقييم على 4 شرائح أخطاء (أكواد دقيقة، صرف فصيح، لهجات، نفي)، كاشف PII عربي قبل الإرسال للنموذج، وتقرير قياس زمن استجابة P95 وتكلفة التوكنات بين CPU ONNX INT8 و GPU.',
      en: 'A reproducible FastAPI service with dual-representation normalization, a 4-slice retrieval/NER evaluation harness (exact IDs, MSA clitics, dialects, negation), pre-inference Arabic PII redaction, and a P95 latency & token-cost benchmark comparing ONNX INT8 CPU vs GPU serving.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-120', 'AIB-203', 'NLP-A', 'NLP-B', 'NLP-C', 'NLP-D', 'NLP-E', 'NLP-F'],
    references: [
      {
        title: { ar: 'معيار Unicode 15: أشكال التطبيع NFKC', en: 'Unicode Standard Annex #15: Normalization Forms' },
        url: 'https://unicode.org/reports/tr15/',
        publisher: 'Unicode Consortium',
      },
      {
        title: { ar: 'ورقة AraBERT: نماذج المحولات المدربة مسبقاً لفهم اللغة العربية', en: 'AraBERT: Transformer-based Model for Arabic Language Understanding' },
        url: 'https://aclanthology.org/2020.osact-1.2/',
        publisher: 'ACL Anthology',
      },
      {
        title: { ar: 'أدوات CAMeL Tools لمعالجة اللغة العربية', en: 'CAMeL Tools: An Open Source Python Toolkit for Arabic NLP' },
        url: 'https://aclanthology.org/2020.lrec-1.868/',
        publisher: 'LREC / NYU Abu Dhabi',
      },
      {
        title: { ar: 'توثيق ONNX Runtime: تكميم النماذج INT8 للخوادم', en: 'ONNX Runtime Quantization Guide' },
        url: 'https://onnxruntime.ai/docs/performance/model-optimizations/quantization.html',
        publisher: 'ONNX Runtime',
      },
    ],
    milestones: [
      {
        id: 'ms-nlp-1',
        title: {
          ar: '١. خط Unicode المزدوج وميزانية خصوبة التقطيع (NLP-B & NLP-C)',
          en: '1. Dual-Representation Unicode Pipeline & Fertility Budget (NLP-B & NLP-C)',
        },
        description: {
          ar: 'فصل النص الخام (للعرض و NER) عن مفتاح الفهرسة المطبّع (NFKC + حذف التطويل + توحيد الأرقام)، وقياس خصوبة التقطيع على 3 شرائح (فصحى، لهجة، خلط لغوي).',
          en: 'Separate canonical raw text (display/NER) from search index keys (NFKC + Tatweel strip + digit unification), and benchmark tokenizer fertility across MSA, dialectal, and code-switched slices.',
        },
        linkedLessonSlug: 'nlp-b-unicode-orthography-morphology-dialects',
        acceptanceCriteria: [
          {
            ar: 'إصلاح أشكال عرض PDF/OCR عبر NFKC دون تطبيق دمج ة→ه أو ى→ي على مسار NER.',
            en: 'Fixes PDF Presentation Forms via NFKC while forbidding destructive ة→ه and ى→ي folding on the NER path.',
          },
          {
            ar: 'جدول قياس يثبت الفرق في التوكنات وتضخم KV-Cache بين مقطّع إنجليزي 32K ومقطّع عربي متخصص.',
            en: 'Benchmark table quantifying token count and KV-cache multiplier between 32K English BPE and an Arabic-specialized tokenizer.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة arabic_pipeline/normalize.py مع اختبارات تصادم (مدرسة/مدرسه و على/علي).',
            en: 'arabic_pipeline/normalize.py with regression tests for normalization collision pairs.',
          },
          {
            ar: 'تقرير خصوبة التقطيع وتكلفة السياق (fertility_budget.md).',
            en: 'Tokenizer fertility and context budget audit report (fertility_budget.md).',
          },
        ],
      },
      {
        id: 'ms-nlp-2',
        title: {
          ar: '٢. استخراج الكيانات العربية (BIO NER) والاسترجاع الهجين المقطّع للأخطاء (NLP-D & NLP-E)',
          en: '2. Clitic-Aware Arabic NER & Error-Sliced Hybrid Search (NLP-D & NLP-E)',
        },
        description: {
          ar: 'تنفيذ محاذاة BIO الصحيحة بإخفاء المقاطع الفرعية (-100) وفصل السوابق الصرفية، وبناء خط استرجاع هجين (BM25 بتجذيع خفيف + Dense + Reranker) مقيّم بـ Macro-F1 و Recall@K و nDCG.',
          en: 'Implement subword-masked (-100) clitic-aware BIO alignment and an Arabic hybrid retriever (light-stemmed BM25 + dense embeddings + reranker) evaluated with Macro-F1, Recall@K, and nDCG.',
        },
        linkedLessonSlug: 'nlp-d-arabic-ner-bio-extraction-qa',
        acceptanceCriteria: [
          {
            ar: 'اختبار وحدة يثبت عدم تسرب خسارة التدريب للمقاطع الفرعية ## وعدم التصاق حرف الجر "بـ" بوسم B-LOC.',
            en: 'Unit test verifying -100 subword masking and clean proclitic separation on "بالقاهرة".',
          },
          {
            ar: 'تقرير شرائح أخطاء (Error Slicing) يقارن BM25 وحده و Dense وحده مقابل Hybrid RRF + Reranker على 4 شرائح.',
            en: 'Error-slicing evaluation comparing BM25-only, Dense-only, and Hybrid RRF + Reranker across 4 diagnostic slices.',
          },
        ],
        deliverables: [
          {
            ar: 'وحدة ner/bio_align.py و eval/slice_report.json مع مقاييس Recall@3 و MRR و Macro-F1.',
            en: 'ner/bio_align.py and eval/slice_report.json reporting Recall@3, MRR, and Macro-F1.',
          },
          {
            ar: 'مصفوفة قرار توضح متى يُستخدم Encoder صغير (AraBERT/MARBERT) مقابل LLM.',
            en: 'Architecture decision table justifying small Arabic encoder vs LLM routing.',
          },
        ],
      },
      {
        id: 'ms-nlp-3',
        title: {
          ar: '٣. التقديم الإنتاجي (ONNX INT8 vs vLLM) وحجب PII العربي ومراقبة انحراف اللهجات (NLP-F)',
          en: '3. Production Serving (ONNX INT8 vs vLLM), Arabic PII Redaction & Drift Telemetry (NLP-F)',
        },
        description: {
          ar: 'نشر خدمة استدلال بميزانية زمن استجابة P95 موثقة، تفعيل طبقة حجب الهويات وأرقام الهواتف العربية قبل الاستدلال، وتصميم لوحة إنذار لانحراف اللهجات وتغيّر خصوبة الإدخال.',
          en: 'Serve the pipeline under a verified P95 latency budget, enforce pre-inference Arabic PII redaction, and instrument dialect/fertility drift alerts.',
        },
        linkedLessonSlug: 'nlp-f-production-serving-pii-drift-capstone',
        acceptanceCriteria: [
          {
            ar: 'حجب أرقام الهوية والهواتف والأسماء الشخصية العربية قبل تسجيل الـ Logs أو استدعاء النموذج.',
            en: 'Redacts Arabic phone numbers, national IDs, and personal names before logging or LLM calls.',
          },
          {
            ar: 'قياس P50/P95/P99 مع توضيح متى يكفي CPU ONNX INT8 للتصنيف/NER ومتى يلزم GPU + vLLM.',
            en: 'Measures P50/P95/P99 latency and documents the CPU ONNX INT8 vs GPU vLLM serving boundary.',
          },
        ],
        deliverables: [
          {
            ar: 'نقطة نهاية FastAPI مع وسيط Arabic PII Redactor واختبارات ضغط زمن الاستجابة.',
            en: 'FastAPI inference endpoint with Arabic PII redaction middleware and latency benchmark.',
          },
          {
            ar: 'دليل مراقبة الانحراف (dialect_drift_runbook.md) للتعامل مع تراجع الجودة في الإنتاج.',
            en: 'Drift response runbook (dialect_drift_runbook.md) for production quality degradation.',
          },
        ],
      },
    ],
    rubric: [
      {
        ar: 'احترام قاعدة التمثيل المزدوج (Raw للعرض و NER، ومطبّع مضبوط للبحث) بدون تطبيع هدّام عشوائي.',
        en: 'Enforces Dual Representation (raw text for display/NER, controlled key for search) with zero blind destructive folding.',
      },
      {
        ar: 'تبرير هندسي كمي لخصوبة التقطيع وتأثيرها على نافذة السياق وذاكرة KV-Cache وتكلفة التشغيل.',
        en: 'Quantitative justification of Arabic tokenizer fertility impact on context window, KV-cache, and inference cost.',
      },
      {
        ar: 'تقييم مقطّع بالشرائح (Error Slicing + Macro-F1 + Recall@K + nDCG) بدل رقم دقة عام واحد.',
        en: 'Error-sliced evaluation (Macro-F1, Recall@K, nDCG) rather than a single unsegmented accuracy number.',
      },
      {
        ar: 'تطبيق حجب PII العربي ومعمارية تقديم واقعية تفصل مهام Encoder (ONNX INT8) عن مهام التوليد (LLM).',
        en: 'Enforces Arabic PII redaction and realistic serving topology separating ONNX INT8 encoders from generative LLMs.',
      },
    ],
    reflectionQuestions: [
      {
        ar: 'متى يكون نموذج AraBERT/MARBERT مُكمّماً إلى ONNX INT8 على CPU أرخص وأسرع وأدق من استدعاء LLM تجاري كبير؟',
        en: 'When is an ONNX INT8 AraBERT/MARBERT encoder on CPU faster, cheaper, and more accurate than calling a large commercial LLM?',
      },
      {
        ar: 'ما أخطر عطل صامت يظهر عند نقل نظام RAG عربي من مستندات فصحى نظيفة إلى استعلامات مستخدمين باللهجة العامية مع أخطاء OCR؟',
        en: 'What is the most dangerous silent failure when moving an Arabic RAG system from clean MSA documents to dialectal user queries with OCR noise?',
      },
    ],
  },
];
