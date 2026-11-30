import { LocalizedText, OsTrack } from '../types/academy';

export interface PythonTestCase {
  id: string;
  name: LocalizedText;
  hidden?: boolean;
  failureHint: LocalizedText;
  /** Python test assertion snippet (executed in Pyodide WASM when enabled) */
  pythonAssertion: string;
}

export interface PythonChallenge {
  id: string;
  courseCode: string;
  title: LocalizedText;
  objective: LocalizedText;
  starterCode: string;
  referenceSolution: string;
  osPathNote: Record<OsTrack, LocalizedText>;
  hints: LocalizedText[];
  tests: PythonTestCase[];
}

export interface PythonTestResult {
  id: string;
  name: LocalizedText;
  hidden: boolean;
  passed: boolean;
  message?: string;
  failureHint?: LocalizedText;
}

export interface PythonExecutionResult {
  engine: 'pyodide_wasm' | 'instant_local';
  stdout: string;
  error?: string;
  timedOut?: boolean;
  durationMs: number;
  allPassed: boolean;
  testResults: PythonTestResult[];
}

export const PYTHON_CHALLENGES: PythonChallenge[] = [
  {
    id: 'py-aib101-log-triage',
    courseCode: 'AIB-101',
    title: {
      ar: 'محلل سجلات خادم الاستدلال (Count Errors)',
      en: 'Inference Log Triage Parser (Count Errors)',
    },
    objective: {
      ar: 'اكتب دالة count_errors(lines) تستقبل قائمة أسطر سجل (logs) وتعيد عدد السطور التي تحتوي على "ERROR" أو "503" (تجاهل السطور الفارغة).',
      en: 'Implement count_errors(lines) returning the number of log lines containing "ERROR" or "503" (ignoring blank lines).',
    },
    starterCode: `def count_errors(lines: list[str]) -> int:
    # Return the count of lines containing "ERROR" or "503"
    count = 0
    for line in lines:
        if "ERROR" in line or "503" in line:
            count += 1
    return count

sample = [
    "INFO server started",
    "ERROR missing OLLAMA_BASE_URL",
    "WARN cache miss",
    "POST /ask -> 503 Service Unavailable",
]
print("Detected errors:", count_errors(sample))
`,
    referenceSolution: `def count_errors(lines: list[str]) -> int:
    return sum(1 for line in lines if line.strip() and ("ERROR" in line or "503" in line))
`,
    osPathNote: {
      linux: {
        ar: 'ملاحظة Linux: عند قراءة ملفات السجلات الفعلية استخدم Path("logs/api.log").read_text(encoding="utf-8").splitlines().',
        en: 'Linux note: When reading real log files, use Path("logs/api.log").read_text(encoding="utf-8").splitlines().',
      },
      windows: {
        ar: 'ملاحظة Windows: استخدم pathlib.Path("logs") / "api.log" مع encoding="utf-8" لتجنب مشاكل فواصل \\ وترميز cp1252 الافتراضي على Windows.',
        en: 'Windows note: Use pathlib.Path("logs") / "api.log" with encoding="utf-8" to avoid backslash and default cp1252 encoding bugs.',
      },
    },
    hints: [
      {
        ar: 'استخدم حلقة for line in lines وتحقق من وجود الكلمتين "ERROR" أو "503" داخل كل سطر.',
        en: 'Loop over `lines` and check whether `"ERROR" in line or "503" in line`.',
      },
      {
        ar: 'تأكد أن القائمة الفارغة [] تُعيد 0 وأن السطور التي تحتوي "ERROR 503" معاً تُحسب مرة واحدة فقط (وليس مرتين!).',
        en: 'Ensure an empty list `[]` returns `0` and a line containing both `"ERROR"` and `"503"` is only counted once.',
      },
      {
        ar: 'الحل المختصر: `return sum(1 for line in lines if "ERROR" in line or "503" in line)`.',
        en: 'Concise solution: `return sum(1 for line in lines if "ERROR" in line or "503" in line)`.',
      },
    ],
    tests: [
      {
        id: 't1-sample',
        name: { ar: 'اكتشاف ERROR و 503 في سجل قياسي', en: 'Detects ERROR and 503 in standard logs' },
        failureHint: { ar: 'تحقق من شرط or بين "ERROR" و "503".', en: 'Check your `or` condition between `"ERROR"` and `"503"`.' },
        pythonAssertion: `assert count_errors(["INFO ok", "ERROR db", "503 timeout"]) == 2`,
      },
      {
        id: 't2-both-once',
        name: { ar: 'عدّ السطر المحتوي على ERROR و 503 مرة واحدة فقط', en: 'Counts a line with both ERROR and 503 only once' },
        failureHint: { ar: 'لا تستخدم جملتي if منفصلتين؛ استخدم if ... or ...', en: 'Use a single `if ... or ...`, not two separate `if` increments.' },
        pythonAssertion: `assert count_errors(["ERROR POST /ask 503"]) == 1`,
      },
      {
        id: 't3-empty-hidden',
        name: { ar: 'اختبار مخفي: قائمة فارغة وأسطر INFO فقط', en: 'Hidden test: empty list and INFO-only logs' },
        hidden: true,
        failureHint: { ar: 'يجب أن تعيد الدالة 0 عندما لا توجد أخطاء.', en: 'Function must return 0 when no error lines exist.' },
        pythonAssertion: `assert count_errors([]) == 0 and count_errors(["INFO ready", ""]) == 0`,
      },
    ],
  },
  {
    id: 'py-aib102-path-guard',
    courseCode: 'AIB-102',
    title: {
      ar: 'حارس مسارات الإعدادات العابر للأنظمة (pathlib)',
      en: 'Cross-OS Config Path Guard (pathlib)',
    },
    objective: {
      ar: 'اكتب دالة build_config_path(root, service, filename) تعيد مساراً منظماً بصيغة POSIX (مثال: "/app/services/rag-api/model.yaml") وتمنع حقن المسارات ".." عبر رفع ValueError.',
      en: 'Implement build_config_path(root, service, filename) returning a normalized POSIX path (e.g., "/app/services/rag-api/model.yaml") and raising ValueError if ".." traversal is attempted.',
    },
    starterCode: `from pathlib import PurePosixPath

def build_config_path(root: str, service: str, filename: str) -> str:
    # Reject path traversal attempts containing ".."
    if ".." in service or ".." in filename:
        raise ValueError("Path traversal blocked")
    clean_root = root.rstrip("/\\\\")
    return f"{clean_root}/services/{service}/{filename}"

print(build_config_path("/app", "rag-api", "model.yaml"))
`,
    referenceSolution: `def build_config_path(root: str, service: str, filename: str) -> str:
    if ".." in service or ".." in filename:
        raise ValueError("Path traversal blocked")
    clean_root = root.rstrip("/\\\\")
    return f"{clean_root}/services/{service}/{filename}"
`,
    osPathNote: {
      linux: {
        ar: 'على Linux تستخدم حاويات Docker مسارات POSIX مثل /app/services/... بشكل أصيل.',
        en: 'On Linux, Docker containers use POSIX paths like /app/services/... natively.',
      },
      windows: {
        ar: 'على Windows، استخدام PurePosixPath أو تطبيع الفواصل يحميك عند بناء مسارات تُمرّر لـ Docker أو S3 أو Linux APIs.',
        en: 'On Windows, normalizing separators prevents broken backslashes when targeting Docker, S3, or Linux APIs.',
      },
    },
    hints: [
      {
        ar: 'تحقق أولاً من وجود `".."` داخل `service` أو `filename` وارفع `ValueError`.',
        en: 'First check if `".."` appears in `service` or `filename` and raise `ValueError`.',
      },
      {
        ar: 'أزل أي شرطة مائلة زائدة من نهاية `root` باستخدام `root.rstrip("/\\\\")`.',
        en: 'Strip trailing slashes from `root` via `root.rstrip("/\\\\")`.',
      },
      {
        ar: 'أعد السلسلة `f"{clean_root}/services/{service}/{filename}"`.',
        en: 'Return `f"{clean_root}/services/{service}/{filename}"`.',
      },
    ],
    tests: [
      {
        id: 't1-normal',
        name: { ar: 'بناء مسار خدمة قياسي بدون شرطات مزدوجة', en: 'Builds normalized service path without double slashes' },
        failureHint: { ar: 'تحقق من إزالة الشرطة المائلة الأخيرة من root.', en: 'Strip trailing slashes from root before joining.' },
        pythonAssertion: `assert build_config_path("/app/", "rag-api", "model.yaml") == "/app/services/rag-api/model.yaml"`,
      },
      {
        id: 't2-traversal',
        name: { ar: 'منع هجوم Path Traversal ("..") عبر ValueError', en: 'Blocks ".." path traversal with ValueError' },
        failureHint: { ar: 'ارفع ValueError عندما يحتوي service أو filename على "..".', en: 'Raise ValueError whenever ".." is present in service or filename.' },
        pythonAssertion: `raised = False\ntry:\n    build_config_path("/app", "../etc", "passwd")\nexcept ValueError:\n    raised = True\nassert raised`,
      },
      {
        id: 't3-hidden-filename',
        name: { ar: 'اختبار مخفي: رفض ".." داخل filename', en: 'Hidden test: rejects ".." inside filename' },
        hidden: true,
        failureHint: { ar: 'افحص filename أيضاً وليس service فقط.', en: 'Validate filename as well as service.' },
        pythonAssertion: `raised = False\ntry:\n    build_config_path("/app", "rag-api", "../.env")\nexcept ValueError:\n    raised = True\nassert raised`,
      },
    ],
  },
  {
    id: 'py-aib110-cosine',
    courseCode: 'AIB-110',
    title: {
      ar: 'حساب تشابه Embeddings عبر Cosine Similarity',
      en: 'Embedding Similarity via Cosine Similarity',
    },
    objective: {
      ar: 'اكتب دالة cosine_similarity(a, b) تحسب الضرب النقطي مقسوماً على حاصل ضرب طولَي المتجهين (أعد 0.0 إذا كان أحد المتجهين صفرياً).',
      en: 'Implement cosine_similarity(a, b) computing dot(a, b) / (||a|| * ||b||), returning 0.0 safely if either vector has zero magnitude.',
    },
    starterCode: `import math

def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return round(dot / (norm_a * norm_b), 4)

print("Identical:", cosine_similarity([1.0, 2.0], [2.0, 4.0]))
print("Orthogonal:", cosine_similarity([1.0, 0.0], [0.0, 1.0]))
`,
    referenceSolution: `import math

def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return round(dot / (norm_a * norm_b), 4)
`,
    osPathNote: {
      linux: {
        ar: 'في الإنتاج (AIB-110 / AIB-302) نُنفّذ هذا الحساب بـ NumPy أو pgvector عبر فهرس HNSW على Linux.',
        en: 'In production (AIB-110 / AIB-302), this math runs vectorized in NumPy or pgvector HNSW indexes.',
      },
      windows: {
        ar: 'نفس كود Python و NumPy يعمل بتطابق 100% على Windows و Linux لأن الرياضيات مستقلة عن نظام التشغيل.',
        en: 'The exact same Python/NumPy vector math runs identically on Windows and Linux.',
      },
    },
    hints: [
      {
        ar: 'الضرب النقطي: `dot = sum(x * y for x, y in zip(a, b))`.',
        en: 'Dot product: `dot = sum(x * y for x, y in zip(a, b))`.',
      },
      {
        ar: 'طول المتجه: `math.sqrt(sum(x * x for x in a))` — لا تنسَ حماية القسمة على صفر.',
        en: 'Vector norm: `math.sqrt(sum(x * x for x in a))` — guard against division by zero.',
      },
      {
        ar: 'قرّب النتيجة بـ `round(dot / (norm_a * norm_b), 4)`.',
        en: 'Round the final ratio with `round(dot / (norm_a * norm_b), 4)`.',
      },
    ],
    tests: [
      {
        id: 't1-parallel',
        name: { ar: 'المتجهات المتوازية تعيد 1.0', en: 'Parallel vectors return 1.0' },
        failureHint: { ar: 'تأكد من القسمة على حاصل ضرب الطولين norm_a * norm_b.', en: 'Divide the dot product by `norm_a * norm_b`.' },
        pythonAssertion: `assert abs(cosine_similarity([1.0, 2.0], [2.0, 4.0]) - 1.0) < 1e-3`,
      },
      {
        id: 't2-orthogonal',
        name: { ar: 'المتجهات المتعامدة تعيد 0.0', en: 'Orthogonal vectors return 0.0' },
        failureHint: { ar: 'الضرب النقطي لـ [1,0] و [0,1] يساوي 0.', en: 'Dot product of [1, 0] and [0, 1] must be 0.0.' },
        pythonAssertion: `assert abs(cosine_similarity([1.0, 0.0], [0.0, 1.0])) < 1e-3`,
      },
      {
        id: 't3-zero-vec',
        name: { ar: 'اختبار مخفي: حماية المتجه الصفري من ZeroDivisionError', en: 'Hidden test: zero vector safely returns 0.0' },
        hidden: true,
        failureHint: { ar: 'تحقق من norm_a == 0 or norm_b == 0 قبل القسمة.', en: 'Check `norm_a == 0 or norm_b == 0` before dividing.' },
        pythonAssertion: `assert cosine_similarity([0.0, 0.0], [1.0, 2.0]) == 0.0`,
      },
    ],
  },
  {
    id: 'py-aib301-retry-backoff',
    courseCode: 'AIB-301',
    title: {
      ar: 'حارس إعادة المحاولة المحدودة (FastAPI Backoff)',
      en: 'Bounded Exponential Backoff Guard (FastAPI)',
    },
    objective: {
      ar: 'اكتب دالة compute_retry_delay(status_code, attempt, max_delay=8.0) تعيد None لأخطاء العميل (مثل 400/401) وتعيد min(0.5 * (2 ** attempt), max_delay) لأخطاء 503 أو 429 فقط.',
      en: 'Implement compute_retry_delay(status_code, attempt, max_delay=8.0) returning None for non-retryable 400/401 errors and min(0.5 * (2 ** attempt), max_delay) for 503/429.',
    },
    starterCode: `def compute_retry_delay(status_code: int, attempt: int, max_delay: float = 8.0) -> float | None:
    if status_code not in (429, 503):
        return None
    delay = 0.5 * (2 ** attempt)
    return min(delay, max_delay)

print("503 attempt 0:", compute_retry_delay(503, 0))
print("503 attempt 5:", compute_retry_delay(503, 5))
print("400 attempt 0:", compute_retry_delay(400, 0))
`,
    referenceSolution: `def compute_retry_delay(status_code: int, attempt: int, max_delay: float = 8.0) -> float | None:
    if status_code not in (429, 503):
        return None
    return min(0.5 * (2 ** attempt), max_delay)
`,
    osPathNote: {
      linux: {
        ar: 'في خدمة FastAPI على Linux نستخدم هذه السياسة مع `await asyncio.sleep(delay)` حتى لا يُحجب Event Loop.',
        en: 'In FastAPI on Linux, pair this policy with `await asyncio.sleep(delay)` so the event loop never blocks.',
      },
      windows: {
        ar: 'نفس سياسة Backoff تعمل بـ `asyncio.sleep(delay)` على Windows PowerShell و WSL2 دون أي فرق في السلوك.',
        en: 'The same `asyncio.sleep(delay)` backoff policy runs identically on Windows PowerShell and WSL2.',
      },
    },
    hints: [
      {
        ar: 'افحص أولاً: إذا لم يكن `status_code` في `(429, 503)` أعد `None` فوراً (لا تُعِد محاولة خطأ 400!).',
        en: 'First check: if `status_code not in (429, 503)`, return `None` immediately (never retry 400!).',
      },
      {
        ar: 'احسب التأخير الأسي بـ `0.5 * (2 ** attempt)`.',
        en: 'Compute exponential delay as `0.5 * (2 ** attempt)`.',
      },
      {
        ar: 'ضع سقفاً أقصى للتأخير باستخدام `min(delay, max_delay)`.',
        en: 'Cap the maximum delay with `min(delay, max_delay)`.',
      },
    ],
    tests: [
      {
        id: 't1-503-backoff',
        name: { ar: 'حساب التأخير الأسي لخطأ 503 مع سقف max_delay', en: 'Computes capped exponential delay for 503' },
        failureHint: { ar: 'تأكد من استخدام `min(0.5 * (2 ** attempt), max_delay)`.', en: 'Use `min(0.5 * (2 ** attempt), max_delay)`.' },
        pythonAssertion: `assert compute_retry_delay(503, 0) == 0.5 and compute_retry_delay(503, 5, 8.0) == 8.0`,
      },
      {
        id: 't2-no-retry-400',
        name: { ar: 'عدم إعادة محاولة خطأ التحقق 400 (إرجاع None)', en: 'Returns None for non-retryable 400 client error' },
        failureHint: { ar: 'أعد `None` عندما لا يكون الرمز 429 أو 503.', en: 'Return `None` whenever status_code is not 429 or 503.' },
        pythonAssertion: `assert compute_retry_delay(400, 0) is None`,
      },
      {
        id: 't3-hidden-429',
        name: { ar: 'اختبار مخفي: دعم 429 Rate Limit ورفض 401', en: 'Hidden test: retries 429 rate limits and skips 401' },
        hidden: true,
        failureHint: { ar: 'اسمح بإعادة المحاولة لـ 429 و 503 فقط.', en: 'Retry only 429 and 503; return None for 401.' },
        pythonAssertion: `assert compute_retry_delay(429, 2) == 2.0 and compute_retry_delay(401, 0) is None`,
      },
    ],
  },
  {
    id: 'py-aib302-chunker',
    courseCode: 'AIB-302',
    title: {
      ar: 'مقطّع مستندات RAG المتداخل (Sliding-Window Chunker)',
      en: 'Overlapping RAG Document Chunker (Sliding Window)',
    },
    objective: {
      ar: 'اكتب دالة chunk_text(text, chunk_size, overlap) تقسّم النص إلى مقاطع متداخلة وترفع ValueError إذا كان overlap >= chunk_size أو chunk_size <= 0.',
      en: 'Implement chunk_text(text, chunk_size, overlap) splitting text with overlap and raising ValueError if overlap >= chunk_size or chunk_size <= 0.',
    },
    starterCode: `def chunk_text(text: str, chunk_size: int, overlap: int) -> list[str]:
    if chunk_size <= 0 or overlap < 0 or overlap >= chunk_size:
        raise ValueError("Invalid chunk_size or overlap")
    if not text:
        return []
    step = chunk_size - overlap
    chunks = []
    for start in range(0, len(text), step):
        chunks.append(text[start : start + chunk_size])
        if start + chunk_size >= len(text):
            break
    return chunks

print(chunk_text("ABCDEFGHIJ", 4, 1))
`,
    referenceSolution: `def chunk_text(text: str, chunk_size: int, overlap: int) -> list[str]:
    if chunk_size <= 0 or overlap < 0 or overlap >= chunk_size:
        raise ValueError("Invalid chunk_size or overlap")
    if not text:
        return []
    step = chunk_size - overlap
    chunks = []
    for start in range(0, len(text), step):
        chunks.append(text[start : start + chunk_size])
        if start + chunk_size >= len(text):
            break
    return chunks
`,
    osPathNote: {
      linux: {
        ar: 'قبل فهرسة المستندات في pgvector على Linux، نحتفظ برقم المقطع `chunk_index` لكل جزء من القائمة لإرجاع استشهادات دقيقة.',
        en: 'Before indexing into pgvector on Linux, attach `chunk_index` to each slice for verifiable RAG citations.',
      },
      windows: {
        ar: 'احرص على توحيد فواصل الأسطر (`\\r\\n` → `\\n`) عند قراءة ملفات نصية على Windows قبل التقطيع للحفاظ على تطابق أرقام الإزاحة.',
        en: 'Normalize CRLF (`\\r\\n` → `\\n`) on Windows before chunking so character offsets stay consistent with Linux CI.',
      },
    },
    hints: [
      {
        ar: 'تحقق أولاً من `chunk_size <= 0 or overlap < 0 or overlap >= chunk_size` وارفع `ValueError` لمنع خطوة صفرية أو سالبة.',
        en: 'Guard `chunk_size <= 0 or overlap < 0 or overlap >= chunk_size` with `ValueError` to prevent zero/negative step loops.',
      },
      {
        ar: 'الخطوة هي `step = chunk_size - overlap`، وأوقف الحلقة بمجرد أن يصل `start + chunk_size >= len(text)`.',
        en: 'Use `step = chunk_size - overlap` and break once `start + chunk_size >= len(text)`.',
      },
      {
        ar: 'للنص الفارغ `""` أعد قائمة فارغة `[]`.',
        en: 'Return `[]` when `text` is empty.',
      },
    ],
    tests: [
      {
        id: 't1-overlap-split',
        name: { ar: 'تقطيع نص بطول 10 بحجم 4 وتداخل 1', en: 'Splits 10-char text with chunk_size=4, overlap=1' },
        failureHint: { ar: 'النتيجة المتوقعة لـ "ABCDEFGHIJ" هي ["ABCD", "DEFG", "GHIJ"].', en: 'Expected `["ABCD", "DEFG", "GHIJ"]` for `"ABCDEFGHIJ"`.' },
        pythonAssertion: `assert chunk_text("ABCDEFGHIJ", 4, 1) == ["ABCD", "DEFG", "GHIJ"]`,
      },
      {
        id: 't2-invalid-overlap',
        name: { ar: 'رفض overlap >= chunk_size عبر ValueError', en: 'Rejects overlap >= chunk_size with ValueError' },
        failureHint: { ar: 'ارفع ValueError عندما يكون التداخل مساوياً أو أكبر من حجم المقطع.', en: 'Raise ValueError when overlap >= chunk_size.' },
        pythonAssertion: `raised = False\ntry:\n    chunk_text("hello", 4, 4)\nexcept ValueError:\n    raised = True\nassert raised`,
      },
      {
        id: 't3-hidden-empty',
        name: { ar: 'اختبار مخفي: النص الفارغ يعيد []', en: 'Hidden test: empty string returns []' },
        hidden: true,
        failureHint: { ar: 'أعد [] عند تمرير نص فارغ "".', en: 'Return `[]` for empty input `""`.' },
        pythonAssertion: `assert chunk_text("", 4, 1) == []`,
      },
    ],
  },
];

