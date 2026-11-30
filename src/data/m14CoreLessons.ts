import { Lesson } from '../types/academy';

export const M14_CORE_LESSONS: Record<string, Lesson> = {
  // =========================================================================
  // AIB-101 — Lesson 1: Data Structures, pathlib Cross-OS Paths & JSONL
  // =========================================================================
  'aib-101-types-pathlib-json': {
    schemaVersion: 3,
    id: 'aib-101-l1',
    slug: 'aib-101-types-pathlib-json',
    courseCode: 'AIB-101',
    courseSlug: 'python-fundamentals',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'mixed',
    osAdaptive: true,
    title: {
      ar: 'الدرس ١: هياكل البيانات، مسارات pathlib العابرة للأنظمة، وتحليل JSON/JSONL',
      en: 'Lesson 1: Data Structures, Cross-OS pathlib Paths & JSON/JSONL Parsing',
    },
    subtitle: {
      ar: 'كيف تكتب كود بايثون يقرأ ملفات السجلات ومجموعات البيانات بدقة على Linux و Windows دون أخطاء مسارات أو ترميز',
      en: 'Write Python that parses inference logs and JSONL datasets reliably across Linux and Windows without path or encoding bugs',
    },
    estimatedMinutes: 20,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-101 • الوحدة ١ — موثّق من توثيق Python 3.12 الرسمي (pathlib, json)',
      en: 'AIB-101 • Module 1 — Grounded in Official Python 3.12 Docs (pathlib, json)',
    },
    references: [
      {
        title: { ar: 'توثيق Python الرسمي: pathlib', en: 'Python Official Docs: pathlib' },
        url: 'https://docs.python.org/3/library/pathlib.html',
        publisher: 'Python Software Foundation',
      },
      {
        title: { ar: 'توثيق Python الرسمي: وحدة json', en: 'Python Official Docs: json' },
        url: 'https://docs.python.org/3/library/json.html',
        publisher: 'Python Software Foundation',
      },
    ],
    osVariants: {
      windows: {
        title: {
          ar: 'الدرس ١: هياكل البيانات، pathlib على Windows (حماية \\ و UTF-8)، وتحليل JSONL',
          en: 'Lesson 1: Data Structures, pathlib on Windows (Backslash & UTF-8 Safety) & JSONL',
        },
        subtitle: {
          ar: 'تجنب أشهر عطلين على Windows (فواصل \\ وترميز cp1252) عند بناء سكربتات بيانات AI ببايثون',
          en: 'Avoid the top two Windows Python bugs (backslash paths & cp1252 defaults) when building AI data scripts',
        },
        wslBridgeNote: {
          ar: 'عند استخدام pathlib.Path مع encoding="utf-8" يعمل السكربت نفسه بتطابق 100% في PowerShell 7 و WSL2 وحاويات Docker على Linux.',
          en: 'Using pathlib.Path with encoding="utf-8" lets the exact same script run identically in PowerShell 7, WSL2, and Linux Docker containers.',
        },
      },
    },
    nextLessonSlug: 'aib-101-functions-errors-cli',
    nextLabSlug: 'python-sandbox',
    blocks: [
      {
        id: 'aib101-l1-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          {
            ar: 'اختيار هيكل البيانات المناسب (dict, set, list, tuple) لعمليات الفرز والتجميع في الأنظمة الخلفية.',
            en: 'Choose the right core data structure (dict, set, list, tuple) for O(1) lookups and backend aggregation.',
          },
          {
            ar: 'بناء مسارات ملفات عابرة للأنظمة عبر pathlib.Path مع فرض encoding="utf-8".',
            en: 'Construct cross-OS file paths via pathlib.Path with explicit encoding="utf-8".',
          },
          {
            ar: 'التمييز بين JSON التقليدي و JSON Lines (.jsonl) لقراءة مجموعات بيانات AI بكفاءة ذاكرة ثابتة.',
            en: 'Distinguish monolithic JSON arrays from streaming JSON Lines (.jsonl) for constant-memory AI pipelines.',
          },
        ],
      },
      {
        id: 'aib101-l1-text-why',
        type: 'text',
        tier: 'core',
        title: { ar: 'لماذا يفشل كود المبتدئين عند الانتقال بين اللابتوب والخادم؟', en: 'Why Beginner Scripts Break Between Laptop and Server' },
        body: {
          ar: 'معظم سكربتات الذكاء الاصطناعي تبدأ بقراءة ملفات إعدادات أو سجلات استدلال (logs/api.log) أو مجموعات تقييم (.jsonl). استخدام dict و set يمنحك بحثاً بزمن O(1) مقارنة بـ O(n) في القوائم، بينما استخدام pathlib.Path يحميك من كسر المسارات بين / في Linux و \\ في Windows. والأهم: حدّد encoding="utf-8" دائماً لأن Windows يعتمد ترميزاً قديماً (cp1252) افتراضياً عند إغفال الترميز.',
          en: 'Most AI backend scripts begin by reading configs, inference logs (logs/api.log), or evaluation datasets (.jsonl). Using dict and set delivers O(1) lookups instead of O(n) list scans, while pathlib.Path eliminates OS path separator mismatches (/ vs \\). Crucially, always pass encoding="utf-8" because Windows still defaults to legacy cp1252 in many locales.',
        },
        crossOsTip: {
          ar: 'اكتب Path("logs") / "api.log" بدلاً من "logs/api.log" أو "logs\\\\api.log" ليعمل الكود على Linux و Windows وحاويات Docker دون تعديل.',
          en: 'Write Path("logs") / "api.log" instead of raw string concatenation so your code runs unchanged on Linux, Windows, and Docker.',
        },
      },
      {
        id: 'aib101-l1-code-cmd',
        type: 'code',
        tier: 'core',
        language: 'bash',
        title: { ar: 'تشغيل سكربت تحليل سجلات JSONL من الطرفية', en: 'Running a JSONL Log Triage Script from the Terminal' },
        code: `python3 -c '
from pathlib import Path
import json

log_path = Path("logs") / "requests.jsonl"
print("Resolved path:", log_path.resolve())
'`,
        osVariants: {
          windows: {
            language: 'powershell',
            title: { ar: 'تشغيل سكربت تحليل سجلات JSONL من PowerShell 7', en: 'Running a JSONL Log Triage Script from PowerShell 7' },
            code: `py -3 -c "from pathlib import Path; p = Path('logs') / 'requests.jsonl'; print('Resolved path:', p.resolve())"`,
          },
        },
      },
      {
        id: 'aib101-l1-trace',
        type: 'code_trace',
        tier: 'core',
        title: { ar: 'تتبّع التنفيذ سطراً بسطر: عدّ أخطاء سجل الاستدلال بأمان', en: 'Line-by-Line Code Trace: Safe Inference Log Triage' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'from pathlib import Path',
              explanation: { ar: 'نستورد Path لمعالجة المسارات بشكل عابر لأنظمة التشغيل.', en: 'Import Path for portable cross-OS filesystem paths.' },
              stateTag: 'import',
            },
            {
              code: 'path = Path("logs") / "api.log"',
              explanation: { ar: 'المعامل / يبني logs/api.log على Linux و logs\\api.log على Windows تلقائياً.', en: 'The / operator produces logs/api.log on Linux and logs\\api.log on Windows.' },
              stateTag: 'Path',
            },
            {
              code: 'lines = path.read_text(encoding="utf-8").splitlines()',
              explanation: { ar: 'نفرض UTF-8 لقراءة العربية والرموز دون أخطاء cp1252 ونفصل السطور بدون \\r\\n زائدة.', en: 'Enforce UTF-8 for bilingual text and normalize CRLF/LF via .splitlines().' },
              stateTag: 'UTF-8',
            },
            {
              code: 'errors = sum(1 for line in lines if "ERROR" in line or "503" in line)',
              explanation: { ar: 'تعبير مولّد (Generator Expression) يعدّ كل سطر يحتوي ERROR أو 503 مرة واحدة فقط.', en: 'A generator expression counts each line matching ERROR or 503 exactly once.' },
              stateTag: 'errors=2',
            },
          ],
          summary: {
            ar: 'بـ 4 أسطر واضحة، حصلنا على محلل سجلات محصّن ضد فواصل المسار وفروق CRLF/LF ومشاكل الترميز.',
            en: 'In 4 clean lines, we built a log parser immune to path separators, CRLF/LF line endings, and encoding bugs.',
          },
        },
      },
      {
        id: 'aib101-l1-prediction',
        type: 'prediction',
        tier: 'practice',
        title: { ar: 'توقّع المخرجات قبل التشغيل', en: 'Predict Output Before Running' },
        predictionConfig: {
          prompt: {
            ar: 'ماذا ستُرجع دالة count_errors(["INFO ok", "ERROR POST /ask 503", ""]) عند استخدام شرط if "ERROR" in line or "503" in line؟',
            en: 'What will count_errors(["INFO ok", "ERROR POST /ask 503", ""]) return using if "ERROR" in line or "503" in line?',
          },
          snippet: `def count_errors(lines: list[str]) -> int:
    return sum(1 for line in lines if "ERROR" in line or "503" in line)`,
          options: [
            { ar: '1 — لأن السطر الثاني يحقق الشرط مرة واحدة رغم احتوائه على الكلمتين معاً', en: '1 — the second line satisfies the or condition once even though both tokens appear' },
            { ar: '2 — لأنها تحسب ERROR مرة و 503 مرة أخرى', en: '2 — because it counts ERROR once and 503 again' },
            { ar: '0 — لأن السطر الفارغ يوقف الحلقة', en: '0 — because the empty string stops iteration' },
          ],
          correctIndex: 0,
          hint: {
            ar: 'معامل or يُقيّم إلى True واحد لكل سطر، مما يضيف 1 مرة واحدة فقط.',
            en: 'The or operator evaluates to a single boolean True per line, adding 1 once.',
          },
          explanation: {
            ar: 'استخدام or يمنع العدّ المزدوج لحادث واحد يحتوي كلمتي ERROR و 503 في نفس السطر.',
            en: 'Using or prevents double-counting a single failure line that logs both ERROR and 503.',
          },
        },
      },
      {
        id: 'aib101-l1-quiz-1',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: pathlib و UTF-8', en: 'Checkpoint 1: pathlib & UTF-8' },
        quizQuestionId: 'q-aib101-pathlib-encoding',
      },
      {
        id: 'aib101-l1-quiz-2',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ٢: لماذا JSONL في هندسة AI؟', en: 'Checkpoint 2: Why JSONL in AI Pipelines?' },
        quizQuestionId: 'q-aib101-jsonl-vs-json',
      },
      {
        id: 'aib101-l1-proj-check',
        type: 'project_checkpoint',
        tier: 'practice',
        title: { ar: 'ربط بالمشروع العملي AIB-101', en: 'AIB-101 Project Checkpoint' },
        projectCheckpointConfig: {
          projectSlug: 'python-jsonl-log-triage-cli',
          milestoneId: 'ms-101-1',
          summary: {
            ar: 'طبّق ما تعلمته الآن عبر اجتياز تحدي count_errors في مختبر Python وتأسيس قارئ الملفات العابر للأنظمة في مشروع AIB-101.',
            en: 'Apply this lesson by passing the count_errors challenge in the Python Sandbox and completing Milestone 1 of the AIB-101 project.',
          },
        },
      },
    ],
  },

  // =========================================================================
  // AIB-101 — Lesson 2: Generators, Explicit Exceptions & CLI Design
  // =========================================================================
  'aib-101-functions-errors-cli': {
    schemaVersion: 3,
    id: 'aib-101-l2',
    slug: 'aib-101-functions-errors-cli',
    courseCode: 'AIB-101',
    courseSlug: 'python-fundamentals',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'mixed',
    osAdaptive: true,
    title: {
      ar: 'الدرس ٢: المولّدات (Generators)، الاستثناءات الدقيقة، وتصميم أدوات CLI',
      en: 'Lesson 2: Streaming Generators, Narrow Exceptions & Clean CLI Design',
    },
    subtitle: {
      ar: 'كيف تعالج ملفات بيانات بملايين السطور بذاكرة ثابتة دون ابتلاع الأخطاء بصمت',
      en: 'Stream million-line datasets in O(1) memory while isolating malformed records without silent data corruption',
    },
    estimatedMinutes: 22,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-101 • الوحدة ٢ — موثّق من توثيق Python الرسمي (Generators, Exceptions, argparse)',
      en: 'AIB-101 • Module 2 — Grounded in Official Python Docs (Generators, Exceptions, argparse)',
    },
    references: [
      {
        title: { ar: 'توثيق Python: معالجة الاستثناءات', en: 'Python Docs: Errors and Exceptions' },
        url: 'https://docs.python.org/3/tutorial/errors.html',
        publisher: 'Python Software Foundation',
      },
      {
        title: { ar: 'توثيق Python: المولّدات', en: 'Python Docs: Generators' },
        url: 'https://docs.python.org/3/howto/functional.html#generators',
        publisher: 'Python Software Foundation',
      },
    ],
    osVariants: {
      windows: {
        title: {
          ar: 'الدرس ٢: المولّدات، الاستثناءات الدقيقة، وبناء أدوات CLI متوافقة مع PowerShell 7',
          en: 'Lesson 2: Generators, Narrow Exceptions & PowerShell 7 Compatible CLI Tools',
        },
        subtitle: {
          ar: 'تصميم أدوات سطر أوامر بايثون تعيد رموز خروج صحيحة (Exit Codes) في PowerShell 7 و Linux Bash',
          en: 'Build streaming Python CLIs emitting proper exit codes across PowerShell 7 and Linux Bash',
        },
      },
    },
    nextLabSlug: 'python-sandbox',
    blocks: [
      {
        id: 'aib101-l2-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'تحويل دالة تجميع قوائم إلى مولّد yield لاستهلاك ذاكرة ثابت O(1).', en: 'Refactor list-accumulating loops into yield generators with O(1) memory.' },
          { ar: 'استبدال except Exception: pass بالتقاط استثناءات دقيقة (json.JSONDecodeError) مع عدّاد أخطاء واضح.', en: 'Replace silent except Exception: pass with narrow json.JSONDecodeError handling and error counters.' },
        ],
      },
      {
        id: 'aib101-l2-trace',
        type: 'code_trace',
        tier: 'core',
        title: { ar: 'تتبّع مولّد قراءة JSONL مع عزل السطور التالفة', en: 'Tracing a Fault-Tolerant JSONL Streaming Generator' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'def iter_jsonl(path: Path):',
              explanation: { ar: 'دالة مولّدة لا تقرأ الملف كاملاً عند استدعائها بل تنتظر التكرار.', en: 'Generator function defers file reading until iterated.' },
              stateTag: 'lazy',
            },
            {
              code: '    with path.open("r", encoding="utf-8") as fh:',
              explanation: { ar: 'مدير السياق with يضمن إغلاق مقبض الملف تلقائياً حتى لو وقع خطأ.', en: 'Context manager guarantees closing the file descriptor even on error.' },
              stateTag: 'opened',
            },
            {
              code: '        for line_no, raw in enumerate(fh, start=1):',
              explanation: { ar: 'نقوم بالتكرار سطراً بسطر مع حفظ رقم السطر لتسهيل التشخيص.', en: 'Iterate line-by-line while tracking line numbers for diagnostics.' },
              stateTag: 'O(1) RAM',
            },
            {
              code: '            try: yield json.loads(raw)',
              explanation: { ar: 'نحلل السطر الحالي فقط ونمرره فوراً للمستهلك دون تخزين بقية الملف.', en: 'Parse and yield the single parsed dict immediately.' },
              stateTag: 'yield',
            },
            {
              code: '            except json.JSONDecodeError: continue  # increment counter & log',
              explanation: { ar: 'نلتقط خطأ صيغة JSON فقط مع تسجيل رقم السطر وزيادة عدّاد السطور المرفوضة.', en: 'Catch only JSONDecodeError, log line number, and increment malformed counter.' },
              stateTag: 'isolated',
            },
          ],
          summary: {
            ar: 'هذا النمط يعالج ملفات 50GB على جهاز بذاكرة 4GB دون انهيار ودون إخفاء أي أخطاء برمجية.',
            en: 'This pattern processes 50GB datasets on a 4GB machine without OOM crashes or masked programming bugs.',
          },
        },
      },
      {
        id: 'aib101-l2-flashcards',
        type: 'flashcards',
        tier: 'practice',
        title: { ar: 'بطاقات تثبيت المفاهيم السريعة', en: 'Rapid Concept Flashcards' },
        flashcards: [
          {
            id: 'fc-101-1',
            front: { ar: 'لماذا نستخدم with path.open(...)؟', en: 'Why use with path.open(...)?' },
            back: { ar: 'يغلق الملف تلقائياً حتى عند حدوث Exception، مما يمنع تسرب File Descriptors.', en: 'Closes the file handle automatically even on exceptions, preventing descriptor leaks.' },
            tag: 'I/O Safety',
          },
          {
            id: 'fc-101-2',
            front: { ar: 'ما تعقيد البحث عن مفتاح في dict أو set؟', en: 'Lookup complexity of dict / set?' },
            back: { ar: 'متوسط O(1) بفضل جدول التجزئة (Hash Table)، مقابل O(n) في list.', en: 'Average O(1) via hash table, versus O(n) linear scan in a list.' },
            tag: 'Complexity',
          },
        ],
      },
      {
        id: 'aib101-l2-quiz-1',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: المولّدات والذاكرة', en: 'Checkpoint 1: Generators & Memory' },
        quizQuestionId: 'q-aib101-generator-memory',
      },
      {
        id: 'aib101-l2-quiz-2',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ٢: تقييم ذاتي لمعالجة الاستثناءات', en: 'Checkpoint 2: Exception Hygiene Self-Check' },
        quizQuestionId: 'q-aib101-cli-rubric',
      },
    ],
  },

  // =========================================================================
  // AIB-102 — Lesson 1: Type Hints, Pydantic v2 & Structured Logging
  // =========================================================================
  'aib-102-typing-pydantic-v2': {
    schemaVersion: 3,
    id: 'aib-102-l1',
    slug: 'aib-102-typing-pydantic-v2',
    courseCode: 'AIB-102',
    courseSlug: 'professional-python',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'mixed',
    osAdaptive: true,
    title: {
      ar: 'الدرس ١: تلميحات الأنواع، عقود Pydantic v2، والتسجيل المنظم JSON',
      en: 'Lesson 1: Type Hints, Pydantic v2 Runtime Contracts & Structured JSON Logging',
    },
    subtitle: {
      ar: 'حماية حدود خدمات AI وقت التشغيل، منع هجمات Path Traversal، وحجب الأسرار داخل السجلات',
      en: 'Enforce runtime contracts at API/config boundaries, block path traversal, and redact secrets in logs',
    },
    estimatedMinutes: 22,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-102 • الوحدة ١ — موثّق من توثيق Pydantic v2 و Python Logging الرسمي',
      en: 'AIB-102 • Module 1 — Grounded in Official Pydantic v2 & Python Logging Docs',
    },
    references: [
      {
        title: { ar: 'توثيق Pydantic v2 الرسمي', en: 'Pydantic v2 Official Documentation' },
        url: 'https://docs.pydantic.dev/latest/',
        publisher: 'Pydantic',
      },
      {
        title: { ar: 'دليل Python الرسمي للتسجيل', en: 'Python Official Logging HOWTO' },
        url: 'https://docs.python.org/3/howto/logging.html',
        publisher: 'Python Software Foundation',
      },
    ],
    osVariants: {
      windows: {
        title: {
          ar: 'الدرس ١: عقود Pydantic v2، تطبيع مسارات PurePosixPath على Windows، والتسجيل المنظم',
          en: 'Lesson 1: Pydantic v2 Contracts, PurePosixPath Safety on Windows & Structured Logging',
        },
        subtitle: {
          ar: 'كيف تتحقق من ملفات .env وتبني مسارات آمنة متوافقة مع Linux/Docker انطلاقاً من بيئة Windows',
          en: 'Validate .env configs and construct Docker/Linux-safe paths cleanly from a Windows workstation',
        },
      },
    },
    nextLessonSlug: 'aib-102-pytest-ruff-uv-packaging',
    nextLabSlug: 'python-sandbox',
    blocks: [
      {
        id: 'aib102-l1-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'التمييز بين التحليل الساكن (mypy/Ruff) وبين التحقق وقت التشغيل بـ Pydantic v2.', en: 'Distinguish static type checking from Pydantic v2 runtime validation.' },
          { ar: 'بناء فئة BaseSettings تفشل مبكراً عند غياب متغيرات .env المطلوبة.', en: 'Build fail-fast BaseSettings classes for required .env variables.' },
          { ar: 'تأمين مسارات الإعدادات ضد هجوم .. (Path Traversal) وحجب الأسرار في السجلات.', en: 'Guard config path joins against .. traversal and redact secrets from JSON logs.' },
        ],
      },
      {
        id: 'aib102-l1-trace',
        type: 'code_trace',
        tier: 'core',
        title: { ar: 'تتبّع عقد Pydantic v2 لطلب استدلال AI', en: 'Tracing a Pydantic v2 Inference Request Contract' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'from pydantic import BaseModel, Field',
              explanation: { ar: 'نستورد BaseModel لبناء عقد صارم لمدخلات الشبكة و Field لفرض القيود.', en: 'Import BaseModel for runtime validation and Field for numeric bounds.' },
              stateTag: 'pydantic',
            },
            {
              code: 'class AskRequest(BaseModel):',
              explanation: { ar: 'كل حقل سيُفحص فعلياً وقت التشغيل قبل وصوله لمنطق النموذج.', en: 'Every attribute is validated at runtime before touching business logic.' },
              stateTag: 'schema',
            },
            {
              code: '    prompt: str = Field(min_length=3, max_length=4000)',
              explanation: { ar: 'يمنع الطلبات الفارغة أو النصوص الضخمة التي تستنزف التوكنز (DoS).', en: 'Blocks empty strings and oversized prompt payloads that burn token budgets.' },
              stateTag: 'bounded',
            },
            {
              code: '    temperature: float = Field(default=0.2, ge=0.0, le=1.5)',
              explanation: { ar: 'يرفض القيم السالبة أو المتطرفة تلقائياً مع رسالة ValidationError واضحة.', en: 'Rejects negative or extreme temperatures with structured ValidationError.' },
              stateTag: 'validated',
            },
          ],
          summary: {
            ar: 'التحقق الصارم عند الحدود يغنيك عن عشرات شروط if المتناثرة داخل الشيفرة ويحمي النموذج من مدخلات فاسدة.',
            en: 'Boundary validation eliminates scattered defensive if checks and shields downstream LLM calls from malformed input.',
          },
        },
      },
      {
        id: 'aib102-l1-misconceptions',
        type: 'misconceptions',
        tier: 'core',
        title: { ar: 'أخطاء شائعة في بايثون الاحترافية', en: 'Common Professional Python Misconceptions' },
        misconceptions: [
          {
            mistake: { ar: 'الظن أن كتابة port: int في تعريف الدالة تمنع تمرير نص غير رقمي وقت التشغيل.', en: 'Assuming port: int in a function signature stops invalid strings at runtime.' },
            correction: { ar: 'مفسّر Python لا يفرض Type Hints؛ استخدم Pydantic عند حدود HTTP و .env للتحقق الفعلي.', en: 'CPython does not enforce type hints; use Pydantic at HTTP and .env boundaries.' },
          },
          {
            mistake: { ar: 'طباعة كائن الإعدادات الكامل عبر print(settings) في السجلات للتشخيص.', en: 'Dumping print(settings) into logs for debugging.' },
            correction: { ar: 'استخدم SecretStr من Pydantic وفلاتر Redaction حتى تظهر القيم كـ ********** في السجلات.', en: 'Use Pydantic SecretStr and redaction filters so credentials print as **********.' },
          },
        ],
      },
      {
        id: 'aib102-l1-quiz-1',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: Type Hints مقابل Pydantic', en: 'Checkpoint 1: Type Hints vs Pydantic' },
        quizQuestionId: 'q-aib102-pydantic-runtime',
      },
      {
        id: 'aib102-l1-match-1',
        type: 'matching',
        tier: 'practice',
        title: { ar: 'تمرين مطابقة: أدوات الهندسة الاحترافية', en: 'Matching: Production Engineering Practices' },
        quizQuestionId: 'q-aib102-structured-logging',
      },
    ],
  },

  // =========================================================================
  // AIB-102 — Lesson 2: pytest, Ruff, pyproject.toml & uv Lockfiles
  // =========================================================================
  'aib-102-pytest-ruff-uv-packaging': {
    schemaVersion: 3,
    id: 'aib-102-l2',
    slug: 'aib-102-pytest-ruff-uv-packaging',
    courseCode: 'AIB-102',
    courseSlug: 'professional-python',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'mixed',
    osAdaptive: true,
    title: {
      ar: 'الدرس ٢: اختبارات pytest المعزولة، فحص Ruff، والتغليف الحتمي بـ uv',
      en: 'Lesson 2: Isolated pytest Suites, Ruff Linting & Reproducible uv Packaging',
    },
    subtitle: {
      ar: 'بناء بوابة جودة آلية تضمن تكرارية البيئة وعزل الاختبارات عبر Linux و Windows',
      en: 'Build deterministic CI quality gates with locked dependencies and OS-portable pytest fixtures',
    },
    estimatedMinutes: 24,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-102 • الوحدة ٢ — موثّق من توثيق pytest و Astral uv/Ruff الرسمي',
      en: 'AIB-102 • Module 2 — Grounded in Official pytest & Astral uv/Ruff Docs',
    },
    references: [
      {
        title: { ar: 'توثيق pytest الرسمي', en: 'pytest Official Documentation' },
        url: 'https://docs.pytest.org/en/stable/',
        publisher: 'pytest',
      },
      {
        title: { ar: 'توثيق Astral uv', en: 'Astral uv Documentation' },
        url: 'https://docs.astral.sh/uv/',
        publisher: 'Astral',
      },
    ],
    osVariants: {
      windows: {
        title: {
          ar: 'الدرس ٢: pytest المعزول (tmp_path)، Ruff، و uv sync --frozen على Windows',
          en: 'Lesson 2: Isolated pytest (tmp_path), Ruff & uv sync --frozen on Windows',
        },
        subtitle: {
          ar: 'تشغيل نفس بوابة جودة CI في PowerShell 7 بدون مسارات /tmp المكسورة على Windows',
          en: 'Run identical CI quality gates in PowerShell 7 without hardcoded Unix /tmp paths',
        },
      },
    },
    nextLabSlug: 'python-sandbox',
    blocks: [
      {
        id: 'aib102-l2-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'استخدام tmp_path و monkeypatch لكتابة اختبارات معزولة لا تلوّث ملف .env الحقيقي.', en: 'Use tmp_path and monkeypatch to isolate filesystem and env tests safely.' },
          { ar: 'تشغيل بوابة الجودة الكاملة: uv sync --frozen ثم ruff check ثم pytest.', en: 'Execute the deterministic CI gate: uv sync --frozen → ruff check → pytest.' },
        ],
      },
      {
        id: 'aib102-l2-viz',
        type: 'interactive_viz',
        tier: 'core',
        title: { ar: 'مقارنة تفاعلية: venv التقليدي مقابل uv + Lockfile', en: 'Interactive Comparison: Classic venv vs uv + Lockfile' },
        interactiveVizConfig: {
          vizId: 'venv-uv-compare',
          goal: {
            ar: 'قارن سرعة وحتمية إعادة بناء البيئة عند استخدام uv.lock مقابل pip install غير المقفل.',
            en: 'Compare reproducibility and speed of uv.lock against unpinned pip install.',
          },
        },
      },
      {
        id: 'aib102-l2-code-ci',
        type: 'code',
        tier: 'core',
        language: 'bash',
        title: { ar: 'أوامر بوابة الجودة المحلية (Linux Bash)', en: 'Local Quality Gate Commands (Linux Bash)' },
        code: `uv sync --frozen
uv run ruff check src tests
uv run pytest -q`,
        osVariants: {
          windows: {
            language: 'powershell',
            title: { ar: 'أوامر بوابة الجودة المحلية (Windows PowerShell 7)', en: 'Local Quality Gate Commands (Windows PowerShell 7)' },
            code: `uv sync --frozen
uv run ruff check src tests
uv run pytest -q`,
          },
        },
      },
      {
        id: 'aib102-l2-quiz-order',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: ترتيب بوابة الجودة CI', en: 'Checkpoint 1: CI Quality Gate Order' },
        quizQuestionId: 'q-aib102-pytest-order',
      },
      {
        id: 'aib102-l2-quiz-iso',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ٢: عزل الاختبارات بـ tmp_path و monkeypatch', en: 'Checkpoint 2: Fixture Isolation' },
        quizQuestionId: 'q-aib102-fixture-isolation',
      },
      {
        id: 'aib102-l2-proj',
        type: 'project_checkpoint',
        tier: 'practice',
        title: { ar: 'ربط بالمشروع العملي AIB-102', en: 'AIB-102 Project Checkpoint' },
        projectCheckpointConfig: {
          projectSlug: 'professional-python-config-pkg',
          milestoneId: 'ms-102-2',
          summary: {
            ar: 'أكمل تحدي build_config_path في مختبر Python ثم وثّق نتائج ruff و pytest في مشروع AIB-102.',
            en: 'Pass build_config_path in the Python Sandbox and log your ruff + pytest evidence in the AIB-102 project.',
          },
        },
      },
    ],
  },

  // =========================================================================
  // AIB-110 — Lesson 1: Vectors, Dot Product & Cosine Similarity
  // =========================================================================
  'aib-110-vectors-cosine-tensors': {
    schemaVersion: 3,
    id: 'aib-110-l1',
    slug: 'aib-110-vectors-cosine-tensors',
    courseCode: 'AIB-110',
    courseSlug: 'linear-algebra-calculus',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'الدرس ١: المتجهات، الضرب النقطي، وتشابه جيب التمام (Cosine Similarity)',
      en: 'Lesson 1: Vectors, Dot Product & Cosine Similarity for Embeddings',
    },
    subtitle: {
      ar: 'الهندسة الرياضية وراء البحث الدلالي (Vector Search) وتجنّب أعطال القسمة على صفر و NaN',
      en: 'The geometric math behind semantic vector search and numerical stability guards against zero norms',
    },
    estimatedMinutes: 22,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-110 • الوحدة ١ — موثّق من مرجع NumPy للجبر الخطي و pgvector',
      en: 'AIB-110 • Module 1 — Grounded in NumPy Linear Algebra & pgvector Docs',
    },
    references: [
      {
        title: { ar: 'توثيق NumPy للجبر الخطي', en: 'NumPy Linear Algebra Reference' },
        url: 'https://numpy.org/doc/stable/reference/routines.linalg.html',
        publisher: 'NumPy',
      },
    ],
    nextLessonSlug: 'aib-110-matrix-shapes-gradients',
    nextLabSlug: 'ai-simulators',
    blocks: [
      {
        id: 'aib110-l1-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'حساب الضرب النقطي وطول المتجه L2 وتشابه جيب التمام يدوياً وبـ Python/NumPy.', en: 'Compute dot product, L2 norm, and cosine similarity by hand and in Python/NumPy.' },
          { ar: 'فهم لماذا يقيس Cosine Similarity الزاوية الدلالية بصرف النظر عن طول المتجه.', en: 'Explain why cosine similarity captures angular direction independent of magnitude.' },
          { ar: 'تحصين معادلة التشابه ضد المتجهات الصفرية لتجنب ZeroDivisionError و NaN.', en: 'Guard similarity kernels against zero-magnitude vectors to avoid ZeroDivisionError/NaN.' },
        ],
      },
      {
        id: 'aib110-l1-viz',
        type: 'interactive_viz',
        tier: 'core',
        title: { ar: 'مختبر فضاء المتجهات ثنائي الأبعاد (Cosine + BM25)', en: 'Interactive 2D Vector Space Lab (Cosine + BM25)' },
        interactiveVizConfig: {
          vizId: 'vector-rag-space-2d',
          goal: {
            ar: 'حرّك متجه الاستعلام ولاحظ كيف يتغير cos(θ) فورياً تبعاً للزاوية مع كل مستند في الفضاء.',
            en: 'Move the query vector and watch cos(θ) update live based on the angle to every document.',
          },
        },
      },
      {
        id: 'aib110-l1-trace',
        type: 'code_trace',
        tier: 'core',
        title: { ar: 'تتبّع دالة Cosine Similarity المحصّنة عددياً', en: 'Tracing a Numerically Guarded cosine_similarity Function' },
        codeTraceConfig: {
          language: 'python',
          steps: [
            {
              code: 'dot = sum(x * y for x, y in zip(a, b))',
              explanation: { ar: 'نجمع حاصل ضرب العناصر المتقابلة — وهو البسط في معادلة التشابه.', en: 'Sum element-wise products—the numerator of cosine similarity.' },
              stateTag: 'a · b',
            },
            {
              code: 'norm_a = math.sqrt(sum(x * x for x in a))',
              explanation: { ar: 'نحسب الطول الإقليدي (L2 Norm) للمتجه الأول.', en: 'Compute the Euclidean L2 norm of vector a.' },
              stateTag: '||a||',
            },
            {
              code: 'norm_b = math.sqrt(sum(y * y for y in b))',
              explanation: { ar: 'نحسب الطول الإقليدي (L2 Norm) للمتجه الثاني.', en: 'Compute the Euclidean L2 norm of vector b.' },
              stateTag: '||b||',
            },
            {
              code: 'if norm_a == 0 or norm_b == 0: return 0.0',
              explanation: { ar: 'خط الدفاع ضد القسمة على صفر أو إنتاج NaN صامت عند وصول متجه صفري.', en: 'Numerical guard preventing ZeroDivisionError or silent NaN.' },
              stateTag: 'safe',
            },
            {
              code: 'return round(dot / (norm_a * norm_b), 4)',
              explanation: { ar: 'القسمة على حاصل الطولين تعيد قيمة محصورة دائماً بين -1.0 و 1.0.', en: 'Dividing by ||a|| * ||b|| bounds output strictly within [-1.0, 1.0].' },
              stateTag: 'cos(θ)',
            },
          ],
          summary: {
            ar: 'هذه الدالة هي النواة الرياضية لعملية الترتيب في قواعد البيانات المتجهية مثل pgvector و Qdrant.',
            en: 'This exact calculation powers ranking inside vector databases like pgvector and Qdrant.',
          },
        },
      },
      {
        id: 'aib110-l1-quiz-1',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: هندسة Cosine Similarity', en: 'Checkpoint 1: Cosine Geometry' },
        quizQuestionId: 'q-aib110-cosine-vs-dot',
      },
      {
        id: 'aib110-l1-quiz-2',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ٢: الاستقرار العددي والمتجه الصفري', en: 'Checkpoint 2: Zero-Vector Stability' },
        quizQuestionId: 'q-aib110-zero-vector-edge',
      },
    ],
  },

  // =========================================================================
  // AIB-110 — Lesson 2: Matrix Shapes (B, T, D) & Attention Gradients
  // =========================================================================
  'aib-110-matrix-shapes-gradients': {
    schemaVersion: 3,
    id: 'aib-110-l2',
    slug: 'aib-110-matrix-shapes-gradients',
    courseCode: 'AIB-110',
    courseSlug: 'linear-algebra-calculus',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'الدرس ٢: أبعاد الموترات (B, T, D)، تطبيع 1/sqrt(d_k)، وتدرجات Softmax',
      en: 'Lesson 2: Tensor Shapes (B, T, D), 1/sqrt(d_k) Scaling & Softmax Gradients',
    },
    subtitle: {
      ar: 'كيف تتنبأ بأبعاد مصفوفات الانتباه وتفهم سبب نمو الذاكرة O(T²) واستقرار التدرجات في Transformers',
      en: 'Track Transformer attention shapes, understand quadratic O(T²) memory, and prevent vanishing gradients',
    },
    estimatedMinutes: 24,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-110 • الوحدة ٢ — موثّق من PyTorch Tensors وورقة Attention Is All You Need',
      en: 'AIB-110 • Module 2 — Grounded in PyTorch Tensors & Attention Is All You Need',
    },
    references: [
      {
        title: { ar: 'توثيق PyTorch: الموترات', en: 'PyTorch Official Docs: Tensors' },
        url: 'https://pytorch.org/docs/stable/tensors.html',
        publisher: 'PyTorch',
      },
      {
        title: { ar: 'ورقة Attention Is All You Need', en: 'Attention Is All You Need (arXiv)' },
        url: 'https://arxiv.org/abs/1706.03762',
        publisher: 'arXiv',
      },
    ],
    nextLabSlug: 'ai-simulators',
    blocks: [
      {
        id: 'aib110-l2-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'تتبّع أبعاد ضرب المصفوفات (B, T, D) @ (B, D, T) -> (B, T, T) بثقة.', en: 'Verify batched matmul dimensions (B, T, D) @ (B, D, T) -> (B, T, T) confidently.' },
          { ar: 'شرح لماذا يمنع التقسيم على sqrt(d_k) تشبّع دالة Softmax وتلاشي التدرجات.', en: 'Explain why dividing by sqrt(d_k) prevents Softmax saturation and vanishing gradients.' },
        ],
      },
      {
        id: 'aib110-l2-viz',
        type: 'interactive_viz',
        tier: 'core',
        title: { ar: 'عدسة التقطيع والانتباه الذاتي (Tokenization & Attention Lens)', en: 'Tokenization & Self-Attention Lens' },
        interactiveVizConfig: {
          vizId: 'token-attention-lens',
          goal: {
            ar: 'انقر على أي توكن وشاهد توزيع أوزان Softmax عبر السياق وتأثير طول التوكنز العربية مقابل الإنجليزية.',
            en: 'Click any token to inspect Softmax attention weights and Arabic vs English token fertility.',
          },
        },
      },
      {
        id: 'aib110-l2-quiz-shapes',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: أبعاد مصفوفة الانتباه', en: 'Checkpoint 1: Attention Tensor Shapes' },
        quizQuestionId: 'q-aib110-tensor-shapes',
      },
      {
        id: 'aib110-l2-quiz-scale',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ٢: تطبيع 1/sqrt(d_k) والتدرجات', en: 'Checkpoint 2: 1/sqrt(d_k) & Gradients' },
        quizQuestionId: 'q-aib110-attention-scaling',
      },
      {
        id: 'aib110-l2-proj',
        type: 'project_checkpoint',
        tier: 'practice',
        title: { ar: 'ربط بالمشروع العملي AIB-110', en: 'AIB-110 Project Checkpoint' },
        projectCheckpointConfig: {
          projectSlug: 'numpy-semantic-similarity-engine',
          milestoneId: 'ms-110-2',
          summary: {
            ar: 'أكمل تحدي cosine_similarity في مختبر Python ثم وثّق اختبارات الأبعاد والتباين في مشروع AIB-110.',
            en: 'Pass cosine_similarity in Python Sandbox and document shape/variance checks in Project AIB-110.',
          },
        },
      },
    ],
  },

  // =========================================================================
  // AIB-301 — Lesson 1: Async Event Loop & Blocking vs Non-Blocking I/O
  // =========================================================================
  'aib-301-async-event-loop': {
    schemaVersion: 3,
    id: 'aib-301-l1',
    slug: 'aib-301-async-event-loop',
    courseCode: 'AIB-301',
    courseSlug: 'fastapi-backend',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'mixed',
    osAdaptive: true,
    title: {
      ar: 'الدرس ١: دورة حياة الطلب في FastAPI، وحلقة الأحداث (Event Loop) مقابل الحجب',
      en: 'Lesson 1: FastAPI Request Lifecycle, Event Loop & Blocking vs Non-Blocking I/O',
    },
    subtitle: {
      ar: 'لماذا يجمّد استدعاء requests.post داخل async def كل مستخدمي خدمتك، وكيف تختار بين async def و def و Worker Queues',
      en: 'Why requests.post inside async def freezes every user, and how to choose async def, def, or worker queues',
    },
    estimatedMinutes: 24,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-301 • الوحدة ١ — موثّق من توثيق FastAPI و Uvicorn الرسمي',
      en: 'AIB-301 • Module 1 — Grounded in Official FastAPI & Uvicorn Docs',
    },
    references: [
      {
        title: { ar: 'توثيق FastAPI: التزامن و async/await', en: 'FastAPI Official Docs: Concurrency & async/await' },
        url: 'https://fastapi.tiangolo.com/async/',
        publisher: 'FastAPI',
      },
    ],
    osVariants: {
      windows: {
        title: {
          ar: 'الدرس ١: حلقة الأحداث في FastAPI وتشغيل Uvicorn على Windows PowerShell 7 و WSL2',
          en: 'Lesson 1: FastAPI Event Loop & Running Uvicorn on Windows PowerShell 7 & WSL2',
        },
        subtitle: {
          ar: 'بناء واجهات غير متزامنة سريعة مع مراعاة فروق عمليات العمال (--workers) بين Windows و Linux',
          en: 'Build non-blocking FastAPI routes while navigating multi-worker (--workers) differences between Windows and Linux',
        },
        wslBridgeNote: {
          ar: 'في التطوير المحلي يعمل uv run uvicorn app.main:app --reload مباشرة في PowerShell 7، بينما في الإنتاج المتعدد العمال (--workers 4) نعتمد حاويات Linux أو WSL2.',
          en: 'Local dev runs smoothly via uv run uvicorn app.main:app --reload in PowerShell 7; multi-worker production (--workers 4) targets Linux/WSL2 containers.',
        },
      },
    },
    nextLessonSlug: 'aib-301-sse-timeouts-healthchecks',
    nextLabSlug: 'ai-simulators',
    blocks: [
      {
        id: 'aib301-l1-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'رؤية أثر الحجب المتزامن مقابل await httpx.AsyncClient على زمن الاستجابة المتزامن.', en: 'Observe blocking I/O vs await httpx.AsyncClient concurrency impact directly.' },
          { ar: 'اختيار النموذج الصحيح (async def، def Threadpool، أو Worker Queue) لكل نوع عمل.', en: 'Choose the right model (async def, def threadpool, or Worker Queue) for each workload.' },
        ],
      },
      {
        id: 'aib301-l1-viz',
        type: 'interactive_viz',
        tier: 'core',
        title: { ar: 'محاكي خط أنابيب FastAPI Async مقابل Sync Blocking', en: 'Interactive FastAPI Async Pipeline vs Sync Blocking Simulator' },
        interactiveVizConfig: {
          vizId: 'fastapi-async-pipeline',
          goal: {
            ar: 'بدّل بين الوضع الحاجب والوضع غير المتزامن ولاحظ فرق زمن الاستجابة للطلب الأخير تحت 6 طلبات متزامنة.',
            en: 'Toggle Blocking Sync vs Non-Blocking Async mode and inspect tail latency under 6 concurrent requests.',
          },
        },
      },
      {
        id: 'aib301-l1-code-run',
        type: 'code',
        tier: 'core',
        language: 'bash',
        title: { ar: 'تشغيل خادم FastAPI للتطوير والإنتاج (Linux)', en: 'Running FastAPI in Dev & Production (Linux)' },
        code: `uv run uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload`,
        osVariants: {
          windows: {
            language: 'powershell',
            title: { ar: 'تشغيل خادم FastAPI للتطوير (Windows PowerShell 7)', en: 'Running FastAPI in Dev (Windows PowerShell 7)' },
            code: `uv run uvicorn src.main:app --host 127.0.0.1 --port 8000 --reload`,
          },
        },
      },
      {
        id: 'aib301-l1-quiz-1',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: تجمّد Event Loop', en: 'Checkpoint 1: Event Loop Starvation' },
        quizQuestionId: 'q-aib301-event-loop-blocking',
      },
      {
        id: 'aib301-l1-match',
        type: 'matching',
        tier: 'practice',
        title: { ar: 'تمرين مطابقة: اختيار استراتيجية التنفيذ في FastAPI', en: 'Matching: FastAPI Execution Strategy' },
        quizQuestionId: 'q-aib301-def-vs-async-match',
      },
    ],
  },

  // =========================================================================
  // AIB-301 — Lesson 2: SSE Streaming, Timeouts, Retries & Healthchecks
  // =========================================================================
  'aib-301-sse-timeouts-healthchecks': {
    schemaVersion: 3,
    id: 'aib-301-l2',
    slug: 'aib-301-sse-timeouts-healthchecks',
    courseCode: 'AIB-301',
    courseSlug: 'fastapi-backend',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'mixed',
    osAdaptive: true,
    title: {
      ar: 'الدرس ٢: البث المباشر SSE، المهلات وإعادة المحاولة، وفصل /healthz عن /readyz',
      en: 'Lesson 2: SSE Token Streaming, Bounded Retries & /healthz vs /readyz',
    },
    subtitle: {
      ar: 'بناء بوابة استدلال لا تتعطل عند بطء النماذج اللغوية وتخفض زمن أول توكن (TTFT)',
      en: 'Engineer a resilient LLM gateway with low TTFT streaming and clean failure isolation under upstream outages',
    },
    estimatedMinutes: 25,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-301 • الوحدة ٢ — موثّق من توثيق FastAPI (StreamingResponse, Lifespan)',
      en: 'AIB-301 • Module 2 — Grounded in Official FastAPI Docs (StreamingResponse, Lifespan)',
    },
    references: [
      {
        title: { ar: 'توثيق FastAPI: StreamingResponse', en: 'FastAPI Docs: StreamingResponse' },
        url: 'https://fastapi.tiangolo.com/advanced/custom-response/#streamingresponse',
        publisher: 'FastAPI',
      },
      {
        title: { ar: 'توثيق FastAPI: Lifespan Events', en: 'FastAPI Docs: Lifespan Events' },
        url: 'https://fastapi.tiangolo.com/advanced/events/',
        publisher: 'FastAPI',
      },
    ],
    osVariants: {
      windows: {
        title: {
          ar: 'الدرس ٢: بث SSE والمهلات وفحص /healthz و /readyz عبر PowerShell 7',
          en: 'Lesson 2: SSE Streaming, Timeouts & Testing /healthz//readyz in PowerShell 7',
        },
        subtitle: {
          ar: 'اختبار البث المباشر ونقاط الجاهزية باستخدام curl.exe -N و Invoke-RestMethod في Windows',
          en: 'Verify SSE streams and readiness probes using curl.exe -N and Invoke-RestMethod on Windows',
        },
      },
    },
    nextLabSlug: 'incident-triage',
    blocks: [
      {
        id: 'aib301-l2-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'بث إجابات LLM عبر StreamingResponse بصيغة text/event-stream لخفض TTFT.', en: 'Stream LLM tokens via StreamingResponse (text/event-stream) to minimize TTFT.' },
          { ar: 'تطبيق مهلات صريحة و Exponential Backoff محدود لأخطاء 503 و Timeout فقط.', en: 'Apply explicit timeouts and bounded exponential backoff only on transient 503/timeout failures.' },
          { ar: 'الفصل الواضح بين /healthz (Liveness) و /readyz (Readiness).', en: 'Separate /healthz (process liveness) from /readyz (dependency readiness).' },
        ],
      },
      {
        id: 'aib301-l2-code-curl',
        type: 'code',
        tier: 'core',
        language: 'bash',
        title: { ar: 'اختبار بث SSE ونقطة الجاهزية من الطرفية (Linux)', en: 'Testing SSE Streaming & Readiness from Terminal (Linux)' },
        code: `curl -fsS http://localhost:8000/readyz
curl -N -H "Accept: text/event-stream" -X POST http://localhost:8000/v1/ask/stream -d '{"prompt":"Explain KV cache"}'`,
        osVariants: {
          windows: {
            language: 'powershell',
            title: { ar: 'اختبار بث SSE ونقطة الجاهزية من PowerShell 7', en: 'Testing SSE Streaming & Readiness from PowerShell 7' },
            code: `Invoke-RestMethod http://localhost:8000/readyz
curl.exe -N -H "Accept: text/event-stream" -X POST http://localhost:8000/v1/ask/stream -d "{\\"prompt\\":\\"Explain KV cache\\"}"`,
          },
        },
      },
      {
        id: 'aib301-l2-quiz-sse',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: فائدة البث المباشر SSE', en: 'Checkpoint 1: SSE Streaming & TTFT' },
        quizQuestionId: 'q-aib301-sse-streaming',
      },
      {
        id: 'aib301-l2-quiz-res',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ٢: المرونة وفصل Healthchecks', en: 'Checkpoint 2: Resilience & Healthchecks' },
        quizQuestionId: 'q-aib301-health-vs-ready',
      },
      {
        id: 'aib301-l2-proj',
        type: 'project_checkpoint',
        tier: 'practice',
        title: { ar: 'ربط بالمشروع العملي AIB-301', en: 'AIB-301 Project Checkpoint' },
        projectCheckpointConfig: {
          projectSlug: 'resilient-fastapi-ai-gateway',
          milestoneId: 'ms-301-2',
          summary: {
            ar: 'جرّب تحدي compute_retry_delay في مختبر Python ثم طبّق تحقيق حادث 503 لإغلاق محطة المشروع الثانية.',
            en: 'Pass compute_retry_delay in the Python Sandbox and solve the 503 Incident Triage lab to complete Milestone 2.',
          },
        },
      },
    ],
  },

  // =========================================================================
  // AIB-302 — Lesson 1: RAG Architecture, Chunking & Hybrid Search (Upgraded from Draft -> Approved!)
  // =========================================================================
  'aib-302-rag-foundations': {
    schemaVersion: 3,
    id: 'aib-302-l1',
    slug: 'aib-302-rag-foundations',
    courseCode: 'AIB-302',
    courseSlug: 'llm-applications-rag',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'الدرس ١: معمارية RAG — التقطيع المتداخل، البحث الهجين (BM25 + Dense)، والإسناد المرجعي',
      en: 'Lesson 1: RAG Architecture — Overlapping Chunking, Hybrid Search (BM25 + Dense) & Citations',
    },
    subtitle: {
      ar: 'كيف تبني خط استرجاع دقيق يجمع المعنى الدلالي مع التطابق اللفظي ويحفظ سياق الحدود',
      en: 'Engineer a precision retrieval pipeline fusing semantic vectors with lexical BM25 while preserving boundary context',
    },
    estimatedMinutes: 24,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-302 • الوحدة ١ — موثّق من pgvector و PostgreSQL Full-Text Search وورقة RAG',
      en: 'AIB-302 • Module 1 — Grounded in pgvector, PostgreSQL FTS & Lewis et al. RAG',
    },
    references: [
      {
        title: { ar: 'توثيق pgvector الرسمي', en: 'pgvector Official Documentation' },
        url: 'https://github.com/pgvector/pgvector',
        publisher: 'pgvector',
      },
      {
        title: { ar: 'توثيق PostgreSQL للبحث النصي الكامل', en: 'PostgreSQL Full-Text Search Docs' },
        url: 'https://www.postgresql.org/docs/current/textsearch.html',
        publisher: 'PostgreSQL',
      },
    ],
    nextLessonSlug: 'aib-302-hybrid-eval-grounding',
    nextLabSlug: 'rag-playground',
    blocks: [
      {
        id: 'r1-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'فهم المراحل الثلاث لخط أنابيب RAG: الفهرسة، الاسترجاع الهجين، والتوليد المسند.', en: 'Master the 3 RAG stages: indexing, hybrid retrieval, and citation-grounded generation.' },
          { ar: 'موازنة حجم المقطع (Chunk Size) والتداخل (Overlap 10%–20%) لتقليل فقدان السياق وتكلفة التوكنز.', en: 'Balance chunk size and 10%–20% overlap to prevent context splits without bloating storage.' },
          { ar: 'شرح لماذا ينقذ البحث الهجين (BM25 + Dense عبر RRF) الاستعلامات التي تحتوي رموز أخطاء دقيقة.', en: 'Explain why Hybrid Search (BM25 + Dense via RRF) rescues exact error-code queries.' },
        ],
      },
      {
        id: 'r2-diagram',
        type: 'diagram',
        tier: 'core',
        diagramId: 'rag-flow',
        title: { ar: 'مخطط خط أنابيب RAG الإنتاجي', en: 'Production RAG Pipeline Architecture' },
        body: {
          ar: 'تُقطّع الوثائق بتداخل مضبوط وتُفهرس معاً كمتجهات (Dense) وكلمات مفتاحية (BM25). عند السؤال ندمج القائمتين بـ RRF ونمرر أعلى المقاطع مع فرض الإسناد المرجعي.',
          en: 'Documents are chunked with overlap and indexed into both dense vectors and BM25. Queries fuse both rankings via RRF and inject top-K passages with strict citation instructions.',
        },
      },
      {
        id: 'r2b-viz',
        type: 'interactive_viz',
        tier: 'core',
        title: { ar: 'مختبر البحث الهجين في الفضاء ثنائي الأبعاد (Dense vs BM25 + RRF)', en: 'Interactive 2D Hybrid Search Lab (Dense vs BM25 + RRF)' },
        interactiveVizConfig: {
          vizId: 'vector-rag-space-2d',
          goal: {
            ar: 'بدّل بين وضع Dense فقط ووضع Hybrid (RRF) ولاحظ كيف يرتفع ترتيب المستند الذي يحتوي رمز الخطأ الحرفي.',
            en: 'Toggle Dense-only vs Hybrid RRF mode and watch the exact error-code document jump to rank #1.',
          },
        },
      },
      {
        id: 'r3-quiz',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: تقييم ذاتي للتقطيع المتداخل', en: 'Checkpoint 1: Chunk Overlap Self-Check' },
        quizQuestionId: 'q-aib302-rag-grounding',
      },
      {
        id: 'r4-quiz-hybrid',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ٢: متى ينقذ البحث الهجين النظام؟', en: 'Checkpoint 2: When Hybrid Search Wins' },
        quizQuestionId: 'q-aib302-hybrid-bm25-rrf',
      },
    ],
  },

  // =========================================================================
  // AIB-302 — Lesson 2: RAG Evaluation (Recall@K, Faithfulness) & Grounded Refusal
  // =========================================================================
  'aib-302-hybrid-eval-grounding': {
    schemaVersion: 3,
    id: 'aib-302-l2',
    slug: 'aib-302-hybrid-eval-grounding',
    courseCode: 'AIB-302',
    courseSlug: 'llm-applications-rag',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'الدرس ٢: تقييم RAG العلمي (Recall@K و Faithfulness) وسياسة الرفض الآمن',
      en: 'Lesson 2: Scientific RAG Evaluation (Recall@K, Faithfulness) & Grounded Refusal',
    },
    subtitle: {
      ar: 'كيف تعزل أعطال الاسترجاع عن هلوسة التوليد وتضبط ميزانية السياق وعتبة الرفض بدقة',
      en: 'Separate retrieval failures from generator hallucinations while tuning context budgets and abstention thresholds',
    },
    estimatedMinutes: 25,
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-302 • الوحدة ٢ — موثّق من ورقة RAG و pgvector HNSW',
      en: 'AIB-302 • Module 2 — Grounded in Lewis et al. RAG & pgvector HNSW Docs',
    },
    references: [
      {
        title: { ar: 'ورقة RAG الأصلية (arXiv)', en: 'Retrieval-Augmented Generation Paper (arXiv)' },
        url: 'https://arxiv.org/abs/2005.11401',
        publisher: 'arXiv',
      },
      {
        title: { ar: 'فهارس pgvector HNSW', en: 'pgvector HNSW Indexing' },
        url: 'https://github.com/pgvector/pgvector#indexing',
        publisher: 'pgvector',
      },
    ],
    nextLabSlug: 'rag-playground',
    blocks: [
      {
        id: 'aib302-l2-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'فصل تقييم المسترجع (Recall@K) عن تقييم المولّد (Faithfulness) لتوجيه الإصلاح الهندسي الصحيح.', en: 'Decouple Retriever (Recall@K) from Generator (Faithfulness) diagnostics.' },
          { ar: 'فرض عتبة ثقة وسياسة رفض صريحة (Refusal Policy) عندما تخلو المقاطع المسترجعة من الدليل.', en: 'Enforce a similarity threshold and explicit refusal policy when evidence is missing.' },
          { ar: 'حساب أثر طول سياق المقاطع المسترجعة على ذاكرة KV-Cache وزمن الاستجابة.', en: 'Budget retrieved context tokens against GPU KV-Cache VRAM and latency.' },
        ],
      },
      {
        id: 'aib302-l2-viz-vram',
        type: 'interactive_viz',
        tier: 'core',
        title: { ar: 'مختبر ميزانية السياق وذاكرة KV-Cache', en: 'Interactive Context Budget & KV-Cache VRAM Lab' },
        interactiveVizConfig: {
          vizId: 'vram-kv-cache-lab',
          goal: {
            ar: 'ارفع طول السياق (Context Length) من 4K إلى 32K ولاحظ كيف ينفجر استهلاك KV-Cache عند حشو مقاطع RAG غير ضرورية.',
            en: 'Increase Context Length from 4K to 32K and see how stuffing unnecessary RAG chunks inflates KV-Cache VRAM.',
          },
        },
      },
      {
        id: 'aib302-l2-match-eval',
        type: 'matching',
        tier: 'core',
        title: { ar: 'نقطة تحقق ١: تشخيص أعطال RAG عبر المقاييس', en: 'Checkpoint 1: Diagnosing RAG Failures via Metrics' },
        quizQuestionId: 'q-aib302-eval-metrics',
      },
      {
        id: 'aib302-l2-quiz-refusal',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة تحقق ٢: عتبة الثقة وسياسة الرفض الآمن', en: 'Checkpoint 2: Confidence Threshold & Refusal' },
        quizQuestionId: 'q-aib302-refusal-threshold',
      },
      {
        id: 'aib302-l2-proj',
        type: 'project_checkpoint',
        tier: 'practice',
        title: { ar: 'ربط بالمشروع العملي AIB-302', en: 'AIB-302 Project Checkpoint' },
        projectCheckpointConfig: {
          projectSlug: 'grounded-rag-service',
          milestoneId: 'ms-rag-2',
          summary: {
            ar: 'أكمل تحدي chunk_text في مختبر Python وجرّب عتبات الاسترجاع في RAG Playground ثم وثّق نتائجك في مشروع AIB-302.',
            en: 'Pass chunk_text in Python Sandbox, experiment in RAG Playground, and log your eval metrics in Project AIB-302.',
          },
        },
      },
    ],
  },
};
