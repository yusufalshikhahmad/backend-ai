# M1.3 — الجيل الجديد من محرك التعلم والمحاكيات التفاعلية والتقييم الذكي

> **الهدف:** تحويل المختبرات والمحاكيات من «أدوات عرض محدودة» إلى **مختبر هندسة ذكاء اصطناعي حي داخل المتصفح** يدعم نظامي **Linux و Windows**، ويشغّل كود **Python حقيقي بأمان 100%**، ويحاكي مشاكل الإنتاج الحقيقية، ويضبط تثبيت المعرفة بخوارزمية **FSRS**.

---

## 1. محرك الصدفة الافتراضية المزدوج (`VirtualShellEngine`: Bash + PowerShell 7)

بدلاً من قصر `src/engine/terminalFs.ts` على أوامر Bash فقط، نرقّيه إلى **محرك طرفية متعدد اللغات (`src/engine/shell/`)** يعمل فوق نفس نظام الملفات الافتراضي (`VNode`) ونفس متغيرات البيئة (`env`)، مما يسمح بكتابة وتقييم تمارين Linux و Windows بحتمية كاملة:

```text
src/engine/shell/
├── vfsCore.ts          // نظام ملفات افتراضي موحد (يدعم مسارات / و C:\ والـ ACL/POSIX modes)
├── bashParser.ts       // محلل أوامر Linux/POSIX (pwd, ls -la, cd, mkdir -p, chmod, export, grep, ps...)
├── powershellParser.ts // محلل PowerShell 7 (Get-Location, Get-ChildItem -Force, Set-Location,
│                       //   New-Item, Get-Content, Select-String, $env:VAR=..., icacls, Get-Process)
├── commandTranslator.ts// جدول ترجمة ذكي حي: يشرح للمستخدم ماذا يقابل كل أمر بين Linux و Windows
└── shellEvaluator.ts   // تقييم موحد لأهداف التمرين بغض النظر عن الصدفة المختارة
```

### ميزات ذكية في محاكي الطرفية الجديد (`SimulatedTerminal v2`):
1. **إكمال تلقائي بـ `Tab` (Tab Autocomplete):** للملفات والمجلدات والأوامر المسموحة (كما في الطرفيات الحقيقية).
2. **موجه طرفية أصيل حسب النظام:**
   - على Linux: `engineer@aib-sandbox:~/ai-backend$`
   - على Windows: `PS C:\Users\engineer\ai-backend>`