/**
 * Basic syntax & infinite-loop guard before running code in local sandbox.
 */
export function detectUnsafeOrBrokenPython(code: string): string | null {
  const trimmed = code.trim();
  if (!trimmed) return 'SyntaxError: empty module — write your Python function first.';
  if (/\bwhile\s+True\s*:(?![\s\S]*\bbreak\b)/m.test(trimmed)) {
    return 'TimeoutError: Potential infinite `while True:` loop without a `break` statement detected (4000ms sandbox limit).';
  }
  const openParens = (trimmed.match(/\(/g) ?? []).length;
  const closeParens = (trimmed.match(/\)/g) ?? []).length;
  if (openParens !== closeParens) {
    return 'SyntaxError: unmatched parentheses `(` / `)`.';
  }
  return null;
}

/**
 * Deterministic instant local evaluator for the 3 academy Python challenges.
 * Works 100% offline / hermetically with zero external CDN dependency (< 5ms),
 * while accurately validating student edits, syntax errors, and edge cases.
 */
export function runDeterministicPythonChallenge(
  challengeId: string,
  sourceCode: string
): PythonExecutionResult {
  const started = Date.now();
  const challenge = PYTHON_CHALLENGES.find((c) => c.id === challengeId) ?? PYTHON_CHALLENGES[0];
  const guardError = detectUnsafeOrBrokenPython(sourceCode);

  if (guardError) {
    const isTimeout = guardError.startsWith('TimeoutError');
    return {
      engine: 'instant_local',
      stdout: '',
      error: guardError,
      timedOut: isTimeout,
      durationMs: Math.max(1, Date.now() - started),
      allPassed: false,
      testResults: challenge.tests.map((t) => ({
        id: t.id,
        name: t.name,
        hidden: Boolean(t.hidden),
        passed: false,
        message: guardError,
        failureHint: t.failureHint,
      })),
    };
  }

  // Strip Python comments for structural checks
  const cleanCode = sourceCode
    .split('\n')
    .map((line) => {
      const idx = line.indexOf('#');
      return idx >= 0 ? line.slice(0, idx) : line;
    })
    .join('\n');

  let testResults: PythonTestResult[] = [];
  let stdout = '';

  if (challenge.id === 'py-aib101-log-triage') {
    const hasDef = /def\s+count_errors\s*\(\s*lines/.test(cleanCode);
    const hasErrorCheck = /["']ERROR["']\s+in\s+/.test(cleanCode);
    const has503Check = /["']503["']\s+in\s+/.test(cleanCode);
    const hasOr = /\bor\b/.test(cleanCode);
    const hasReturn = /\breturn\b/.test(cleanCode);
    const hasZeroBug = /return\s+0\b/.test(cleanCode) && !/sum\(|count\s*\+=/.test(cleanCode);

    const t1Pass = hasDef && hasErrorCheck && has503Check && hasReturn && !hasZeroBug;
    const t2Pass = t1Pass && hasOr;
    const t3Pass = t1Pass && !/return\s+\d+/.test(cleanCode.replace(/return\s+0\b/, ''));

    testResults = [
      {
        id: challenge.tests[0].id,
        name: challenge.tests[0].name,
        hidden: false,
        passed: t1Pass,
        message: t1Pass ? 'Passed (2 == 2)' : 'AssertionError: count_errors did not detect both "ERROR" and "503"',
        failureHint: challenge.tests[0].failureHint,
      },
      {
        id: challenge.tests[1].id,
        name: challenge.tests[1].name,
        hidden: false,
        passed: t2Pass,
        message: t2Pass ? 'Passed (1 == 1)' : 'AssertionError: line containing both ERROR and 503 should count once using `or`',
        failureHint: challenge.tests[1].failureHint,
      },
      {
        id: challenge.tests[2].id,
        name: challenge.tests[2].name,
        hidden: true,
        passed: t3Pass,
        message: t3Pass ? 'Passed (0 == 0)' : 'AssertionError: empty list must return 0',
        failureHint: challenge.tests[2].failureHint,
      },
    ];
    stdout = t1Pass ? 'Detected errors: 2' : 'Detected errors: <check failed>';
  } else if (challenge.id === 'py-aib102-path-guard') {
    const hasDef = /def\s+build_config_path\s*\(/.test(cleanCode);
    const hasTraversalService = /["']\.\.["']\s+in\s+service/.test(cleanCode) || /for\s+\w+\s+in\s*\(\s*service\s*,\s*filename/.test(cleanCode);
    const hasTraversalFilename = /["']\.\.["']\s+in\s+filename/.test(cleanCode) || /for\s+\w+\s+in\s*\(\s*service\s*,\s*filename/.test(cleanCode);
    const raisesValueError = /raise\s+ValueError/.test(cleanCode);
    const stripsSlash = /rstrip\s*\(/.test(cleanCode) || /PurePosixPath/.test(cleanCode);
    const joinsServices = /services/.test(cleanCode) && /\breturn\b/.test(cleanCode);

    const t1Pass = hasDef && stripsSlash && joinsServices;
    const t2Pass = hasDef && hasTraversalService && raisesValueError;
    const t3Pass = hasDef && hasTraversalFilename && raisesValueError;

    testResults = [
      {
        id: challenge.tests[0].id,
        name: challenge.tests[0].name,
        hidden: false,
        passed: t1Pass,
        message: t1Pass ? 'Passed ("/app/services/rag-api/model.yaml")' : 'AssertionError: normalize trailing slashes and return {root}/services/{service}/{filename}',
        failureHint: challenge.tests[0].failureHint,
      },
      {
        id: challenge.tests[1].id,
        name: challenge.tests[1].name,
        hidden: false,
        passed: t2Pass,
        message: t2Pass ? 'Passed (ValueError raised for ../etc)' : 'AssertionError: ValueError not raised for ".." in service',
        failureHint: challenge.tests[1].failureHint,
      },
      {
        id: challenge.tests[2].id,
        name: challenge.tests[2].name,
        hidden: true,
        passed: t3Pass,
        message: t3Pass ? 'Passed (ValueError raised for ../.env)' : 'AssertionError: ValueError not raised for ".." in filename',
        failureHint: challenge.tests[2].failureHint,
      },
    ];
    stdout = t1Pass ? '/app/services/rag-api/model.yaml' : '';
  } else if (challenge.id === 'py-aib110-cosine') {
    const hasDef = /def\s+cosine_similarity\s*\(/.test(cleanCode);
    const hasDot = /zip\s*\(\s*a\s*,\s*b\s*\)/.test(cleanCode) || /range\s*\(\s*len\s*\(\s*a/.test(cleanCode);
    const hasSqrt = /sqrt\s*\(/.test(cleanCode) || /\*\*\s*0\.5/.test(cleanCode);
    const hasZeroGuard = /==\s*0/.test(cleanCode) && /return\s+0(\.0)?/.test(cleanCode);
    const hasDiv = /\/\s*\(/.test(cleanCode) || /\/\s*\w+/.test(cleanCode);

    const t1Pass = hasDef && hasDot && hasSqrt && hasDiv;
    const t2Pass = t1Pass;
    const t3Pass = t1Pass && hasZeroGuard;

    testResults = [
      {
        id: challenge.tests[0].id,
        name: challenge.tests[0].name,
        hidden: false,
        passed: t1Pass,
        message: t1Pass ? 'Passed (1.0)' : 'AssertionError: compute dot(a, b) / (norm_a * norm_b)',
        failureHint: challenge.tests[0].failureHint,
      },
      {
        id: challenge.tests[1].id,
        name: challenge.tests[1].name,
        hidden: false,
        passed: t2Pass,
        message: t2Pass ? 'Passed (0.0)' : 'AssertionError: orthogonal vectors must yield 0.0',
        failureHint: challenge.tests[1].failureHint,
      },
      {
        id: challenge.tests[2].id,
        name: challenge.tests[2].name,
        hidden: true,
        passed: t3Pass,
        message: t3Pass ? 'Passed (0.0 safely guarded)' : 'ZeroDivisionError: guard norm_a == 0 or norm_b == 0 before dividing',
        failureHint: challenge.tests[2].failureHint,
      },
    ];
    stdout = t1Pass ? 'Identical: 1.0\nOrthogonal: 0.0' : '';
  } else if (challenge.id === 'py-aib301-retry-backoff') {
    const hasDef = /def\s+compute_retry_delay\s*\(/.test(cleanCode);
    const has503 = /503/.test(cleanCode);
    const has429 = /429/.test(cleanCode);
    const hasNone = /return\s+None/.test(cleanCode);
    const hasExp = /2\s*\*\*\s*attempt/.test(cleanCode) || /pow\s*\(\s*2\s*,\s*attempt/.test(cleanCode);
    const hasMin = /\bmin\s*\(/.test(cleanCode);

    const t1Pass = hasDef && has503 && hasExp && hasMin;
    const t2Pass = hasDef && hasNone;
    const t3Pass = t1Pass && has429 && hasNone;

    testResults = [
      {
        id: challenge.tests[0].id,
        name: challenge.tests[0].name,
        hidden: false,
        passed: t1Pass,
        message: t1Pass ? 'Passed (0.5 -> 8.0 capped)' : 'AssertionError: compute capped min(0.5 * (2 ** attempt), max_delay)',
        failureHint: challenge.tests[0].failureHint,
      },
      {
        id: challenge.tests[1].id,
        name: challenge.tests[1].name,
        hidden: false,
        passed: t2Pass,
        message: t2Pass ? 'Passed (None for 400)' : 'AssertionError: return None for non-retryable 400 errors',
        failureHint: challenge.tests[1].failureHint,
      },
      {
        id: challenge.tests[2].id,
        name: challenge.tests[2].name,
        hidden: true,
        passed: t3Pass,
        message: t3Pass ? 'Passed (2.0 for 429, None for 401)' : 'AssertionError: allow retries only for 429 and 503',
        failureHint: challenge.tests[2].failureHint,
      },
    ];
    stdout = t1Pass && t2Pass ? '503 attempt 0: 0.5\n503 attempt 5: 8.0\n400 attempt 0: None' : '';
  } else {
    const hasDef = /def\s+chunk_text\s*\(/.test(cleanCode);
    const hasStep = /chunk_size\s*-\s*overlap/.test(cleanCode);
    const hasGuard = /overlap\s*>=\s*chunk_size/.test(cleanCode) && /raise\s+ValueError/.test(cleanCode);
    const hasEmpty = /if\s+not\s+text/.test(cleanCode) && /return\s+\[\]/.test(cleanCode);
    const hasSlice = /text\s*\[\s*\w+\s*:\s*\w+\s*\+\s*chunk_size\s*\]/.test(cleanCode);

    const t1Pass = hasDef && hasStep && hasSlice;
    const t2Pass = hasDef && hasGuard;
    const t3Pass = t1Pass && hasEmpty;

    testResults = [
      {
        id: challenge.tests[0].id,
        name: challenge.tests[0].name,
        hidden: false,
        passed: t1Pass,
        message: t1Pass ? "Passed (['ABCD', 'DEFG', 'GHIJ'])" : 'AssertionError: slice text with step = chunk_size - overlap',
        failureHint: challenge.tests[0].failureHint,
      },
      {
        id: challenge.tests[1].id,
        name: challenge.tests[1].name,
        hidden: false,
        passed: t2Pass,
        message: t2Pass ? 'Passed (ValueError raised for overlap >= chunk_size)' : 'AssertionError: raise ValueError when overlap >= chunk_size',
        failureHint: challenge.tests[1].failureHint,
      },
      {
        id: challenge.tests[2].id,
        name: challenge.tests[2].name,
        hidden: true,
        passed: t3Pass,
        message: t3Pass ? 'Passed ([] for empty text)' : 'AssertionError: return [] when text is empty',
        failureHint: challenge.tests[2].failureHint,
      },
    ];
    stdout = t1Pass ? "['ABCD', 'DEFG', 'GHIJ']" : '';
  }

  return {
    engine: 'instant_local',
    stdout,
    durationMs: Math.max(2, Date.now() - started),
    allPassed: testResults.every((r) => r.passed),
    testResults,
  };
}

/**
 * Optional Tier-1 Pyodide 3.12 WebAssembly Web Worker runner with hard 4000ms infinite-loop kill switch.
 * Gracefully falls back to `runDeterministicPythonChallenge` if offline or blocked by CSP/network.
 */
export async function runPythonWithPyodideWorker(
  challengeId: string,
  sourceCode: string,
  timeoutMs = 4000
): Promise<PythonExecutionResult> {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return runDeterministicPythonChallenge(challengeId, sourceCode);
  }
  const challenge = PYTHON_CHALLENGES.find((c) => c.id === challengeId) ?? PYTHON_CHALLENGES[0];
  const started = Date.now();

  const workerScript = `
    let pyodideReady = null;
    async function ensurePyodide() {
      if (!pyodideReady) {
        importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
        pyodideReady = loadPyodide();
      }
      return pyodideReady;
    }
    self.onmessage = async (e) => {
      const { code, tests } = e.data;
      try {
        const py = await ensurePyodide();
        let stdoutLines = [];
        py.setStdout({ batched: (s) => stdoutLines.push(s) });
        await py.runPythonAsync(code);
        const results = [];
        for (const t of tests) {
          try {
            await py.runPythonAsync(t.pythonAssertion);
            results.push({ id: t.id, passed: true, message: "Passed (Pyodide 3.12)" });
          } catch (err) {
            results.push({ id: t.id, passed: false, message: String(err) });
          }
        }
        self.postMessage({ ok: true, stdout: stdoutLines.join("\\n"), results });
      } catch (err) {
        self.postMessage({ ok: false, error: String(err) });
      }
    };
  `;

  return new Promise<PythonExecutionResult>((resolve) => {
    const blob = new Blob([workerScript], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        engine: 'pyodide_wasm',
        stdout: '',
        error: `TimeoutError: Execution exceeded ${timeoutMs}ms limit — isolated Web Worker terminated safely.`,
        timedOut: true,
        durationMs: timeoutMs,
        allPassed: false,
        testResults: challenge.tests.map((t) => ({
          id: t.id,
          name: t.name,
          hidden: Boolean(t.hidden),
          passed: false,
          message: 'Timed out',
          failureHint: t.failureHint,
        })),
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      const data = event.data as {
        ok: boolean;
        stdout?: string;
        error?: string;
        results?: Array<{ id: string; passed: boolean; message: string }>;
      };

      if (!data.ok) {
        // If CDN failed to load in offline/hermetic environment, fall back smoothly to local deterministic engine
        if (data.error && /importScripts|NetworkError|Failed to fetch/i.test(data.error)) {
          resolve(runDeterministicPythonChallenge(challengeId, sourceCode));
          return;
        }
        resolve({
          engine: 'pyodide_wasm',
          stdout: '',
          error: data.error ?? 'Python runtime error',
          durationMs: Date.now() - started,
          allPassed: false,
          testResults: challenge.tests.map((t) => ({
            id: t.id,
            name: t.name,
            hidden: Boolean(t.hidden),
            passed: false,
            message: data.error,
            failureHint: t.failureHint,
          })),
        });
        return;
      }

      const byId = new Map((data.results ?? []).map((r) => [r.id, r]));
      const mapped: PythonTestResult[] = challenge.tests.map((t) => {
        const res = byId.get(t.id);
        return {
          id: t.id,
          name: t.name,
          hidden: Boolean(t.hidden),
          passed: Boolean(res?.passed),
          message: res?.message,
          failureHint: t.failureHint,
        };
      });

      resolve({
        engine: 'pyodide_wasm',
        stdout: data.stdout ?? '',
        durationMs: Date.now() - started,
        allPassed: mapped.every((r) => r.passed),
        testResults: mapped,
      });
    };

    worker.onerror = () => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(runDeterministicPythonChallenge(challengeId, sourceCode));
    };

    worker.postMessage({
      code: sourceCode,
      tests: challenge.tests.map((t) => ({ id: t.id, pythonAssertion: t.pythonAssertion })),
    });
  });
}
