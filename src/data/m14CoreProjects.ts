import { ProjectBrief } from '../types/academy';

export const M14_CORE_PROJECTS: ProjectBrief[] = [
  {
    id: 'proj-aib101-jsonl-cli',
    slug: 'python-jsonl-log-triage-cli',
    courseCode: 'AIB-101',
    qualityStatus: 'approved',
    title: {
      ar: 'مشروع AIB-101: أداة CLI ببايثون لتحليل سجلات الاستدلال وملفات JSONL',
      en: 'AIB-101 Project: Cross-OS Python JSONL & Inference Log Triage CLI',
    },
    summary: {
      ar: 'بناء سكربت CLI نظيف يعالج ملفات السجلات والبيانات الضخمة عبر المولّدات (yield) و pathlib و UTF-8 ويصدر تقريراً منظماً بصيغة JSON.',
      en: 'Build a clean streaming CLI tool using pathlib, UTF-8 I/O, and generators (yield) to parse inference logs and emit structured JSON reports.',
    },
    scenario: {
      ar: 'فريقك يجمع يومياً ملفات .jsonl بحجم عدة غيغابايت من استعلامات المستخدمين، والسكربت القديم ينهار بـ MemoryError وعلى أجهزة Windows ينهار بـ UnicodeDecodeError.',
      en: 'Your team collects multi-GB .jsonl query logs daily. The legacy script crashes with MemoryError on Linux servers and UnicodeDecodeError on Windows laptops.',
    },
    expectedOutcome: {
      ar: 'أداة Python قابلة للتشغيل عبر Linux و Windows تقرأ الملفات بتدفق O(1)، تعزل السطور التالفة مع عدّاد واضح، وتكتب ملخصاً منظماً دون تحميل الملف كاملاً في الذاكرة.',
      en: 'A cross-OS Python CLI streaming logs in O(1) memory, isolating malformed JSONL lines with explicit error counters, and writing a deterministic JSON summary.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-100', 'AIB-101'],
    references: [
      {
        title: { ar: 'توثيق Python: وحدة pathlib', en: 'Python Docs: pathlib' },
        url: 'https://docs.python.org/3/library/pathlib.html',
        publisher: 'Python Software Foundation',
      },
      {
        title: { ar: 'توثيق Python: وحدة json', en: 'Python Docs: json' },
        url: 'https://docs.python.org/3/library/json.html',
        publisher: 'Python Software Foundation',
      },
    ],
    milestones: [
      {
        id: 'ms-101-1',
        title: { ar: '١. قارئ ملفات عابر للأنظمة (pathlib + UTF-8)', en: '1. Cross-OS File Reader (pathlib + UTF-8)' },
        description: {
          ar: 'استبدال المسارات النصية بـ pathlib.Path وضمان قراءة UTF-8 الآمنة في Linux و Windows.',
          en: 'Replace string-joined paths with pathlib.Path and explicit encoding="utf-8".',
        },
        linkedLessonSlug: 'aib-101-types-pathlib-json',
        acceptanceCriteria: [
          { ar: 'عدم وجود أي فواصل \\ أو مسارات مطلقة ثابتة داخل الشيفرة.', en: 'Zero hardcoded backslashes or machine-specific absolute paths in code.' },
          { ar: 'قراءة ملفات عربية وإنجليزية بدون UnicodeDecodeError.', en: 'Reads bilingual Arabic/English UTF-8 logs without encoding errors.' },
        ],
        deliverables: [
          { ar: 'اجتياز تحدي count_errors في مختبر Python داخل المتصفح.', en: 'Pass the count_errors challenge in the Browser Python Sandbox.' },
          { ar: 'وحدة src/triage.py تستخدم Path و encoding="utf-8".', en: 'src/triage.py module using Path and encoding="utf-8".' },
        ],
      },
      {
        id: 'ms-101-2',
        title: { ar: '٢. معالجة التدفق بالمولّدات وعزل الأخطاء', en: '2. Streaming Generators & Fault Isolation' },
        description: {
          ar: 'استخدام yield لقراءة .jsonl سطراً بسطر مع التقاط json.JSONDecodeError فقط وتسجيل عدد السطور المعطوبة.',
          en: 'Use yield for line-by-line JSONL parsing, catching only json.JSONDecodeError and tracking malformed line counts.',
        },
        linkedLessonSlug: 'aib-101-functions-errors-cli',
        acceptanceCriteria: [
          { ar: 'عدم استخدام except Exception: pass الصامت في أي موضع.', en: 'Zero silent except Exception: pass blocks anywhere.' },
          { ar: 'تصدير تقرير JSON يتضمن total_lines, error_count, malformed_lines.', en: 'Emits JSON summary with total_lines, error_count, and malformed_lines.' },
        ],
        deliverables: [
          { ar: 'سكربت CLI يقبل --input و --output عبر argparse.', en: 'CLI script accepting --input and --output via argparse.' },
          { ar: 'توثيق أمر التشغيل لـ Linux و Windows في README.md.', en: 'Documented Linux & Windows invocation commands in README.md.' },
        ],
      },
    ],
    rubric: [
      { ar: 'استهلاك ذاكرة ثابت O(1) عبر المولّدات دون readlines() أو json.load() على ملفات ضخمة.', en: 'Constant O(1) memory via generators without loading entire files into RAM.' },
      { ar: 'استخدام pathlib.Path و encoding="utf-8" لتوافق كامل بين Linux و Windows.', en: 'Full Linux/Windows portability using pathlib.Path and UTF-8.' },
      { ar: 'معالجة استثناءات دقيقة ومعلنة مع تقرير واضح للسطور المعطوبة.', en: 'Narrow exception handling with transparent malformed-line counters.' },
    ],
    osVariants: {
      windows: {
        summary: {
          ar: 'بناء سكربت CLI ببايثون يعمل بسلاسة من PowerShell 7 و Linux باستخدام pathlib و UTF-8 والمولّدات بدون أخطاء ترميز cp1252.',
          en: 'Build a streaming Python CLI running cleanly in PowerShell 7 and Linux using pathlib, UTF-8, and generators without cp1252 failures.',
        },
      },
    },
  },
  {
    id: 'proj-aib102-typed-config',
    slug: 'professional-python-config-pkg',
    courseCode: 'AIB-102',
    qualityStatus: 'approved',
    title: {
      ar: 'مشروع AIB-102: حزمة إعدادات وتحقق صارمة بـ Pydantic v2 و pytest و uv',
      en: 'AIB-102 Project: Typed AI Config Package with Pydantic v2, pytest & uv',
    },
    summary: {
      ar: 'تأسيس حزمة Python احترافية بهيكل pyproject.toml و uv.lock تتحقق من متغيرات البيئة ومسارات الإعدادات وتحجب الأسرار في السجلات وتُختبر بـ pytest و Ruff.',
      en: 'Build a clean Python package with pyproject.toml + uv.lock validating .env settings and config paths with Pydantic v2, redacting secrets in JSON logs, and passing pytest + Ruff.',
    },
    scenario: {
      ar: 'تعطّلت ثلاث خدمات AI مختلفة الأسبوع الماضي بسبب قيم خاطئة في .env ومسار ../ غير محصّن، كما ظهرت مفاتيح API في سجلات الإنتاج.',
      en: 'Three AI services broke last week from invalid .env values, an unguarded ../ path join, and raw API keys leaked into stdout logs.',
    },
    expectedOutcome: {
      ar: 'حزمة قابلة للتثبيت بـ uv sync --frozen تفرض عقود Pydantic عند الإقلاع، تحمي المسارات من Path Traversal، وتغطي كل الحالات الحدية بـ pytest مع 0 أخطاء Ruff.',
      en: 'A reproducible package synced via uv sync --frozen enforcing Pydantic boot contracts, blocking path traversal, redacting logs, and passing pytest + ruff check cleanly.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-101', 'AIB-102'],
    references: [
      {
        title: { ar: 'توثيق Pydantic Settings', en: 'Pydantic Settings Official Docs' },
        url: 'https://docs.pydantic.dev/latest/concepts/pydantic_settings/',
        publisher: 'Pydantic',
      },
      {
        title: { ar: 'توثيق pytest و Ruff', en: 'Astral Ruff Documentation' },
        url: 'https://docs.astral.sh/ruff/',
        publisher: 'Astral',
      },
    ],
    milestones: [
      {
        id: 'ms-102-1',
        title: { ar: '١. عقود Pydantic v2 وحارس المسارات الآمن', en: '1. Pydantic v2 Contracts & Path Traversal Guard' },
        description: {
          ar: 'إنشاء نموذج إعدادات يفرض حدود temperature و timeout_sec ويمنع هجمات .. في مسارات الملفات.',
          en: 'Author strict Pydantic settings enforcing parameter ranges and blocking .. path traversal.',
        },
        linkedLessonSlug: 'aib-102-typing-pydantic-v2',
        acceptanceCriteria: [
          { ar: 'رفض MODEL_PORT خارج النطاق الصالح ورفض .. في المسارات بـ ValueError.', en: 'Rejects out-of-range ports and raises ValueError on .. path traversal.' },
          { ar: 'حجب قيم API_KEY و TOKEN في مخرجات التسجيل المنظم JSON.', en: 'Redacts API_KEY and TOKEN fields in structured JSON logs.' },
        ],
        deliverables: [
          { ar: 'اجتياز تحدي build_config_path في مختبر بايثون.', en: 'Pass build_config_path in the Browser Python Sandbox.' },
          { ar: 'ملف src/config.py بعقود Pydantic v2 كاملة.', en: 'src/config.py with full Pydantic v2 validation.' },
        ],
      },
      {
        id: 'ms-102-2',
        title: { ar: '٢. اختبارات pytest المعزولة وبوابة Ruff + uv', en: '2. Isolated pytest Suite & Ruff + uv Quality Gate' },
        description: {
          ar: 'كتابة اختبارات باستخدام tmp_path و monkeypatch مع ملف pyproject.toml و uv.lock.',
          en: 'Write isolated tests using tmp_path + monkeypatch backed by pyproject.toml and uv.lock.',
        },
        linkedLessonSlug: 'aib-102-pytest-ruff-uv-packaging',
        acceptanceCriteria: [
          { ar: 'نجاح uv run ruff check . و uv run pytest -q بدون تعديل .env الحقيقي.', en: 'uv run ruff check . and uv run pytest -q pass without touching real .env.' },
        ],
        deliverables: [
          { ar: 'مجلد tests/ مع 6 اختبارات وحدة على الأقل للحالات الطبيعية والحدية.', en: 'tests/ directory with at least 6 unit tests covering happy paths and edge failures.' },
        ],
      },
    ],
    rubric: [
      { ar: 'استخدام pyproject.toml وملف قفل حتمي uv.lock مع استبعاد .env في .gitignore.', en: 'Reproducible pyproject.toml + uv.lock with .env gitignored.' },
      { ar: 'عزل تام للاختبارات عبر tmp_path و monkeypatch دون مسارات /tmp ثابتة.', en: 'Strict test isolation via tmp_path and monkeypatch across Linux and Windows.' },
      { ar: 'حجب كامل للأسرار في السجلات مع 0 أخطاء Ruff.', en: 'Complete secret redaction in logs and zero Ruff lint issues.' },
    ],
  },
  {
    id: 'proj-aib110-vector-engine',
    slug: 'numpy-semantic-similarity-engine',
    courseCode: 'AIB-110',
    qualityStatus: 'approved',
    title: {
      ar: 'مشروع AIB-110: محرك تشابه متجهات دلالي بـ NumPy والتحقق العددي',
      en: 'AIB-110 Project: Vectorized NumPy Semantic Similarity & Tensor Shape Verifier',
    },
    summary: {
      ar: 'تطبيق محرك بحث متجهي خفيف يحسب Cosine Similarity بمصفوفات NumPy دفعة واحدة مع حماية القسمة على صفر واختبار أبعاد الانتباه (B, T, D).',
      en: 'Implement a vectorized NumPy top-K cosine similarity retriever with zero-norm numerical guards and (B, T, D) scaled dot-product attention verification.',
    },
    scenario: {
      ar: 'قبل الاعتماد على قاعدة بيانات متجهية كصندوق أسود، يريد الفريق نواة مرجعية شفافة للتحقق من نتائج الاسترجاع وكشف قيم NaN الصامتة.',
      en: 'Before trusting a managed vector database as a black box, your team needs a transparent NumPy reference kernel to audit retrieval scores and catch silent NaN bugs.',
    },
    expectedOutcome: {
      ar: 'وحدة NumPy تحسب مصفوفة التشابه لآلاف المتجهات بأجزاء من الثانية مع حماية المتجهات الصفرية واختبارات مطابقة لأبعاد الانتباه وتدرج Softmax.',
      en: 'A fast NumPy retrieval kernel ranking thousands of vectors safely with zero-norm guards and unit-tested (B, T, T) scaled dot-product attention.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-110'],
    references: [
      {
        title: { ar: 'توثيق NumPy الرسمي: الجبر الخطي', en: 'NumPy Official Linear Algebra Reference' },
        url: 'https://numpy.org/doc/stable/reference/routines.linalg.html',
        publisher: 'NumPy',
      },
    ],
    milestones: [
      {
        id: 'ms-110-1',
        title: { ar: '١. نواة Cosine Similarity الآمنة عددياً', en: '1. Numerically Stable Cosine Similarity Kernel' },
        description: {
          ar: 'تطبيق التطبيع المصفوفي وحماية norm == 0 لتجنب NaN في الترتيب.',
          en: 'Implement vectorized L2 normalization and zero-norm guards to prevent NaN rankings.',
        },
        linkedLessonSlug: 'aib-110-vectors-cosine-tensors',
        acceptanceCriteria: [
          { ar: 'المتجهات المتوازية تعيد 1.0 والمتعامدة 0.0 والصفري يعيد 0.0 بدون NaN.', en: 'Parallel vectors return 1.0, orthogonal 0.0, and zero vectors safely return 0.0.' },
        ],
        deliverables: [
          { ar: 'اجتياز تحدي cosine_similarity في مختبر Python.', en: 'Pass cosine_similarity in the Browser Python Sandbox.' },
        ],
      },
      {
        id: 'ms-110-2',
        title: { ar: '٢. التحقق من أبعاد الانتباه والتطبيع 1/sqrt(d_k)', en: '2. Scaled Dot-Product Shape & Variance Audit' },
        description: {
          ar: 'محاكاة Q @ K^T / sqrt(d_k) والتحقق من ثبات تباين Softmax ومراقبة أبعاد (B, T, T).',
          en: 'Implement Q @ K^T / sqrt(d_k) in NumPy and assert output shapes (B, T, T) plus stable Softmax variance.',
        },
        linkedLessonSlug: 'aib-110-matrix-shapes-gradients',
        acceptanceCriteria: [
          { ar: 'مقارنة تباين Softmax مع القسمة على sqrt(d_k) وبدونها وإثبات منع التشبّع.', en: 'Demonstrate Softmax saturation without sqrt(d_k) scaling versus healthy distribution with scaling.' },
        ],
        deliverables: [
          { ar: 'تقرير اختبار وحدة للأبعاد (B, T, D) -> (B, T, T) والتباين.', en: 'Unit test report asserting (B, T, D) -> (B, T, T) shapes and variance stability.' },
        ],
      },
    ],
    rubric: [
      { ar: 'عمليات مصفوفية كاملة بـ NumPy بدون حلقات Python مزدوجة بطيئة.', en: 'Vectorized matrix math without nested Python loops.' },
      { ar: 'حماية تامة ضد المتجهات الصفرية وقيم NaN و Inf.', en: 'Explicit numerical guards against zero vectors, NaN, and Inf.' },
      { ar: 'إثبات أثر التطبيع بـ sqrt(d_k) على استقرار Softmax.', en: 'Verified demonstration of sqrt(d_k) scaling stability.' },
    ],
  },
  {
    id: 'proj-aib301-fastapi-gateway',
    slug: 'resilient-fastapi-ai-gateway',
    courseCode: 'AIB-301',
    qualityStatus: 'approved',
    title: {
      ar: 'مشروع AIB-301: بوابة استدلال FastAPI غير متزامنة مع بث SSE وفحوصات الجاهزية',
      en: 'AIB-301 Project: Resilient Async FastAPI AI Gateway with SSE & Healthchecks',
    },
    summary: {
      ar: 'بناء واجهة FastAPI إنتاجية تدعم البث المباشر SSE، مهلات httpx، إعادة محاولة محدودة بـ Exponential Backoff، وفصل /healthz عن /readyz.',
      en: 'Build a production FastAPI inference gateway with non-blocking httpx, SSE streaming, bounded exponential backoff retries, and split /healthz vs /readyz probes.',
    },
    scenario: {
      ar: 'بوابة الـ API الحالية تتجمّد عند وصول 20 طلباً متزامناً وتنهار بـ 504 عند توليد إجابات طويلة، كما تعيد الحاوية تشغيل نفسها كلما أُعيد تشغيل Ollama.',
      en: 'Your legacy API freezes under 20 concurrent requests, hits 504 proxy timeouts on long answers, and restart-loops whenever Ollama restarts.',
    },
    expectedOutcome: {
      ar: 'خدمة FastAPI تمرر اختبارات التحميل المتزامن دون حجب Event Loop، تبث التوكنز عبر SSE، وتفشل بأمان بـ HTTP 503 منظم عند تعطل المنبع.',
      en: 'A FastAPI service handling concurrent load without blocking the event loop, streaming tokens via SSE, and returning structured HTTP 503 when upstream is unavailable.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-102', 'AIB-301'],
    references: [
      {
        title: { ar: 'توثيق FastAPI الرسمي', en: 'FastAPI Official Documentation' },
        url: 'https://fastapi.tiangolo.com/',
        publisher: 'FastAPI',
      },
    ],
    milestones: [
      {
        id: 'ms-301-1',
        title: { ar: '١. إزالة الحجب عن Event Loop وتفعيل عميل httpx مشترك', en: '1. Non-Blocking Event Loop & Shared httpx.AsyncClient' },
        description: {
          ar: 'إدارة httpx.AsyncClient داخل lifespan مع مهلات صريحة وتجربة محاكي خط أنابيب FastAPI.',
          en: 'Manage a shared httpx.AsyncClient inside FastAPI lifespan with explicit connect/read timeouts.',
        },
        linkedLessonSlug: 'aib-301-async-event-loop',
        acceptanceCriteria: [
          { ar: 'عدم استخدام requests أو time.sleep داخل أي دالة async def.', en: 'Zero blocking requests or time.sleep inside async def handlers.' },
        ],
        deliverables: [
          { ar: 'نقطة /v1/ask بعقود Pydantic v2 لمدخلات ومخرجات الطلب.', en: '/v1/ask endpoint with Pydantic v2 request/response schemas.' },
        ],
      },
      {
        id: 'ms-301-2',
        title: { ar: '٢. بث SSE وإعادة المحاولة المحدودة وفحوصات /healthz و /readyz', en: '2. SSE Streaming, Bounded Retries & Liveness/Readiness Probes' },
        description: {
          ar: 'تطبيق StreamingResponse بصيغة text/event-stream مع دالة Backoff محدودة وفصل فحص الحياة عن الجاهزية.',
          en: 'Implement StreamingResponse (text/event-stream), bounded backoff for 503/timeouts, and separate /healthz + /readyz.',
        },
        linkedLessonSlug: 'aib-301-sse-timeouts-healthchecks',
        acceptanceCriteria: [
          { ar: '/healthz تعيد 200 فوراً بدون استدعاء خارجي، و /readyz تعيد 503 عند غياب المنبع.', en: '/healthz returns 200 locally; /readyz returns 503 when upstream dependencies are unreachable.' },
        ],
        deliverables: [
          { ar: 'اجتياز تحدي compute_retry_delay في مختبر Python وحل حادث 503 في Incident Triage.', en: 'Pass compute_retry_delay in the Python Sandbox and resolve the 503 Incident Triage lab.' },
        ],
      },
    ],
    rubric: [
      { ar: 'Event Loop نظيف بالكامل بدون استدعاءات متزامنة حاجبة.', en: 'Clean non-blocking event loop under concurrent requests.' },
      { ar: 'مهلات صريحة وإعادة محاولة محدودة للأخطاء العابرة فقط (503/Timeout).', en: 'Explicit timeouts and bounded retries restricted to transient 503/timeout failures.' },
      { ar: 'فصل صريح بين /healthz و /readyz وبث SSE مع ترويسة X-Accel-Buffering: no.', en: 'Clean /healthz vs /readyz split and SSE with X-Accel-Buffering: no.' },
    ],
  },
  {
    id: 'proj-aib302-rag-eval',
    slug: 'grounded-rag-service',
    courseCode: 'AIB-302',
    qualityStatus: 'approved',
    title: {
      ar: 'مشروع AIB-302: خدمة RAG هجينة موثّقة المصادر مع تقييم الاسترجاع والرفض الآمن',
      en: 'AIB-302 Project: Citation-Grounded Hybrid RAG Service with Retrieval Evals',
    },
    summary: {
      ar: 'بناء خدمة RAG خلفية تدمج البحث الدلالي واللفظي (BM25 + Dense عبر RRF)، وتعيد استشهادات مرجعية دقيقة مع سياسة رفض آمنة وتقييم آلي لـ Recall@K و Faithfulness.',
      en: 'Build a Hybrid RAG backend fusing Dense + BM25 via RRF, returning verifiable chunk citations, enforcing grounded refusal thresholds, and measuring Recall@K & Faithfulness.',
    },
    scenario: {
      ar: 'أطلقت الشركة مساعداً للوثائق التقنية، لكنه يخترع أوامر غير موجودة عندما يُسأل عن موضوع خارج الدليل ويفشل في العثور على رموز الأخطاء الدقيقة.',
      en: 'Your company launched a docs assistant, but it invents nonexistent commands for out-of-scope questions and misses exact error codes during retrieval.',
    },
    expectedOutcome: {
      ar: 'نظام RAG هجين مع مجموعة اختبار ذهبية (20+ سؤالاً)، يحقق Recall@5 مرتفعاً على الاستعلامات الدلالية واللفظية ويلتزم بنسبة 100% بالرفض الآمن عند غياب الدليل.',
      en: 'A Hybrid RAG service evaluated against a 20+ query golden dataset achieving high Recall@5 across lexical & semantic queries and 100% safe abstention on unanswerable prompts.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-301', 'AIB-302'],
    references: [
      {
        title: { ar: 'توثيق pgvector الرسمي', en: 'pgvector Official Documentation' },
        url: 'https://github.com/pgvector/pgvector',
        publisher: 'pgvector',
      },
      {
        title: { ar: 'ورقة RAG الأصلية', en: 'Retrieval-Augmented Generation Paper' },
        url: 'https://arxiv.org/abs/2005.11401',
        publisher: 'arXiv',
      },
    ],
    milestones: [
      {
        id: 'ms-rag-1',
        title: { ar: '١. خط التقطيع المتداخل والبيانات الوصفية للمصدر', en: '1. Overlapping Chunking & Source Metadata Pipeline' },
        description: {
          ar: 'تحديد حجم المقطع والتداخل (10%–20%) وحفظ doc_id, chunk_index, و section_title مع كل مقطع.',
          en: 'Implement sliding-window chunking with 10%–20% overlap while preserving doc_id, chunk_index, and section metadata.',
        },
        linkedLessonSlug: 'aib-302-rag-foundations',
        acceptanceCriteria: [
          { ar: 'اجتياز تحدي chunk_text في مختبر Python وتجربة التقطيع في RAG Playground.', en: 'Pass chunk_text in Python Sandbox and validate chunking tradeoffs in RAG Playground.' },
        ],
        deliverables: [
          { ar: 'وحدة التقطيع مع اختبارات الحالات الحدية (نص قصير، تداخل غير صالح).', en: 'Chunking module with edge-case tests (short text, invalid overlap >= chunk_size).' },
        ],
      },
      {
        id: 'ms-rag-2',
        title: { ar: '٢. دمج البحث الهجين (RRF) وتقييم Recall@K وسياسة الرفض', en: '2. Hybrid RRF Fusion, Recall@K Eval & Grounded Refusal' },
        description: {
          ar: 'دمج نتائج BM25 و Cosine عبر Reciprocal Rank Fusion وفرض عتبة ثقة تمنع التوليد بدون دليل.',
          en: 'Fuse BM25 + Cosine rankings via RRF and enforce a minimum confidence threshold for grounded abstention.',
        },
        linkedLessonSlug: 'aib-302-hybrid-eval-grounding',
        acceptanceCriteria: [
          { ar: 'عدم توليد إجابة عند غياب أدلة كافية فوق العتبة، وإرفاق [doc_id#chunk] لكل ادعاء.', en: 'Refuses when evidence falls below threshold and attaches [doc_id#chunk] citations to every claim.' },
        ],
        deliverables: [
          { ar: 'ملف تقييم evals/golden_rag.jsonl وتقرير مقاييس Recall@K و Refusal Accuracy.', en: 'evals/golden_rag.jsonl benchmark and metrics report for Recall@K and Refusal Accuracy.' },
        ],
      },
    ],
    rubric: [
      { ar: 'عدم توليد إجابة عند غياب أدلة كافية في المقاطع المسترجعة (عتبة رفض صريحة).', en: 'Explicit refusal/abstention when retrieved context lacks sufficient evidence.' },
      { ar: 'إرفاق معرف المصدر ورقم المقطع مع كل ادعاء في الإجابة.', en: 'Source ID and chunk index attached to every generated claim.' },
      { ar: 'فصل تقييم المسترجع (Recall@K) عن تقييم المولّد (Faithfulness) في التقرير.', en: 'Separate Retriever (Recall@K) and Generator (Faithfulness) evaluation metrics.' },
    ],
  },
];