3. **تنبيهات أخطاء تعليمية ذكية (Pedagogical Error Hints):**
   - إذا كتب طالب في وضع Windows أمر `ls -la` → يوضح المحاكي بلطف: *"هذا خيار Linux؛ في PowerShell استخدم `Get-ChildItem -Force` (أو الاختصار `ls -Force`) لإظهار الملفات المخفية مثل `.env`."*
   - إذا كتب طالب في وضع Linux أمر `dir` أو مسار `services\rag-api` → يشرح الفرق بين `\` و `/` في POSIX.
4. **وضع المقارنة السريعة (`Show Equivalent`):** بنقرة واحدة يظهر الأمر المماثل في النظام المقابل دون إفساد جلسة التمرين.

---

## 2. تشغيل كود Python حقيقي داخل المتصفح بأمان تام (`Pyodide / WebAssembly Lab`)

لماذا ننتظر بناء خوادم عزل معقدة لتعليم **AIB-101 (Python Fundamentals)** و **AIB-102 (Professional Python)** و **AIB-110 (Linear Algebra)** و **AIB-111 (Statistics)**؟

نعتمد **طبقة التنفيذ الأولى الآمنة (Tier 1: Client-Side WASM Sandbox via Pyodide in Web Worker)**:
- **الأمان 100%:** الكود يُنفذ بالكامل داخل **Web Worker** معزول في متصفح الطالب (لا خادم، لا شبكة خارجية، لا وصول لملفات جهاز الطالب، صفر تكلفة سحابية!).
- **مكافحة الحلقات اللانهائية (Infinite Loop Protection):** إذا تجاوز التنفيذ `4000ms` يتم إنهاء الـ Worker (`worker.terminate()`) وإعادة تهيئته تلقائياً مع رسالة تعليمية واضحة.
- **المكتبات المتاحة محلياً:** `python 3.12`, `numpy`, `pydantic` (أو اختبارات pure-Python + `pytest`-style runner خفيف).
- **نوع الكتلة الجديد في Schema v3:** `type: 'python_lab'`
  ```ts
  export interface PythonLabConfig {
    starterCode: string;
    solutionHintSteps: LocalizedText[]; // 3 مستويات تلميح متدرجة
    visibleTests: Array<{ name: LocalizedText; assertionCode: string }>;
    hiddenTests: Array<{ id: string; assertionCode: string; failureHint: LocalizedText }>;
    packages?: ('numpy' | 'micropip')[];
    osPathNote?: Partial<Record<OsTrack, LocalizedText>>; // ملاحظات pathlib بين Linux و Windows
  }
  ```
- **محرر كود خفيف وسريع:** `CodeMirror 6` (بدلاً من Monaco الضخم للحفاظ على حجم الحزمة سريعاً وسلساً على الجوال) مع تمييز صيغة، أرقام أسطر، واختصار `Ctrl+Enter` للتشغيل.

---

## 3. الجيل الجديد من المحاكيات الهندسية التفاعلية (Manipulable AI Systems)

تطبيقاً لمبدأ *Two-Zone Sandbox Layout* (مسرح تفاعلي 65% + لوحة تحكم وشرح 35%، مع تحديث لحظي للمعادلات والرسوم):

| معرّف المحاكي (`vizId`) | المقرر | ماذا يتحكم به المتعلم بيديه؟ | الناتج البصري والهندسي المباشر |
| :--- | :--- | :--- | :--- |
| **`vram-kv-cache-lab`** | `AIB-100` / `AIB-203` / `AIB-304` | عدد معاملات النموذج (`7B`/`70B`)، التكميم (`FP16`/`INT8`/`INT4`)، طول السياق (`Context Length`)، وحجم الدفعة (`Batch Size`). | رسم شريطي مباشر لاستهلاك **VRAM** (أوزان النموذج + **KV-Cache** + Activations) مقارنة ببطاقة GPU مختارة (`L4 24GB` / `A100 80GB`) مع تحذير لحظي قبل حدوث `CUDA Out of Memory`. |
| **`vector-rag-space-2d`** | `AIB-110` / `AIB-302` | كتابة استعلام، تعديل `Chunk Size` و `Overlap`، وزن البحث الهجين (`BM25` مقابل `Cosine Similarity`)، وتفعيل `Reranker`. | مستوى إحداثي 2D تفاعلي يُظهر حركة متجه الاستعلام وزاوية الـ Cosine مع المقاطع المسترجعة + مقارنة حية للنتائج المفقودة عند سوء التقطيع. |
| **`token-attention-lens`** | `AIB-203` | إدخال نص عربي/إنجليزي ومراقبة التقطيع (`BPE Tokens`)، تعديل `Temperature` و `Top-P`. | مصفوفة انتباه تفاعلية (Attention Heatmap) وتوزيع احتمالات التوكن القادم لحظياً — يشرح لماذا يستهلك النص العربي توكنات أكثر في بعض النماذج! |
| **`fastapi-async-pipeline`** | `AIB-301` | إرسال طلبات متزامنة، تبديل دالة `def` (Blocking) مقابل `async def`، محاكاة بطء API خارجي وتفعيل `Timeout` و `Retry`. | خط زمني (Event Loop Timeline) يُظهر اختناق الخيوط عند استخدام `time.sleep` داخل `async def` مقابل سلاسة `await asyncio.sleep`. |
| **`docker-net-volumes`** | `AIB-100` / `AIB-401` | تشغيل/إيقاف/حذف حاوية مع أو بدون Named Volume، تعديل ربط المنافذ (`-p 8080:8000`) وملف `--env-file`. | مخطط طبولوجي حي يوضح مصير بيانات PostgreSQL عند `docker rm` بدون Volume وكيف تصل الطلبات عبر شبكة Bridge (مع ملاحظة فرق Linux Engine و Windows Docker Desktop WSL2). |

---

## 4. نمط "أعطال الإنتاج الحية" (`Production Incident Triage Mode`)

لرفع المتعلم من "حافظ أوامر" إلى **مهندس أنظمة حقيقي**، نضيف نمط تحديات تشخيصية في نهاية كل مقرر:
- **السيناريو:** *"الساعة 02:14 فجراً — خدمة RAG API عادت بحالة `503 Service Unavailable` بعد آخر نشر!"*
- **أدوات المتعلم داخل الشاشة المقسّمة:**
  1. سجلات حيّة (`logs/api.log` + `docker logs`).
  2. ملفات إعدادات (`.env`, `pyproject.toml`, `Dockerfile`).
  3. طرفية تفاعلية (`Bash` أو `PowerShell` حسب نظام المتعلم).
- **التقييم:** يُقاس الحل ليس فقط بتشغيل الأمر الصحيح، بل بـ:
  - تحديد **السبب الجذري (Root Cause)** من قائمة فرضيات.
  - تطبيق **الإصلاح الآمن** دون تسريب أسرار أو كسر ملفات أخرى.
  - كتابة **ملخص ما بعد الحادث (Postmortem 3 أسطر)** يُحفظ في محفظة المتعلم.

---

## 5. ترقية الذكاء البيداغوجي: خوارزمية FSRS + خريطة المهارات + الاختبار التشخيصي

### 5.1 استبدال الجدول التقديري بخوارزمية FSRS-4.5 (`src/engine/fsrsEngine.ts`)
- حالياً يستخدم `reviewEngine.ts` فواصل ثابتة (`1d / 3d / 7d`).
- في `M1.3` ننفّذ خوارزمية **FSRS (Free Spaced Repetition Scheduler)** مفتوحة المصدر كنواة TypeScript نقية (`0` تبعيات خارجية) تحسب لكل مهارة/سؤال:
  - **الاستقرار (`Stability S`)**: عدد الأيام حتى تنخفض احتمالية التذكر إلى 90%.
  - **الصعوبة (`Difficulty D`)**: تتكيف ديناميكياً حسب تاريخ الأخطاء واستخدام التلميحات (`hintCount`).
  - **قابلية الاسترجاع (`Retrievability R`)**: تعطي أولوية ذكية للأسئلة التي أوشك الطالب على نسيانها اليوم.
- مع إبقاء الشفافية الكاملة في `/review` بعرض سبب استحقاق كل بطاقة.

### 5.2 رسم بياني للمهارات (`Skill Knowledge Graph`)
- ربط كل درس وتمرين وسؤال ومشروع بمعرّفات مهارات قياسية (`linux.paths`, `secrets.gitignore`, `python.venv_uv`, `gpu.cuda_stack`, `docker.volumes`).
- إظهار **خريطة حرارة المهارات** في `DashboardPage` تُبيّن بوضوح: *ما أتقنته باستقلالية (0 تلميحات)* مقابل *ما يحتاج مراجعة*.

### 5.3 الاختبار التشخيصي الاختياري (`Diagnostic Placement Check`)
- للمهندسين الذين يملكون خبرة سابقة في Linux أو Python: اختبار عملي سريع من 6 أسئلة بدون تلميحات يتيح لهم فتح `AIB-101` أو `AIB-102` مباشرة بوضع `Tested Out` بدلاً من إجبارهم على إعادة الأساسيات!
