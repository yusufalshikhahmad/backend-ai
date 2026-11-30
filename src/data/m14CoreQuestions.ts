import { QuizQuestion } from '../types/academy';

export const M14_CORE_QUESTIONS: Record<string, QuizQuestion> = {
  // =========================================================================
  // AIB-101: Python Fundamentals for AI Backend (4 questions)
  // =========================================================================
  'q-aib101-pathlib-encoding': {
    id: 'q-aib101-pathlib-encoding',
    lessonId: 'aib-101-types-pathlib-json',
    courseCode: 'AIB-101',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'foundational',
    skillTags: ['python-fundamentals', 'pathlib', 'cross-os'],
    sourceRef: 'AIB-101 • Lesson 1 — pathlib & UTF-8 File I/O',
    references: [
      {
        title: { ar: 'توثيق Python الرسمي: وحدة pathlib', en: 'Python Official Docs: pathlib' },
        url: 'https://docs.python.org/3/library/pathlib.html',
        publisher: 'Python Software Foundation',
      },
    ],
    prompt: {
      ar: 'ما الطريقة الأكثر أماناً وموثوقية لقراءة ملف سجل باللغة العربية أو الإنجليزية بحيث يعمل الكود نفسه على Linux و Windows بدون أخطاء مسارات أو ترميز؟',
      en: 'Which approach reliably reads an Arabic/English log file across both Linux and Windows without path separator or encoding bugs?',
    },
    options: [
      {
        ar: 'استخدام Path("logs") / "api.log" مع read_text(encoding="utf-8")',
        en: 'Using Path("logs") / "api.log" with read_text(encoding="utf-8")',
      },
      {
        ar: 'دمج المسار يدوياً بـ "logs\\\\" + "api.log" واستخدام open() بدون encoding',
        en: 'Manually concatenating "logs\\\\" + "api.log" and calling open() without encoding',
      },
      {
        ar: 'استخدام مسار مطلق ثابت "/home/user/logs/api.log" داخل الشيفرة المصدرية',
        en: 'Hardcoding an absolute path "/home/user/logs/api.log" inside source code',
      },
      {
        ar: 'قراءة الملف بوضع ثنائي "rb" وطباعة البايتات الخام للمستخدم مباشرة',
        en: 'Reading the file in binary mode "rb" and returning raw bytes directly as text',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'فكّر في الفارق بين فاصل المسار (/) في Linux و (\\) في Windows، والترميز الافتراضي cp1252 على Windows.',
        en: 'Think about path separators (/ vs \\) and Windows defaulting to cp1252 when encoding is omitted.',
      },
      {
        ar: 'وحدة pathlib تعالج فواصل نظام التشغيل تلقائياً، وتمرير encoding="utf-8" يضمن قراءة النصوص متعددة اللغات بأمان.',
        en: 'pathlib.Path handles OS separators automatically, and encoding="utf-8" prevents UnicodeDecodeError.',
      },
      {
        ar: 'الخيار الأول يجمع بين Path("logs") / "api.log" و encoding="utf-8".',
        en: 'Option 1 combines Path("logs") / "api.log" with explicit encoding="utf-8".',
      },
    ],
    explanation: {
      ar: 'استخدام pathlib.Path مع عامل / يبني مساراً صحيحاً لكل نظام تشغيل، وتحديد encoding="utf-8" يمنع تعطل القراءة على Windows عند وجود أحرف عربية أو رموز Unicode.',
      en: 'pathlib.Path with / builds OS-native paths cleanly, while explicit encoding="utf-8" prevents UnicodeDecodeError on Windows where the locale default is often cp1252.',
    },
    misconceptionNote: {
      ar: 'ترك open(path) بدون encoding="utf-8" قد يعمل صدفة على Linux لكنه ينهار فجأة عند تشغيل الفريق على Windows.',
      en: 'Omitting encoding="utf-8" may silently pass on Linux yet crash immediately on a Windows workstation.',
    },
    osVariants: {
      windows: {
        misconceptionNote: {
          ar: 'على Windows تحديداً، يتسبب إهمال encoding="utf-8" في خطأ UnicodeDecodeError مع ملفات JSON/JSONL العربية لأن الترميز الافتراضي غالباً cp1252.',
          en: 'Specifically on Windows, omitting encoding="utf-8" triggers UnicodeDecodeError on UTF-8 JSONL datasets because the legacy locale defaults to cp1252.',
        },
      },
    },
  },

  'q-aib101-jsonl-vs-json': {
    id: 'q-aib101-jsonl-vs-json',
    lessonId: 'aib-101-types-pathlib-json',
    courseCode: 'AIB-101',
    qualityStatus: 'approved',
    type: 'multiple_select',
    difficulty: 'applied',
    skillTags: ['python-fundamentals', 'json', 'streaming-io'],
    sourceRef: 'AIB-101 • Lesson 1 — JSONL Dataset Pipelines',
    references: [
      {
        title: { ar: 'توثيق Python الرسمي: وحدة json', en: 'Python Official Docs: json module' },
        url: 'https://docs.python.org/3/library/json.html',
        publisher: 'Python Software Foundation',
      },
    ],
    prompt: {
      ar: 'لماذا يفضّل مهندسو الذكاء الاصطناعي صيغة JSON Lines (.jsonl) لتخزين مجموعات التدريب والتقييم الكبيرة مقارنة بملف JSON واحد ضخم؟ (اختر كل ما ينطبق)',
      en: 'Why do AI engineers prefer JSON Lines (.jsonl) over a single massive JSON array for training and evaluation datasets? (Select all that apply)',
    },
    options: [
      {
        ar: 'يمكن قراءتها سطراً بسطر (Streaming) باستهلاك ثابت ومنخفض للذاكرة RAM',
        en: 'It can be streamed line-by-line with constant, low RAM usage',
      },
      {
        ar: 'يمكن إلحاق سجل جديد في نهاية الملف (Append) دون إعادة تحليل الملف بالكامل',
        en: 'New records can be appended without parsing and rewriting the entire file',
      },
      {
        ar: 'سجل واحد معطوب لا يمنع عزل الخطأ ومتابعة فحص بقية السطور بـ try/except',
        en: 'A single malformed line can be isolated with try/except without losing the rest',
      },
      {
        ar: 'ملفات JSONL مشفّرة تلقائياً ولا تحتاج لضبط صلاحيات الملفات',
        en: 'JSONL files are encrypted automatically and need no file permissions',
      },
    ],
    correctIndices: [0, 1, 2],
    hints: [
      {
        ar: 'تخيل ملف بيانات تقييم بحجم 8GB: ماذا يحدث لو استدعيت json.load() على مصفوفة JSON واحدة؟',
        en: 'Imagine an 8GB eval dataset: what happens if you call json.load() on one huge JSON array?',
      },
      {
        ar: 'JSONL هي مجرد نصوص عادية (سطر لكل كائن JSON)، لذا تدعم التدفق والإلحاق وعزل السطر المعطوب — لكنها ليست مشفرة.',
        en: 'JSONL is plain text (one JSON object per line): great for streaming, appending, and fault isolation—not encryption.',
      },
      {
        ar: 'الخيارات الثلاثة الأولى صحيحة؛ الخيار الرابع (التشفير التلقائي) غير صحيح.',
        en: 'The first three options are true; option 4 (automatic encryption) is false.',
      },
    ],
    explanation: {
      ar: 'صيغة JSONL تتيح التكرار السطري عبر المولدات (Generators) باستهلاك O(1) للذاكرة، وإضافة سجلات جديدة بسرعة، وتجاوز السطور التالفة مع تسجيل تحذير منظم.',
      en: 'JSONL enables O(1)-memory streaming via generators, fast append-only writes, and per-line fault isolation when handling real-world logs and fine-tuning datasets.',
    },
    misconceptionNote: {
      ar: 'استخدام json.load() على ملفات بيانات ضخمة سبب شائع لنفاد الذاكرة (OOMKilled) داخل حاويات معالجة البيانات.',
      en: 'Calling json.load() on multi-gigabyte dataset files is a frequent cause of container OOMKilled crashes.',
    },
  },

  'q-aib101-generator-memory': {
    id: 'q-aib101-generator-memory',
    lessonId: 'aib-101-functions-errors-cli',
    courseCode: 'AIB-101',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['python-fundamentals', 'generators', 'exceptions'],
    sourceRef: 'AIB-101 • Lesson 2 — Generators & Defensive Exceptions',
    references: [
      {
        title: { ar: 'توثيق Python: المولّدات (Generators)', en: 'Python Docs: Generators & Iterators' },
        url: 'https://docs.python.org/3/howto/functional.html#generators',
        publisher: 'Python Software Foundation',
      },
    ],
    prompt: {
      ar: 'ما الفارق العملي الجوهري بين استخدام yield داخل دالة قراءة سجلات وبين تجميع كل النتائج داخل list ثم إرجاعها بـ return؟',
      en: 'What is the core practical difference between using yield in a log-reader function versus collecting all records in a list and returning it?',
    },
    options: [
      {
        ar: 'yield ينتج عنصراً واحداً عند الطلب (Lazy Evaluation) فلا يحمّل الملف كاملاً في الذاكرة',
        en: 'yield produces one item on demand (lazy evaluation) without loading the entire file into memory',
      },
      {
        ar: 'yield يشغّل الدالة تلقائياً على بطاقة GPU لتسريع القراءة',
        en: 'yield automatically executes the function on a GPU for faster reading',
      },
      {
        ar: 'yield يمنع حدوث أي استثناءات (Exceptions) أثناء تحليل JSON',
        en: 'yield prevents any exceptions from occurring during JSON parsing',
      },
      {
        ar: 'لا يوجد فرق في الذاكرة؛ كلاهما ينسخ الملف بالكامل إلى RAM أولاً',
        en: 'There is no memory difference; both copy the full file into RAM first',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'تذكر كيف يعمل التقييم الكسول (Lazy Evaluation) عند معالجة مليون سطر سجل.',
        en: 'Recall how lazy evaluation behaves when iterating over one million log lines.',
      },
      {
        ar: 'دالة yield توقف تنفيذها مؤقتاً بعد كل عنصر وتستأنف عند طلب العنصر التالي فقط.',
        en: 'A yield generator pauses after each item and resumes only when the caller asks for the next item.',
      },
      {
        ar: 'الخيار الأول يصف التقييم الكسول وتقليل استهلاك الذاكرة بدقة.',
        en: 'Option 1 accurately describes lazy evaluation and constant memory usage.',
      },
    ],
    explanation: {
      ar: 'المولّدات بـ yield تحافظ على ذاكرة ثابتة بغض النظر عن حجم ملف السجلات أو مجموعة البيانات، وهي أساس خطوط معالجة البيانات الخلفية.',
      en: 'Generators using yield maintain constant memory regardless of file size, forming the backbone of scalable backend ETL and inference batching.',
    },
    misconceptionNote: {
      ar: 'تذكر أن المولّد يُستهلك مرة واحدة فقط؛ إذا احتجت لإعادة التكرار عليه مرتين يجب إعادة استدعاء الدالة أو حفظ ملخص النتائج.',
      en: 'Remember that a generator is single-pass; iterating it twice yields nothing on the second pass unless recreated.',
    },
  },

  'q-aib101-cli-rubric': {
    id: 'q-aib101-cli-rubric',
    lessonId: 'aib-101-functions-errors-cli',
    courseCode: 'AIB-101',
    qualityStatus: 'approved',
    type: 'short_answer',
    assessmentMode: 'self_rubric',
    difficulty: 'applied',
    skillTags: ['python-fundamentals', 'error-handling', 'cli-design'],
    sourceRef: 'AIB-101 • Lesson 2 — Defensive Exception Handling',
    references: [
      {
        title: { ar: 'توثيق Python: معالجة الأخطاء والاستثناءات', en: 'Python Docs: Errors and Exceptions' },
        url: 'https://docs.python.org/3/tutorial/errors.html',
        publisher: 'Python Software Foundation',
      },
    ],
    prompt: {
      ar: 'لماذا يُعدّ استخدام except Exception: pass الصامت (Bare/Silent Catch) خطراً هندسياً في سكربتات تجهيز بيانات AI؟ اكتب إجابة مختصرة ثم قارنها بالمعيار.',
      en: 'Why is a silent except Exception: pass dangerous in AI data-prep scripts? Write a concise answer and self-check against the rubric.',
    },
    rubricChecklist: [
      { ar: 'أوضحت أنه يُخفي الأخطاء الحقيقية مثل تلف ملفات JSON أو أخطاء البرمجة (KeyError/TypeError).', en: 'Explained that it hides real failures such as corrupted JSON or programming bugs.' },
      { ar: 'أشرت إلى أنه ينتج بيانات ناقصة أو مشوهة بصمت (Silent Data Corruption) دون علم المهندس.', en: 'Noted that it causes silent data corruption or dropped records without alerting the engineer.' },
      { ar: 'اقترحت البديل الصحيح: التقاط استثناء محدد (مثل json.JSONDecodeError) مع تسجيل السياق وعدد السطور المرفوضة.', en: 'Proposed the fix: catch a specific exception (e.g., json.JSONDecodeError), log context, and track skipped counts.' },
    ],
    hints: [
      {
        ar: 'تخيل أن 40% من بيانات التدريب فشل تحليلها ولم يطبع السكربت أي رسالة خطأ!',
        en: 'Imagine 40% of your training records failed to parse and the script exited with code 0!',
      },
      {
        ar: 'القاعدة الذهبية: التقط الاستثناء الأضيق الممكن وسجّله بوضوح أو أوقف التشغيل عند تجاوز عتبة الأخطاء.',
        en: 'Golden rule: catch the narrowest expected exception, log structured context, and fail fast if error rates spike.',
      },
      {
        ar: 'اذكر: إخفاء الأعطال، تلف البيانات الصامت، والبديل باستخدام استثناء محدد مثل json.JSONDecodeError.',
        en: 'Include: masked bugs, silent data loss, and catching narrow exceptions like json.JSONDecodeError.',
      },
    ],
    explanation: {
      ar: 'ابتلاع الاستثناءات بصمت يحوّل الأعطال الواضحة إلى تدهور صامت في جودة النموذج. الهندسة الاحترافية تلتقط فقط الاستثناءات المتوقعة (مثل JSONDecodeError) مع عدّاد وتسجيل واضح.',
      en: 'Swallowing exceptions turns loud bugs into silent model quality degradation. Production scripts catch only narrow expected exceptions with explicit counters and structured logs.',
    },
    misconceptionNote: {
      ar: 'منع انهيار السكربت ليس هدفاً بحد ذاته؛ إخراج بيانات ناقصة بصمت أسوأ بكثير من فشل صريح مبكر (Fail Fast).',
      en: 'Preventing a crash at all costs is wrong; silent data loss is far worse than an explicit fail-fast error.',
    },
  },

  // =========================================================================
  // AIB-102: Professional Python Engineering (4 questions)
  // =========================================================================
  'q-aib102-pydantic-runtime': {
    id: 'q-aib102-pydantic-runtime',
    lessonId: 'aib-102-typing-pydantic-v2',
    courseCode: 'AIB-102',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'foundational',
    skillTags: ['professional-python', 'typing', 'pydantic'],
    sourceRef: 'AIB-102 • Lesson 1 — Type Hints vs Pydantic v2 Runtime Validation',
    references: [
      {
        title: { ar: 'توثيق Pydantic v2 الرسمي', en: 'Pydantic v2 Official Documentation' },
        url: 'https://docs.pydantic.dev/latest/',
        publisher: 'Pydantic',
      },
    ],
    prompt: {
      ar: 'ما الفرق الجوهري بين Type Hints القياسية في Python (مثل temperature: float) وبين التحقق عبر نموذج Pydantic BaseModel؟',
      en: 'What is the core difference between standard Python type hints (e.g., temperature: float) and a Pydantic BaseModel?',
    },
    options: [
      {
        ar: 'Type Hints لا تُفرض تلقائياً وقت التشغيل (Runtime)، بينما Pydantic يتحقق من البيانات الفعلية ويرفض القيم المخالفة عبر ValidationError',
        en: 'Type hints are not enforced at runtime, whereas Pydantic validates actual incoming data and raises ValidationError on violations',
      },
      {
        ar: 'Type Hints تمنع Python من تشغيل الكود إذا جاءت قيمة نصية من طلب HTTP',
        en: 'Type hints automatically reject string payloads from HTTP requests at runtime',
      },
      {
        ar: 'Pydantic يعمل فقط مع قواعد البيانات ولا يدعم JSON أو متغيرات البيئة',
        en: 'Pydantic only works with SQL databases and does not support JSON or environment settings',
      },
      {
        ar: 'لا يوجد فرق؛ مفسّر CPython يتحقق من كل Type Hint تلقائياً بنفس سرعة Pydantic',
        en: 'There is no difference; CPython enforces every type hint automatically at runtime',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'جرّب تمرير نص "hot" إلى دالة def ask(temp: float) في Python العادي — هل يرفضها المفسّر فوراً؟',
        en: 'Try passing "hot" to def ask(temp: float) in plain Python—does CPython block it automatically?',
      },
      {
        ar: 'فاحصات الأنواع مثل mypy/pyright تعمل قبل التشغيل (Static)، بينما Pydantic يحمي حدود النظام وقت التشغيل (Runtime).',
        en: 'Static checkers (mypy/pyright) run before execution, while Pydantic validates untrusted payloads at runtime.',
      },
      {
        ar: 'الخيار الأول يوضح بدقة دور Pydantic عند حدود الـ API وملفات الإعدادات.',
        en: 'Option 1 accurately explains Pydantic runtime enforcement at API and config boundaries.',
      },
    ],
    explanation: {
      ar: 'تلميحات الأنواع تفيد القارئ وأدوات التحليل الساكن (mypy/Ruff)، لكنها لا توقف البيانات الفاسدة القادمة من الشبكة؛ هنا يأتي دور Pydantic v2 لفرض القيود مثل Field(ge=0.0, le=2.0) وقت التشغيل.',
      en: 'Type hints help static analyzers and IDE ergonomics, but CPython ignores them at runtime. Pydantic v2 enforces schemas and bounds (e.g., Field(ge=0.0, le=2.0)) on real network and config inputs.',
    },
    misconceptionNote: {
      ar: 'كتابة def predict(top_k: int) لا تمنع وصول top_k = -5 أو top_k = "abc" من العميل بدون تحقق فعلي وقت التشغيل.',
      en: 'Annotating top_k: int does not stop a caller from sending top_k = -5 or "abc" unless validated at runtime.',
    },
  },

  'q-aib102-structured-logging': {
    id: 'q-aib102-structured-logging',
    lessonId: 'aib-102-typing-pydantic-v2',
    courseCode: 'AIB-102',
    qualityStatus: 'approved',
    type: 'matching',
    difficulty: 'applied',
    skillTags: ['professional-python', 'logging', 'observability'],
    sourceRef: 'AIB-102 • Lesson 1 — Structured Logging & Contracts',
    references: [
      {
        title: { ar: 'دليل Python الرسمي للتسجيل (Logging)', en: 'Python Official Logging HOWTO' },
        url: 'https://docs.python.org/3/howto/logging.html',
        publisher: 'Python Software Foundation',
      },
    ],
    prompt: {
      ar: 'طابق بين كل ممارسة هندسية في بايثون الاحترافية وبين أثرها المباشر في الإنتاج:',
      en: 'Match each professional Python practice to its direct production impact:',
    },
    matchingPairs: [
      {
        id: 'p1',
        left: { ar: 'Pydantic BaseSettings', en: 'Pydantic BaseSettings' },
        right: { ar: 'يفشل مبكراً عند الإقلاع إذا غاب متغير بيئة مطلوب مثل OLLAMA_BASE_URL', en: 'Fails fast on boot if a required env var like OLLAMA_BASE_URL is missing' },
      },
      {
        id: 'p2',
        left: { ar: 'Structured JSON Logging', en: 'Structured JSON Logging' },
        right: { ar: 'يتيح تصفية الحوادث حسب request_id و latency_ms و status_code آلياً', en: 'Enables automated filtering by request_id, latency_ms, and status_code' },
      },
      {
        id: 'p3',
        left: { ar: 'Redaction Filter في السجل', en: 'Log Redaction Filter' },
        right: { ar: 'يمنع تسرب رموز Authorization ومفاتيح API إلى ملفات السجلات', en: 'Prevents Authorization tokens and API keys from leaking into logs' },
      },
    ],
    hints: [
      {
        ar: 'اربط كل أداة بالوظيفة الأساسية التي تحلها: الإعدادات، البحث في السجل، وحماية الأسرار.',
        en: 'Map each tool to its primary concern: config validation, queryable logs, and secret hygiene.',
      },
      {
        ar: 'BaseSettings مسؤول عن التحقق من .env عند الإقلاع، و Redaction يحجب الأسرار.',
        en: 'BaseSettings validates .env on boot, while redaction strips sensitive headers.',
      },
      {
        ar: 'طابق: BaseSettings → فشل مبكر للإعدادات، JSON Logging → تصفية request_id، Redaction → منع تسرب المفاتيح.',
        en: 'Match: BaseSettings → fail-fast env boot, JSON Logging → queryable fields, Redaction → secret scrubbing.',
      },
    ],
    explanation: {
      ar: 'الجمع بين التحقق الصارم للإعدادات والتسجيل المنظم وحجب الأسرار يختصر وقت تشخيص أعطال الإنتاج (MTTR) من ساعات إلى دقائق دون مخاطر أمنية.',
      en: 'Combining fail-fast settings validation, structured JSON logs, and secret redaction cuts incident MTTR from hours to minutes safely.',
    },
    misconceptionNote: {
      ar: 'استخدام print() العشوائي في الخدمات الخلفية لا يوفّر مستويات شدة (INFO/WARN/ERROR) ولا يسهل تحليله في أدوات المراقبة.',
      en: 'Raw print() calls lack severity levels, timestamps, and structured fields required by production observability stacks.',
    },
  },

  'q-aib102-pytest-order': {
    id: 'q-aib102-pytest-order',
    lessonId: 'aib-102-pytest-ruff-uv-packaging',
    courseCode: 'AIB-102',
    qualityStatus: 'approved',
    type: 'ordering',
    difficulty: 'applied',
    skillTags: ['professional-python', 'pytest', 'ci-pipeline'],
    sourceRef: 'AIB-102 • Lesson 2 — Reproducible CI Quality Gate',
    references: [
      {
        title: { ar: 'توثيق pytest الرسمي', en: 'pytest Official Documentation' },
        url: 'https://docs.pytest.org/en/stable/',
        publisher: 'pytest',
      },
      {
        title: { ar: 'توثيق Astral Ruff', en: 'Astral Ruff Documentation' },
        url: 'https://docs.astral.sh/ruff/',
        publisher: 'Astral',
      },
    ],
    prompt: {
      ar: 'رتّب خطوات بوابة الجودة القياسية لمشروع بايثون احترافي من التثبيت الحتمي حتى التحقق الكامل قبل الدمج (CI Pipeline):',
      en: 'Order the standard CI quality-gate steps for a professional Python project from deterministic install to verification:',
    },
    options: [
      { ar: 'مزامنة الاعتماديات المقفلة عبر uv sync --frozen', en: 'Install locked dependencies with uv sync --frozen' },
      { ar: 'فحص الصياغة والأخطاء الساكنة عبر uv run ruff check .', en: 'Run static lint checks with uv run ruff check .' },
      { ar: 'تشغيل اختبارات الوحدة والعقود عبر uv run pytest -q', en: 'Execute unit and contract tests via uv run pytest -q' },
      { ar: 'بناء الحزمة أو صورة الحاوية بعد نجاح الاختبارات فقط', en: 'Build the release wheel or container image only after tests pass' },
    ],
    correctIndices: [0, 1, 2, 3],
    hints: [
      {
        ar: 'لا يمكنك تشغيل Ruff أو pytest قبل تثبيت البيئة والاعتماديات من ملف القفل.',
        en: 'You cannot run Ruff or pytest before syncing locked dependencies.',
      },
      {
        ar: 'الفحص السريع (Ruff) يسبق الاختبارات الأبطأ (pytest)، والبناء يأتي في النهاية كشرط بعد النجاح.',
        en: 'Fast static linting (ruff) precedes unit tests (pytest), and packaging/building comes last.',
      },
      {
        ar: 'الترتيب الصحيح: 1) uv sync --frozen → 2) ruff check → 3) pytest → 4) بناء الإصدار.',
        en: 'Correct order: 1) uv sync --frozen → 2) ruff check → 3) pytest → 4) build artifact.',
      },
    ],
    explanation: {
      ar: 'تشغيل البوابة بهذا الترتيب يضمن بيئة متطابقة عبر uv.lock ويكتشف أخطاء الصياغة في أجزاء من الثانية قبل تشغيل الاختبارات ثم البناء.',
      en: 'This sequence guarantees reproducible environments via uv.lock, catches syntax/style defects in milliseconds, validates behavior with pytest, and gates release builds.',
    },
    misconceptionNote: {
      ar: 'تثبيت الحزم بـ pip install بدون ملف قفل يجعل خط CI غير حتمي وقد يتعطل فجأة عند صدور تحديث فرعي لمكتبة.',
      en: 'Running unpinned pip install makes CI non-deterministic and vulnerable to surprise upstream breaking releases.',
    },
  },

  'q-aib102-fixture-isolation': {
    id: 'q-aib102-fixture-isolation',
    lessonId: 'aib-102-pytest-ruff-uv-packaging',
    courseCode: 'AIB-102',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['professional-python', 'pytest', 'test-isolation'],
    sourceRef: 'AIB-102 • Lesson 2 — pytest tmp_path & Monkeypatch',
    references: [
      {
        title: { ar: 'توثيق pytest: tmp_path و monkeypatch', en: 'pytest Docs: tmp_path & monkeypatch' },
        url: 'https://docs.pytest.org/en/stable/how-to/tmp_path.html',
        publisher: 'pytest',
      },
    ],
    prompt: {
      ar: 'عند اختبار دالة تقرأ ملف إعدادات ومتغيرات بيئة في pytest، ما الممارسة الصحيحة لضمان عزل الاختبار على Linux و Windows؟',
      en: 'When testing a function that reads config files and env vars in pytest, what ensures strict isolation across Linux and Windows?',
    },
    options: [
      {
        ar: 'استخدام fixture المدمجة tmp_path للملفات المؤقتة و monkeypatch.setenv() لمتغيرات البيئة',
        en: 'Using built-in tmp_path fixture for temp files and monkeypatch.setenv() for environment variables',
      },
      {
        ar: 'تعديل ملف .env الحقيقي للمشروع أثناء الاختبار ثم محاولة استعادته يدوياً',
        en: 'Mutating the project’s real .env file during tests and restoring it manually',
      },
      {
        ar: 'إنشاء ملفات داخل /tmp/test.env ثابت المسار بدون تنظيف',
        en: 'Writing to a hardcoded /tmp/test.env path without cleanup',
      },
      {
        ar: 'تخطي اختبار دوال الإعدادات لأنها تعتمد على نظام التشغيل',
        en: 'Skipping tests for config loaders because they touch the OS',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'مسار /tmp غير موجود أصلاً على Windows! و os.environ[...] المباشر يلوّث الاختبارات التالية.',
        en: '/tmp does not exist on Windows, and mutating os.environ directly leaks state into subsequent tests.',
      },
      {
        ar: 'tmp_path ينشئ مجلداً فريداً بصيغة pathlib.Path لكل اختبار، و monkeypatch يعيد البيئة لحالتها تلقائياً بعد انتهاء الاختبار.',
        en: 'tmp_path provides an isolated pathlib.Path per test, and monkeypatch automatically rolls back env mutations.',
      },
      {
        ar: 'الخيار الأول هو النمط المعياري في pytest لعزل الملفات والبيئة عبر الأنظمة.',
        en: 'Option 1 is the idiomatic pytest pattern for cross-OS file and env isolation.',
      },
    ],
    explanation: {
      ar: 'توفّر tmp_path مجلدات معزولة ككائنات Path تعمل بتطابق على Linux و Windows، ويضمن monkeypatch عدم تسرب متغيرات البيئة بين الاختبارات.',
      en: 'tmp_path hands each test a fresh pathlib.Path directory on both Linux and Windows, while monkeypatch restores environment variables automatically on teardown.',
    },
    misconceptionNote: {
      ar: 'كتابة مسار /tmp/... داخل اختبارات Python يسبب فشلاً فورياً لمطوري Windows؛ استخدم tmp_path دائماً.',
      en: 'Hardcoding /tmp/... breaks Windows contributors immediately; always prefer pytest’s tmp_path.',
    },
  },

  // =========================================================================
  // AIB-110: Linear Algebra & Calculus for AI (4 questions)
  // =========================================================================
  'q-aib110-cosine-vs-dot': {
    id: 'q-aib110-cosine-vs-dot',
    lessonId: 'aib-110-vectors-cosine-tensors',
    courseCode: 'AIB-110',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'foundational',
    skillTags: ['linear-algebra', 'embeddings', 'cosine-similarity'],
    sourceRef: 'AIB-110 • Lesson 1 — Dot Product & Cosine Similarity',
    references: [
      {
        title: { ar: 'توثيق NumPy الرسمي: الجبر الخطي', en: 'NumPy Official Docs: Linear Algebra' },
        url: 'https://numpy.org/doc/stable/reference/routines.linalg.html',
        publisher: 'NumPy',
      },
    ],
    prompt: {
      ar: 'لماذا يعيد تشابه جيب التمام (Cosine Similarity) القيمة 1.0 للمتجهين a = [1, 2] و b = [10, 20] رغم اختلاف أطوالهما؟',
      en: 'Why does Cosine Similarity return 1.0 for a = [1, 2] and b = [10, 20] despite their very different magnitudes?',
    },
    options: [
      {
        ar: 'لأن القسمة على ||a|| * ||b|| تُلغي أثر الطول وتقيس الزاوية (الاتجاه الدلالي) فقط',
        en: 'Because dividing by ||a|| * ||b|| normalizes magnitude and measures only the angle (semantic direction)',
      },
      {
        ar: 'لأن Cosine Similarity يقيس المسافة الإقليدية بين نهايتي المتجهين',
        en: 'Because Cosine Similarity computes Euclidean distance between vector endpoints',
      },
      {
        ar: 'لأن المتجهين موجبان؛ وأي متجهين موجبين تشابههما 1.0 دائماً',
        en: 'Because both vectors are positive, and all positive vectors have similarity 1.0',
      },
      {
        ar: 'بسبب تقريب الأعداد العشرية في FP16 فقط',
        en: 'Solely because of FP16 floating-point rounding',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'تذكر المعادلة: cos(θ) = (a · b) / (||a|| * ||b||).',
        en: 'Recall the formula: cos(θ) = (a · b) / (||a|| * ||b||).',
      },
      {
        ar: 'المتجه [10, 20] هو ببساطة 10 * [1, 2] — أي أنه يشير في نفس الاتجاه تماماً (الزاوية θ = 0).',
        en: '[10, 20] is simply 10 * [1, 2]—pointing in the exact same direction (θ = 0°, cos(0) = 1).',
      },
      {
        ar: 'الخيار الأول يفسّر التطبيع (Normalization) وقياس الزاوية بدقة.',
        en: 'Option 1 accurately explains magnitude normalization and angular similarity.',
      },
    ],
    explanation: {
      ar: 'تشابه جيب التمام يطبّع كلا المتجهين إلى طول 1 قبل أخذ الضرب النقطي، لذا فهو مثالي لمقارنة معاني النصوص (Embeddings) بصرف النظر عن طول المستند.',
      en: 'Cosine similarity normalizes both vectors to unit length before taking the dot product, making it ideal for comparing text embeddings regardless of document scale.',
    },
    misconceptionNote: {
      ar: 'إذا كانت المتجهات مطبّعة مسبقاً (||v|| = 1) يصبح الضرب النقطي (Inner Product) مطابقاً لـ Cosine Similarity وأسرع حسابياً في pgvector.',
      en: 'When embeddings are pre-normalized to unit length (||v|| = 1), raw dot product equals cosine similarity and computes faster.',
    },
  },

  'q-aib110-zero-vector-edge': {
    id: 'q-aib110-zero-vector-edge',
    lessonId: 'aib-110-vectors-cosine-tensors',
    courseCode: 'AIB-110',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['linear-algebra', 'numerical-stability'],
    sourceRef: 'AIB-110 • Lesson 1 — Numerical Stability in Vector Search',
    references: [
      {
        title: { ar: 'توثيق NumPy: استقرار الحسابات العددية', en: 'NumPy Official Docs: Floating Point Handling' },
        url: 'https://numpy.org/doc/stable/reference/routines.linalg.html',
        publisher: 'NumPy',
      },
    ],
    prompt: {
      ar: 'ما الخطر المباشر عند حساب dot(a, b) / (norm(a) * norm(b)) على بيانات إنتاج حقيقية دون فحص طول المتجه؟',
      en: 'What is the immediate risk of computing dot(a, b) / (norm(a) * norm(b)) on live production vectors without checking vector norms?',
    },
    options: [
      {
        ar: 'القسمة على صفر (ZeroDivisionError أو NaN) إذا أرسل نص فارغ نتج عنه متجه صفري، مما يلوّث ترتيب نتائج RAG',
        en: 'Division by zero (ZeroDivisionError or NaN) on a zero vector, crashing the request or corrupting RAG ranking',
      },
      {
        ar: 'تضاعف حجم مصفوفة KV-Cache بمقدار 4 أضعاف',
        en: 'Quadrupling the LLM KV-Cache size in GPU memory',
      },
      {
        ar: 'تحول نوع المتجه من float32 إلى نص UTF-8',
        en: 'Silently converting the float32 vector into UTF-8 text',
      },
      {
        ar: 'لا يوجد أي خطر لأن Python يعيد 1.0 تلقائياً عند القسمة على صفر',
        en: 'No risk because Python automatically returns 1.0 when dividing by zero',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'ماذا يساوي المقام norm(a) * norm(b) عندما يكون a = [0.0, 0.0]؟',
        en: 'What is the denominator norm(a) * norm(b) when a = [0.0, 0.0]?',
      },
      {
        ar: 'في Python العادي يحدث ZeroDivisionError، وفي NumPy ينتج NaN الذي يفسد عمليات الفرز argsort.',
        en: 'Plain Python raises ZeroDivisionError, while NumPy emits NaN which silently corrupts sorting.',
      },
      {
        ar: 'الخيار الأول يصف خطر القسمة على صفر و NaN في الإنتاج.',
        en: 'Option 1 describes the exact division-by-zero / NaN hazard.',
      },
    ],
    explanation: {
      ar: 'أضف دائماً شرط حماية (if norm_a == 0 or norm_b == 0: return 0.0 أو eps = 1e-12) لضمان عدم انهيار محرك الاسترجاع أو إنتاج قيم NaN.',
      en: 'Always guard with if norm_a == 0 or norm_b == 0: return 0.0 (or clamp with max(denom, 1e-12)) so empty inputs never emit NaN or 500 errors.',
    },
    misconceptionNote: {
      ar: 'في NumPy/PyTorch قد لا ينهار البرنامج عند القسمة على صفر بل يواصل الترتيب بقيمة NaN صامتة تفسد أعلى النتائج!',
      en: 'In NumPy/PyTorch, dividing by zero often produces silent NaN values instead of crashing, silently poisoning top-K ranking.',
    },
  },

  'q-aib110-tensor-shapes': {
    id: 'q-aib110-tensor-shapes',
    lessonId: 'aib-110-matrix-shapes-gradients',
    courseCode: 'AIB-110',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['linear-algebra', 'tensors', 'transformers'],
    sourceRef: 'AIB-110 • Lesson 2 — Tensor Shapes (B, T, D) & Attention Scaling',
    references: [
      {
        title: { ar: 'توثيق PyTorch الرسمي: الموترات (Tensors)', en: 'PyTorch Official Docs: Tensors' },
        url: 'https://pytorch.org/docs/stable/tensors.html',
        publisher: 'PyTorch',
      },
    ],
    prompt: {
      ar: 'إذا كان لدينا موتر استعلام Q وموتر مفاتيح K بأبعاد (B=4, T=128, D=64)، فما أبعاد مصفوفة درجات الانتباه الناتجة عن Q @ K.transpose(-2, -1)؟',
      en: 'Given query tensor Q and key tensor K of shape (B=4, T=128, D=64), what is the shape of the attention score matrix Q @ K.transpose(-2, -1)?',
    },
    options: [
      { ar: '(4, 128, 128) — مصفوفة T×T لكل عنصر في الدفعة B', en: '(4, 128, 128) — a T×T score matrix for each item in batch B' },
      { ar: '(4, 64, 64) — مصفوفة D×D مستقلة عن طول السياق', en: '(4, 64, 64) — a D×D matrix independent of sequence length' },
      { ar: '(128, 64) — يختفي بعد الدفعة B تلقائياً', en: '(128, 64) — batch dimension B disappears automatically' },
      { ar: '(4, 128, 64) — تبقى الأبعاد كما هي دون تغيير', en: '(4, 128, 64) — the shape remains unchanged' },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'عند قلب آخر بُعدين في K يصبح شكله (4, 64, 128).',
        en: 'Transposing the last two dimensions of K turns (4, 128, 64) into (4, 64, 128).',
      },
      {
        ar: 'ضرب مصفوفة (128, 64) في (64, 128) يُلغي البُعد الداخلي 64 ويُبقي (128, 128) لكل دفعة.',
        en: 'Multiplying (128, 64) by (64, 128) contracts 64 and yields (128, 128) per batch item.',
      },
      {
        ar: 'النتيجة هي (4, 128, 128) — وهذا بالضبط سبب نمو الذاكرة تربيعياً O(T²) مع طول السياق T!',
        en: 'The result is (4, 128, 128)—which directly explains the quadratic O(T²) memory cost of standard self-attention!',
      },
    ],
    explanation: {
      ar: 'الأبعاد (B, T, D) @ (B, D, T) -> (B, T, T) تفسّر رياضياً لماذا يتضاعف استهلاك الانتباه القياسي 4 مرات عند مضاعفة طول السياق T مرتين.',
      en: '(B, T, D) @ (B, D, T) -> (B, T, T) mathematically explains why standard attention cost quadruples whenever sequence length T doubles.',
    },
    misconceptionNote: {
      ar: 'كثير من المبتدئين يخلطون بين بُعد التضمين D وبُعد السياق T؛ مراقبة الأبعاد (B, T, D) هي المهارة الأولى لتصحيح أخطاء PyTorch.',
      en: 'Beginners often confuse embedding dimension D with sequence length T; tracking (B, T, D) shapes is the #1 PyTorch debugging skill.',
    },
  },

  'q-aib110-attention-scaling': {
    id: 'q-aib110-attention-scaling',
    lessonId: 'aib-110-matrix-shapes-gradients',
    courseCode: 'AIB-110',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'architectural',
    skillTags: ['linear-algebra', 'calculus', 'gradients'],
    sourceRef: 'AIB-110 • Lesson 2 — Scaled Dot-Product & Vanishing Gradients',
    references: [
      {
        title: { ar: 'ورقة Attention Is All You Need (arXiv)', en: 'Attention Is All You Need (Vaswani et al.)' },
        url: 'https://arxiv.org/abs/1706.03762',
        publisher: 'arXiv',
      },
    ],
    prompt: {
      ar: 'لماذا نقسم ناتج الضرب النقطي Q · K^T على sqrt(d_k) قبل تمريره إلى دالة Softmax؟',
      en: 'Why do Transformers divide Q · K^T by sqrt(d_k) before applying Softmax?',
    },
    options: [
      {
        ar: 'لمنع تضخم تباين القيم مع كبر d_k ودخول Softmax في منطقة التشبّع حيث تتلاشى التدرجات (Vanishing Gradients)',
        en: 'To stop variance from growing with d_k and pushing Softmax into saturation where gradients vanish',
      },
      {
        ar: 'لتحويل الأرقام السالبة إلى أرقام موجبة فقط',
        en: 'Solely to convert negative numbers into positive numbers',
      },
      {
        ar: 'لتقليل عدد التوكنز في السياق إلى النصف',
        en: 'To cut the number of context tokens in half',
      },
      {
        ar: 'لأن بطاقات NVIDIA لا تدعم الضرب النقطي بدون قسمة',
        en: 'Because NVIDIA GPUs cannot execute dot products without division',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'إذا كان لكل عنصر تباين 1، فمجموع d_k نواتج ضرب له تباين d_k وانحراف معياري sqrt(d_k).',
        en: 'If entries have unit variance, summing d_k products gives variance d_k (std sqrt(d_k)).',
      },
      {
        ar: 'القيم الكبيرة جداً تجعل Softmax تعطي 0.999 لتوكن واحد و 0 للباقي، وهناك يصبح المشتق (Gradient) قريباً من الصفر.',
        en: 'Extreme logits make Softmax saturate to ~1 and ~0, driving its derivative (gradient) near zero.',
      },
      {
        ar: 'الخيار الأول يربط التباين الرياضي باستقرار التدرجات في Softmax بدقة.',
        en: 'Option 1 accurately links variance control to preventing vanishing Softmax gradients.',
      },
    ],
    explanation: {
      ar: 'القسمة على sqrt(d_k) تعيد تباين الدرجات إلى ~1، مما يُبقي Softmax في منطقتها الحساسة ويحافظ على تدفق التدرجات أثناء التدريب.',
      en: 'Dividing by sqrt(d_k) restores unit variance, keeping Softmax in its responsive gradient regime during backpropagation.',
    },
    misconceptionNote: {
      ar: 'التطبيع بـ sqrt(d_k) ليس تفصيلة تجميلية؛ بدونه يتعثر تدريب النماذج ذات الأبعاد الكبيرة بسرعة بسبب تشبّع Softmax.',
      en: 'Scaling by sqrt(d_k) is not cosmetic; without it, high-dimensional attention heads quickly saturate and stall training.',
    },
  },

  // =========================================================================
  // AIB-301: FastAPI Backend Engineering (4 questions)
  // =========================================================================
  'q-aib301-event-loop-blocking': {
    id: 'q-aib301-event-loop-blocking',
    lessonId: 'aib-301-async-event-loop',
    courseCode: 'AIB-301',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'foundational',
    skillTags: ['fastapi', 'async-io', 'concurrency'],
    sourceRef: 'AIB-301 • Lesson 1 — FastAPI Event Loop & Blocking Calls',
    references: [
      {
        title: { ar: 'توثيق FastAPI الرسمي: التزامن و async/await', en: 'FastAPI Official Docs: Concurrency and async / await' },
        url: 'https://fastapi.tiangolo.com/async/',
        publisher: 'FastAPI',
      },
    ],
    prompt: {
      ar: 'ماذا يحدث لخادم FastAPI إذا استدعيت مكتبة متزامنة حاجبة (مثل requests.post() أو time.sleep(5)) داخل نقطة نهاية معرّفة بـ async def؟',
      en: 'What happens to a FastAPI server when you call a blocking synchronous library (like requests.post() or time.sleep(5)) inside an async def route?',
    },
    options: [
      {
        ar: 'يتجمد Event Loop بالكامل لمدة 5 ثوانٍ، فتنتظر كل الطلبات المتزامنة الأخرى حتى فحوصات /healthz',
        en: 'The entire event loop freezes for 5 seconds, stalling all concurrent requests including /healthz probes',
      },
      {
        ar: 'يقوم FastAPI تلقائياً بتحويل requests.post() إلى استدعاء غير متزامن دون أي أثر',
        en: 'FastAPI automatically rewrites requests.post() into a non-blocking async call',
      },
      {
        ar: 'يتأثر هذا المستخدم فقط بينما تستجيب بقية الطلبات بزمن 1ms',
        en: 'Only that single user waits while all other requests finish in 1ms',
      },
      {
        ar: 'يقوم Uvicorn بإنشاء بطاقة GPU افتراضية لتسريع الطلب',
        en: 'Uvicorn spins up a virtual GPU worker to accelerate the call',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'تذكر أن async def تعمل مباشرة على خيط Event Loop الرئيسي الوحيد للعملية.',
        en: 'Remember that async def routes run directly on the worker’s single main event loop thread.',
      },
      {
        ar: 'لعمليات I/O داخل async def استخدم عميل غير متزامن (httpx.AsyncClient + await)، وللعمليات الحاجبة استخدم def عادية أو run_in_threadpool.',
        en: 'Use httpx.AsyncClient with await inside async def, or declare a sync def route so FastAPI runs it in the threadpool.',
      },
      {
        ar: 'الخيار الأول يصف تجمّد Event Loop وتأثر بقية الطلبات المتزامنة بدقة.',
        en: 'Option 1 accurately describes event-loop starvation across concurrent traffic.',
      },
    ],
    explanation: {
      ar: 'دالة async def لا تُنقل إلى Threadpool تلقائياً؛ أي استدعاء حاجب داخلها يوقف Event Loop لكل المستخدمين. استخدم httpx.AsyncClient أو def (التي يديرها Starlette في Threadpool).',
      en: 'FastAPI executes async def directly on the event loop. Blocking I/O inside it freezes every concurrent request—use httpx.AsyncClient or a regular def endpoint for sync libraries.',
    },
    misconceptionNote: {
      ar: 'إضافة كلمة async قبل دالة تستخدم requests أو عمليات CPU ثقيلة يجعل الخادم أبطأ وأسوأ بكثير من إبقائها def عادية!',
      en: 'Slapping async onto a function that calls requests or heavy CPU work makes throughput dramatically worse than plain def.',
    },
  },

  'q-aib301-def-vs-async-match': {
    id: 'q-aib301-def-vs-async-match',
    lessonId: 'aib-301-async-event-loop',
    courseCode: 'AIB-301',
    qualityStatus: 'approved',
    type: 'matching',
    difficulty: 'applied',
    skillTags: ['fastapi', 'async-io', 'architecture'],
    sourceRef: 'AIB-301 • Lesson 1 — Choosing Execution Strategy in FastAPI',
    references: [
      {
        title: { ar: 'توثيق FastAPI: تفاصيل Async', en: 'FastAPI Docs: Technical Details on Async' },
        url: 'https://fastapi.tiangolo.com/async/',
        publisher: 'FastAPI',
      },
    ],
    prompt: {
      ar: 'طابق بين نوع المهمة الخلفية في خدمة AI وبين نمط التنفيذ الصحيح داخل FastAPI:',
      en: 'Match each AI backend workload to the right FastAPI execution pattern:',
    },
    matchingPairs: [
      {
        id: 'fa-1',
        left: { ar: 'استدعاء خادم LLM عبر شبكة باستخدام httpx', en: 'Calling an upstream LLM server with httpx' },
        right: { ar: 'async def مع await client.post(...)', en: 'async def with await client.post(...)' },
      },
      {
        id: 'fa-2',
        left: { ar: 'استدعاء مكتبة قراءة PDF متزامنة لا تدعم async', en: 'Calling a synchronous PDF parser library without async support' },
        right: { ar: 'دالة def عادية (تُشغَّل تلقائياً في Threadpool)', en: 'Plain def route (dispatched to Starlette threadpool)' },
      },
      {
        id: 'fa-3',
        left: { ar: 'فهرسة 50,000 مستند وتوليد Embeddings لعدة دقائق', en: 'Indexing 50,000 docs and computing embeddings for minutes' },
        right: { ar: 'قائمة انتظار خلفية (Background Worker / Queue) مع إرجاع 202 Accepted', en: 'External worker queue returning 202 Accepted + job ID' },
      },
    ],
    hints: [
      {
        ar: 'المهام الطويلة (دقائق) لا ينبغي أن تُبقي اتصال HTTP مفتوحاً بانتظارها.',
        en: 'Multi-minute ingestion jobs should never hold an HTTP request open.',
      },
      {
        ar: 'httpx يدعم await أصلاً، بينما المكتبات المتزامنة القصيرة تُدار في Threadpool عبر def.',
        en: 'httpx is natively async, whereas short sync libraries belong in plain def threadpool routes.',
      },
      {
        ar: 'طابق: httpx → async def، PDF متزامن → def، فهرسة ضخمة → Worker Queue + 202.',
        en: 'Match: httpx → async def, sync PDF → def, bulk indexing → Worker Queue + 202.',
      },
    ],
    explanation: {
      ar: 'اختيار نموذج التنفيذ الصحيح (Event Loop لـ async I/O، Threadpool للـ sync القصير، و Worker Queue للمهام الثقيلة) يحافظ على زمن استجابة P95 منخفضاً تحت الضغط.',
      en: 'Matching each workload to the right execution model (event loop, threadpool, or async worker queue) keeps P95 latency predictable under load.',
    },
    misconceptionNote: {
      ar: 'BackgroundTasks المدمجة داخل نفس عملية FastAPI مناسبة للمهام الخفيفة فقط، وليست بديلاً لقائمة انتظار متينة (Redis/Celery/RQ) في الفهرسة الثقيلة.',
      en: 'FastAPI’s in-process BackgroundTasks is for lightweight post-response work, not durable multi-minute indexing jobs.',
    },
  },

  'q-aib301-sse-streaming': {
    id: 'q-aib301-sse-streaming',
    lessonId: 'aib-301-sse-timeouts-healthchecks',
    courseCode: 'AIB-301',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['fastapi', 'sse-streaming', 'latency'],
    sourceRef: 'AIB-301 • Lesson 2 — Server-Sent Events (SSE) & TTFT',
    references: [
      {
        title: { ar: 'توثيق FastAPI: StreamingResponse', en: 'FastAPI Docs: Custom & Streaming Responses' },
        url: 'https://fastapi.tiangolo.com/advanced/custom-response/#streamingresponse',
        publisher: 'FastAPI',
      },
    ],
    prompt: {
      ar: 'ما الهدف الهندسي الأساسي من بث إجابات النماذج اللغوية عبر Server-Sent Events (text/event-stream) بدلاً من انتظار اكتمال الإجابة كاملة؟',
      en: 'What is the primary engineering benefit of streaming LLM outputs via Server-Sent Events (text/event-stream) instead of buffering the full response?',
    },
    options: [
      {
        ar: 'خفض زمن أول توكن مرئي للمستخدم (TTFT) ومنع انتهاء مهلة البوابة (Gateway 504 Timeout) في الإجابات الطويلة',
        en: 'Minimizing Time-To-First-Token (TTFT) and preventing reverse-proxy 504 timeouts on long generations',
      },
      {
        ar: 'تقليل عدد المعاملات (Parameters) داخل النموذج اللغوي أثناء التوليد',
        en: 'Reducing the parameter count of the LLM during inference',
      },
      {
        ar: 'إلغاء الحاجة للمصادقة أو التحقق من مدخلات Pydantic',
        en: 'Eliminating the need for authentication or Pydantic input validation',
      },
      {
        ar: 'تخزين كل الردود تلقائياً داخل pgvector بدون قاعدة بيانات',
        en: 'Automatically storing all responses in pgvector without a database',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'قارن بين انتظار 12 ثانية أمام شاشة فارغة وبين ظهور أول كلمة خلال 350ms.',
        en: 'Compare staring at a blank screen for 12s versus seeing the first token in 350ms.',
      },
      {
        ar: 'البث المتواصل يبقي اتصال HTTP نشطاً فلا يُغلقه Nginx أو Load Balancer بخطأ 504.',
        en: 'Continuous token chunks keep the HTTP stream alive so reverse proxies do not trigger 504 timeouts.',
      },
      {
        ar: 'الخيار الأول يجمع بين تحسين TTFT والوقاية من 504 Timeout.',
        en: 'Option 1 captures both low TTFT and 504 timeout prevention.',
      },
    ],
    explanation: {
      ar: 'بث SSE باستخدام StreamingResponse(..., media_type="text/event-stream") يحسّن تجربة المستخدم (TTFT) ويتيح إلغاء التوليد فور قطع العميل للاتصال لتوفير موارد GPU.',
      en: 'SSE via StreamingResponse(..., media_type="text/event-stream") cuts perceived latency (TTFT), avoids proxy timeouts, and enables canceling GPU generation if the client disconnects.',
    },
    misconceptionNote: {
      ar: 'لا تنسَ تعيين X-Accel-Buffering: no عند العمل خلف Nginx، وإلا سيخزّن الخادم الوسيط كل التدفق ويفقد ميزة SSE!',
      en: 'Always set X-Accel-Buffering: no behind Nginx, or proxy buffering will swallow SSE chunks until completion.',
    },
  },

  'q-aib301-health-vs-ready': {
    id: 'q-aib301-health-vs-ready',
    lessonId: 'aib-301-sse-timeouts-healthchecks',
    courseCode: 'AIB-301',
    qualityStatus: 'approved',
    type: 'multiple_select',
    difficulty: 'architectural',
    skillTags: ['fastapi', 'resilience', 'observability'],
    sourceRef: 'AIB-301 • Lesson 2 — Healthchecks, Timeouts & Bounded Retries',
    references: [
      {
        title: { ar: 'توثيق FastAPI: الأحداث ودورة الحياة Lifespan', en: 'FastAPI Docs: Lifespan Events' },
        url: 'https://fastapi.tiangolo.com/advanced/events/',
        publisher: 'FastAPI',
      },
    ],
    prompt: {
      ar: 'أي من الممارسات التالية ضرورية لحماية بوابة استدلال FastAPI من الانهيار المتسلسل عند تعطل خادم النموذج (Ollama/vLLM)؟ (اختر كل ما ينطبق)',
      en: 'Which practices protect a FastAPI inference gateway from cascading failure when an upstream LLM server (Ollama/vLLM) degrades? (Select all that apply)',
    },
    options: [
      {
        ar: 'فرض مهلة زمنية صريحة (connect/read timeout) على كل استدعاء خارجي عبر httpx',
        en: 'Enforcing explicit connect/read timeouts on every upstream httpx call',
      },
      {
        ar: 'الفصل بين /healthz (عملية حية سريعة) و /readyz (جاهزية الاتصال بقاعدة البيانات وخادم النموذج)',
        en: 'Separating /healthz (fast process liveness) from /readyz (DB and model upstream readiness)',
      },
      {
        ar: 'تطبيق إعادة محاولة محدودة بـ Exponential Backoff + Jitter للأخطاء العابرة فقط (503/Timeout)، وليس لأخطاء 400',
        en: 'Using bounded exponential backoff + jitter only for transient 503/timeout errors, never 400 validation errors',
      },
      {
        ar: 'إعادة المحاولة في حلقة لا نهائية while True حتى يعود الخادم',
        en: 'Retrying in an infinite while True loop until the upstream recovers',
      },
    ],
    correctIndices: [0, 1, 2],
    hints: [
      {
        ar: 'إعادة المحاولة اللانهائية تسبب عاصفة طلبات (Retry Storm) وتستنزف كل العمال (Workers).',
        en: 'Infinite retries trigger a retry storm that exhausts every worker and melts the upstream.',
      },
      {
        ar: 'المهلات الصريحة، فصل liveness عن readiness، والـ Backoff المحدود للأخطاء العابرة هي الركائز الثلاث للمرونة.',
        en: 'Explicit timeouts, liveness/readiness separation, and bounded jittered retries on transient failures are the three resilience pillars.',
      },
      {
        ar: 'الخيارات الثلاثة الأولى صحيحة؛ الخيار الرابع خطير جداً في الإنتاج.',
        en: 'The first three options are correct; option 4 causes cascading outages.',
      },
    ],
    explanation: {
      ar: 'المهلات تمنع تراكم الاتصالات المعلّقة، وفصل /healthz عن /readyz يمنع إعادة تشغيل الحاوية عشوائياً عند عطل خارجي، والـ Backoff المحدود يتعافى من الاهتزازات العابرة بأمان.',
      en: 'Timeouts prevent hung sockets, separating /healthz from /readyz prevents restart loops when dependencies wobble, and bounded jittered retries recover cleanly from transient blips.',
    },
    misconceptionNote: {
      ar: 'فحص قاعدة البيانات أو LLM داخل Liveness Probe (/healthz) خطأ شائع يؤدي لإعادة تشغيل كل حاويات API في حلقة مفرغة عند عطل قاعدة البيانات!',
      en: 'Checking DB/LLM inside a liveness probe (/healthz) causes orchestrators to restart-loop healthy API pods whenever a dependency hiccups.',
    },
  },

  // =========================================================================
  // AIB-302: LLM Applications & RAG (4 questions — upgrading draft + 3 new)
  // =========================================================================
  'q-aib302-rag-grounding': {
    id: 'q-aib302-rag-grounding',
    lessonId: 'aib-302-rag-foundations',
    courseCode: 'AIB-302',
    qualityStatus: 'approved',
    type: 'short_answer',
    assessmentMode: 'self_rubric',
    difficulty: 'architectural',
    skillTags: ['rag-architecture', 'chunking', 'grounding'],
    sourceRef: 'AIB-302 • Lesson 1 — Chunking & Overlap Engineering',
    references: [
      {
        title: { ar: 'توثيق pgvector للبحث المتجهي', en: 'pgvector Vector Similarity Search Docs' },
        url: 'https://github.com/pgvector/pgvector',
        publisher: 'pgvector',
      },
    ],
    prompt: {
      ar: 'لماذا نستخدم التقطيع المتداخل (Chunk Overlap) في أنظمة RAG بدلاً من تقطيع المستندات عند حد صارم بدون تداخل؟ اكتب إجابة مختصرة ثم قارنها بمعيار التقييم.',
      en: 'Why do RAG pipelines use Chunk Overlap instead of hard, non-overlapping splits? Write a short explanation and evaluate against the rubric.',
    },
    rubricChecklist: [
      { ar: 'ذكرت أن التقطيع الصارم قد يقطع جملة أو فكرة مترابطة في المنتصف.', en: 'Mentioned that hard boundaries can split a sentence or coherent concept in half.' },
      { ar: 'أوضحت أن التداخل يحفظ السياق عبر حدود المقاطع لتحسين دقة الاسترجاع.', en: 'Explained that overlap preserves context across boundaries to improve retrieval relevance.' },
      { ar: 'أشرت إلى الموازنة: زيادة التداخل ترفع حجم التخزين والتكلفة.', en: 'Noted the tradeoff: excessive overlap increases index size and token/storage cost.' },
    ],
    hints: [
      {
        ar: 'تخيّل سؤالاً يعتمد جوابه على نهاية الفقرة الأولى وبداية الفقرة الثانية.',
        en: 'Imagine a query whose answer spans the end of chunk 1 and the start of chunk 2.',
      },
      {
        ar: 'فكّر في أثر فقدان الجملة المقطوعة على جودة المتجهات (Embeddings).',
        en: 'Consider how split sentences degrade embedding semantic accuracy.',
      },
      {
        ar: 'اذكر الموازنة: التداخل يحسن السياق لكن زيادته المفرطة ترفع التخزين وتكلفة التوكنز.',
        en: 'Include the tradeoff: overlap preserves boundary context, while too much inflates storage and token budgets.',
      },
    ],
    explanation: {
      ar: 'التداخل (عادة 10%–20% من حجم المقطع) يمنع فقدان السياق عند حدود المقاطع، لكن المبالغة فيه تضاعف حجم المتجهات المخزنة وتكرر السياق داخل نافذة LLM.',
      en: 'Overlap (typically 10%–20% of chunk size) prevents boundary context loss, while excessive overlap bloats vector storage and duplicates prompt tokens.',
    },
    misconceptionNote: {
      ar: 'الظن بأن التداخل الأكبر أفضل دائماً غير صحيح؛ التكرار الزائد يستهلك نافذة السياق وقد يضعف تنوع النتائج المسترجعة (Top-K).',
      en: 'Assuming more overlap is always better is wrong; heavy duplication wastes context budget and reduces Top-K retrieval diversity.',
    },
  },

  'q-aib302-hybrid-bm25-rrf': {
    id: 'q-aib302-hybrid-bm25-rrf',
    lessonId: 'aib-302-rag-foundations',
    courseCode: 'AIB-302',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['rag-architecture', 'hybrid-search', 'bm25'],
    sourceRef: 'AIB-302 • Lesson 1 — Dense Vectors vs Hybrid Search',
    references: [
      {
        title: { ar: 'توثيق PostgreSQL للبحث النصي الكامل (BM25/tsvector)', en: 'PostgreSQL Full-Text Search Docs' },
        url: 'https://www.postgresql.org/docs/current/textsearch.html',
        publisher: 'PostgreSQL',
      },
    ],
    prompt: {
      ar: 'متى يفشل البحث الدلالي بالمتجهات وحدها (Dense Embeddings) وينقذه البحث الهجين (Hybrid: Dense + BM25 عبر RRF)؟',
      en: 'When does pure dense vector search struggle, making Hybrid Search (Dense + BM25 fused via RRF) critical?',
    },
    options: [
      {
        ar: 'عند البحث عن رموز أخطاء دقيقة أو معرفات فريدة مثل ERR_CUDA_OOM_712 أو AIB-302 أو أسماء متغيرات بيئة حرفية',
        en: 'When querying exact error codes, SKUs, or identifiers like ERR_CUDA_OOM_712, AIB-302, or exact env var names',
      },
      {
        ar: 'فقط عندما يكون المستند مكتوباً بلغة Markdown',
        en: 'Only when documents are written in Markdown format',
      },
      {
        ar: 'عندما يكون عدد المقاطع أقل من 10 مقاطع فقط',
        en: 'Only when the corpus has fewer than 10 chunks',
      },
      {
        ar: 'البحث الدلالي يتفوق دائماً على BM25 في كل أنواع الاستعلامات الحرفية والدلالية',
        en: 'Dense search always beats BM25 on both exact lexical and semantic queries',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'فكّر في كيفية تعامل نموذج Embeddings مع رمز خطأ جديد لم يره أبداً أثناء تدريبه.',
        en: 'Think about how an embedding model encodes an unfamiliar error code or part number.',
      },
      {
        ar: 'BM25 بارع في التطابق اللفظي الدقيق، والـ Embeddings بارعة في المعنى والمرادفات؛ دمج الترتيبين بـ RRF يمنحك القوتين معاً.',
        en: 'BM25 excels at exact lexical matches while dense vectors excel at semantic paraphrases; RRF combines both rankings.',
      },
      {
        ar: 'الخيار الأول يوضح حالة رموز الأخطاء والمعرفات الحرفية الدقيقة.',
        en: 'Option 1 identifies exact error codes and literal identifiers.',
      },
    ],
    explanation: {
      ar: 'نماذج التضمين تقرّب المعاني العامة لكنها تضعف أمام المعرفات الحرفية النادرة؛ البحث الهجين (BM25 + Dense عبر Reciprocal Rank Fusion) يرفع Recall@K بشكل ملموس في الوثائق التقنية.',
      en: 'Embeddings capture semantic intent but blur rare literal tokens. Fusing BM25 lexical scores with dense cosine scores via RRF significantly lifts Recall@K on technical docs.',
    },
    misconceptionNote: {
      ar: 'لا تجمع درجات BM25 و Cosine بالجمع المباشر دون تطبيع لأن مقاييسهما مختلفة؛ استخدم Reciprocal Rank Fusion (1 / (k + rank)) أو التطبيع المنضبط.',
      en: 'Never add raw BM25 and cosine scores directly because their scales differ; use Reciprocal Rank Fusion (1 / (k + rank)) instead.',
    },
  },

  'q-aib302-eval-metrics': {
    id: 'q-aib302-eval-metrics',
    lessonId: 'aib-302-hybrid-eval-grounding',
    courseCode: 'AIB-302',
    qualityStatus: 'approved',
    type: 'matching',
    difficulty: 'architectural',
    skillTags: ['rag-evals', 'faithfulness', 'recall'],
    sourceRef: 'AIB-302 • Lesson 2 — Diagnosing Retrieval vs Generation Failures',
    references: [
      {
        title: { ar: 'ورقة RAG الأصلية (Lewis et al., arXiv)', en: 'Retrieval-Augmented Generation Paper (Lewis et al.)' },
        url: 'https://arxiv.org/abs/2005.11401',
        publisher: 'arXiv',
      },
    ],
    prompt: {
      ar: 'طابق كل مقياس تقييم في RAG مع نوع العطل الذي يكشفه بدقة:',
      en: 'Match each RAG evaluation metric with the exact failure mode it isolates:',
    },
    matchingPairs: [
      {
        id: 'ev-1',
        left: { ar: 'Recall@K منخفض', en: 'Low Recall@K' },
        right: { ar: 'المقطع الصحيح لم يُسترجع أصلاً (مشكلة تقطيع أو Embeddings أو بحث هجين)', en: 'The gold passage was never retrieved (chunking, embedding, or hybrid search gap)' },
      },
      {
        id: 'ev-2',
        left: { ar: 'Faithfulness (الأمانة للمصدر) منخفضة رغم Recall@K=100%', en: 'Low Faithfulness despite 100% Recall@K' },
        right: { ar: 'النموذج هلوس أو تجاهل السياق المسترجع (مشكلة Prompt أو توجيه الإسناد)', en: 'The LLM hallucinated or ignored retrieved context (prompt/grounding issue)' },
      },
      {
        id: 'ev-3',
        left: { ar: 'فشل سياسة الرفض (Refusal Accuracy)', en: 'Low Refusal Accuracy' },
        right: { ar: 'النموذج اخترع إجابة لسؤال غير موجود في قاعدة المعرفة بدلاً من الاعتذار', en: 'The model fabricated an answer for an out-of-corpus question instead of abstaining' },
      },
    ],
    hints: [
      {
        ar: 'افصل دائماً بين طبقة الاسترجاع (Retriever) وطبقة التوليد (Generator) عند تشخيص أعطال RAG.',
        en: 'Always decouple Retriever failures from Generator failures when debugging RAG.',
      },
      {
        ar: 'Recall@K يقيس المسترجع، و Faithfulness تقيس التزام المولّد بالسياق، و Refusal تقيس السلوك عند غياب الدليل.',
        en: 'Recall@K measures retrieval, Faithfulness measures generator adherence, and Refusal tests abstention.',
      },
      {
        ar: 'طابق: Recall@K → فشل استرجاع المقطع، Faithfulness → هلوسة المولّد، Refusal → اختراع إجابة خارج المعرفة.',
        en: 'Match: Recall@K → missing chunk, Faithfulness → generator hallucination, Refusal → fabricating out-of-scope answers.',
      },
    ],
    explanation: {
      ar: 'أكبر خطأ في هندسة RAG هو تعديل Prompt بينما المقطع الصحيح لم يُسترجع أصلاً! قياس Recall@K أولاً ثم Faithfulness يوجّهك للإصلاح الصحيح.',
      en: 'The biggest RAG engineering mistake is tweaking prompts when the gold chunk was never retrieved. Measuring Recall@K separately from Faithfulness pinpoints the real bottleneck.',
    },
    misconceptionNote: {
      ar: 'لا تقم بضبط Prompt فقط لحل مشكلة RAG؛ افحص المقاطع المسترجعة (Top-K) أولاً للتأكد من وجود الدليل فعلياً.',
      en: 'Never tune prompts blindly before inspecting the retrieved Top-K passages to verify the answer is actually present.',
    },
  },

  'q-aib302-refusal-threshold': {
    id: 'q-aib302-refusal-threshold',
    lessonId: 'aib-302-hybrid-eval-grounding',
    courseCode: 'AIB-302',
    qualityStatus: 'approved',
    type: 'single_choice',
    difficulty: 'applied',
    skillTags: ['rag-evals', 'grounding', 'citations'],
    sourceRef: 'AIB-302 • Lesson 2 — Grounded Refusal & Citation Verification',
    references: [
      {
        title: { ar: 'توثيق pgvector للفهارس HNSW و IVFFlat', en: 'pgvector HNSW & IVFFlat Indexing Docs' },
        url: 'https://github.com/pgvector/pgvector#indexing',
        publisher: 'pgvector',
      },
    ],
    prompt: {
      ar: 'استرجع نظام RAG أعلى 3 مقاطع، لكن أعلى درجة تشابه كانت 0.18 (أقل من العتبة المعتمدة 0.45) ولم تتضمن أي دليل يخص سؤال المستخدم. ما التصرف الهندسي الصحيح؟',
      en: 'Your RAG pipeline retrieves top-3 chunks, but the highest similarity score is 0.18 (below the 0.45 threshold) with no supporting evidence. What should the backend do?',
    },
    options: [
      {
        ar: 'تفعيل سياسة الرفض الآمن وإرجاع رسالة واضحة بأن الوثائق المعتمدة لا تحتوي دليلاً كافياً، دون تمرير مقاطع غير ذات صلة للهلوسة',
        en: 'Trigger the grounded refusal policy and state that approved documents lack sufficient evidence, rather than feeding irrelevant chunks',
      },
      {
        ar: 'إزالة المقاطع وترك النموذج يجيب من ذاكرته العامة مع وضع استشهادات وهمية',
        en: 'Drop the chunks and let the LLM answer from parametric memory with fabricated citations',
      },
      {
        ar: 'رفع temperature إلى 1.8 لجعل الإجابة أكثر إبداعاً',
        en: 'Raise temperature to 1.8 to make the answer more creative',
      },
      {
        ar: 'زيادة Top-K إلى 50 مقطعاً غير ذي صلة لملء نافذة السياق بالكامل',
        en: 'Increase Top-K to 50 unrelated chunks to fill the entire context window',
      },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'تذكر مبدأ «لا دليل = لا ادعاء» (No Evidence, No Claim) في أنظمة المؤسسات.',
        en: 'Remember the enterprise grounding rule: no evidence, no claim.',
      },
      {
        ar: 'تمرير مقاطع ضعيفة الصلة يشتّت انتباه النموذج ويدفعه لتلفيق إجابات واثقة خاطئة.',
        en: 'Feeding low-similarity noise distracts attention and encourages confident fabrications.',
      },
      {
        ar: 'الخيار الأول يطبّق عتبة الثقة والرفض الآمن بدقة.',
        en: 'Option 1 properly enforces the confidence threshold and safe abstention.',
      },
    ],
    explanation: {
      ar: 'بوابة العتبة (Similarity/Rerank Threshold) مع سياسة الرفض الصريح تحمي المستخدمين من الهلوسة الصامتة وتوفّر تكلفة استدعاء LLM غير المجدي.',
      en: 'A similarity/reranker threshold paired with explicit abstention prevents silent hallucinations and saves wasted LLM generation tokens.',
    },
    misconceptionNote: {
      ar: 'ملء نافذة السياق بـ 50 مقطعاً عشوائياً يُضعف التركيز (Lost in the Middle) ويرفع زمن الاستجابة والتكلفة دون تحسين الدقة.',
      en: 'Stuffing 50 weak chunks into the context triggers Lost-in-the-Middle degradation while inflating latency and cost.',
    },
  },
};
