# M1.1 — نظام التخصيص حسب نظام التشغيل عند أول دخول (Linux vs. Windows / WSL2)

> **الفكرة الجوهرية:** عند دخول المتعلم إلى المنصة لأول مرة، يختار بيئة عمله المفضلة (**Linux** أو **Windows**) في تجربة استقبال سريعة وذكية، فتتكيف المنصة بالكامل (الدروس، الأوامر، أمثلة الكود، التوقعات، محاكي الطرفية، الأسئلة، والمشاريع) لتطابق نظام تشغيله — مع إمكانية التبديل أو المقارنة بين النظامين في أي لحظة دون خسارة أي تقدم.

---

## 1. لماذا هذه الميزة نقلة نوعية حقيقية؟

أكثر من 65% من المبتدئين في العالم العربي يبدأون رحلتهم على أجهزة **Windows**، بينما 95% من خوادم إنتاج الذكاء الاصطناعي (Docker، FastAPI، GPU Clusters، vLLM) تعمل على **Linux**.  
المنصات التقليدية تقع في أحد خطأين قاتلين:
1. **إجبار المبتدئ على Linux فوراً:** فيصطدم بشاشات تثبيت معقدة ويترك التعلم في اليوم الأول.
2. **تدريس Windows فقط وإخفاء واقع Linux:** فيتخرج المتعلم عاجزاً عن نشر خدمة AI حقيقية على خادم سحابي أو حاوية Docker.

**الحل الهندسي في M1:** مساران تكيفيان ذكيان يقودان إلى **نفس الكفاءة الإنتاجية**:
- **مسار Linux Native (Ubuntu / Debian / Cloud VM):** يبدأ مباشرةً بـ `bash`، مسارات POSIX (`/home/engineer/...`)، `chmod`/`chown`، `systemd`، و`venv`/`uv` على Linux.
- **مسار Windows for AI Engineering:** يبدأ ببيئة المتعلم المألوفة فوراً (**PowerShell 7 + Windows Terminal**، مسارات `C:\Users\engineer\ai-backend`، `.venv\Scripts\Activate.ps1`، `$env:API_KEY`، `icacls`، `Select-String`) ثم يبني **جسراً عملياً سلساً نحو WSL2 (Ubuntu inside Windows)** و Docker Desktop عند الانتقال لمفاهيم الحاويات والإنتاج — فيتعلم الطالب على جهازه الحقيقي من الدقيقة الأولى دون عائق، ويكتسب مهارات الإنتاج على Linux بسلاسة!

---

## 2. تجربة الدخول الأول (First-Visit OS Onboarding UX)

### 2.1 متى تظهر وكيف تُصمَّم؟
- **شرط الظهور:** تظهر تلقائياً **فقط** عندما يكون `learner.osProfile.onboardingCompleted === false` (أي أول زيارة حقيقية للمستخدم أو بعد إجراء Full Delete للبيانات).
- **لا نافذة إعلانية مزعجة (Anti-Popup):** تكون **شاشة استقبال نظيفة (Dedicated Welcome Canvas)** بنفس لغة التصميم الهادئة (60-30-10)، تدعم تبديل اللغة (عربي/إنجليزي) والمظهر (داكن/فاتح) في الزاوية العليا، وتنتهي في **خطوتين خلال أقل من 10 ثوانٍ**:

#### الخطوة 1: اختر بيئة عملك الأساسية (Primary Environment)
بطاقتان كبيرتان متوازنتان بمساحة تنفس واضحة (مع دعم كامل للوحة المفاتيح `Tab` / `Arrow` / `Enter`):

| الخيار | العنوان (AR / EN) | لمن هذا المسار؟ | ماذا سيظهر لك في المنصة؟ |
| :--- | :--- | :--- | :--- |
| **`linux`** | **Linux (Ubuntu / Debian / خوادم سحابية)**<br>*Linux Native (Bash & POSIX)* | تستخدم Ubuntu/Debian، أو macOS/WSL2 جاهز، أو تريد العمل مباشرة ببيئة الخوادم. | أوامر `bash` (`pwd`, `ls -la`, `chmod 600`, `grep`, `export`)، محاكي Linux Bash، ومسارات `/home/engineer/...`. |
| **`windows`** | **Windows (PowerShell + جسر WSL2)**<br>*Windows Workstation (PowerShell & WSL2 Bridge)* | جهازك الحالي Windows 10/11 وتريد التطبيق العملي مباشرة على جهازك دون عوائق تثبيت. | أوامر `PowerShell 7` (`Get-Location`, `Get-ChildItem -Force`, `$env:`, `Select-String`, `.venv\Scripts\Activate.ps1`)، محاكي PowerShell تفاعلي، وإرشادات الانتقال السلس لـ WSL2 عند تشغيل Docker/AI Stack. |

#### الخطوة 2 (خيار سريع وذكي — يظهر بوضوح تحت الاختيار دون تعقيد):
- إذا اختار **Windows**، يظهر خيار فرعي اختياري (له قيمة افتراضية ذكية `powershell_with_wsl_bridge`):
  - **البدء بـ PowerShell 7 ثم الجسر إلى WSL2** *(موصى به للمبتدئين على Windows)*
  - **أستخدم WSL2 (Ubuntu) بالفعل على Windows** *(يحوّل الأوامر لـ Linux Bash مع إبقاء ملاحظات مسارات Windows `/mnt/c/...` وتكامل Docker Desktop)*
- **زر المتابعة:** `"ابدأ بمسار Windows"` أو `"ابدأ بمسار Linux"` + رابط خفيف `"تخطي الآن (افتراضي: Linux)"` لضمان عدم حجز المستخدم أبداً.

### 2.2 التبديل والمقارنة المستمرة بعد الدخول (Zero Lock-In)
1. **مبدّل البيئة الدائم (OS Track Switcher):** شارة تحكم وظيفية نظيفة داخل **شريط أدوات الدرس والمختبر** وفي صفحة **الإعدادات (`/profile`)** تتيح التبديل بين `Linux` و `Windows` بنقرة واحدة — مع تحديث فوري لمحتوى الدرس والمحاكي.
2. **زر المقارنة الجانبية (`Compare Linux ↔ Windows`):** داخل كل كتلة كود أو تمرين طرفية، زر اختياري يفتح لوحة مقارنة مضغوطة تُظهر الأمر المقابل في النظام الآخر (مثلاً: `export OPENAI_API_KEY=...` مقابل `$env:OPENAI_API_KEY = "..."`). هذا يرفع القيمة التعليمية للطلاب الذين يعملون على Windows محلياً وينشرون على Linux سحابياً!

---

## 3. تحديث بنية البيانات والمحرك (`LearnerState v4` & `Content Schema v3`)

### 3.1 حالة المتعلم الجديدة (`src/types/academy.ts` و `src/state/learnerStore.ts`)
نرقّي `schemaVersion` في `localStorage` من `3` إلى `4` مع هجرة تلقائية آمنة (Backward-Compatible Migration من v1/v2/v3 → v4):

```ts
export type OsTrack = 'linux' | 'windows';
export type WindowsShellPreference = 'powershell_with_wsl_bridge' | 'wsl2_ubuntu';

export interface LearnerOsProfile {
  track: OsTrack;
  windowsMode: WindowsShellPreference;
  onboardingCompleted: boolean;
  selectedAt: number | null;
}

// يضاف داخل LearnerState (schemaVersion: 4):
export interface LearnerStateV4 extends LearnerState {
  schemaVersion: 4;
  osProfile: LearnerOsProfile;
}
```

**قواعد الهجرة الآمنة (Migration Guarantees):**
- المستخدمون القدامى من `schemaVersion <= 3` الذين لديهم تقدم محفوظ مسبقاً يُهاجرون تلقائياً إلى `osProfile: { track: 'linux', windowsMode: 'powershell_with_wsl_bridge', onboardingCompleted: true, selectedAt: null }` حتى لا نُقاطعهم بشاشة Onboarding فجأة، مع إظهار تنبيه لطيف في اللوحة يخبرهم بإمكانية تفعيل مسار Windows من الإعدادات.
- المستخدم الجديد كلياً يبدأ بـ `onboardingCompleted: false` فتظهر له شاشة اختيار النظام.
- `deleteAllLocalData()` يمسح أيضاً مفتاح `ai_eng_os_track` (إن وُجد في التفضيلات السريعة) ويعيد المستخدم لشاشة الترحيب بنظافة كاملة.

### 3.2 مخطط المحتوى التكيفي (`Content Schema v3` — `osVariants`)
بدلاً من تكرار ملفات الدروس بالكامل (`aib100LessonsLinux.ts` و `aib100LessonsWindows.ts` مما يسبب تشتتاً وتضارب صيانة)، نستخدم **نموذج المرجع الواحد مع التخصيص الجزئي (Canonical Lesson + OS Overrides)** في `Schema v3`:

```ts
export interface LessonBlockOsOverride {
  title?: LocalizedText;
  body?: LocalizedText;
  items?: LocalizedText[];
  language?: 'bash' | 'powershell' | 'python' | 'yaml' | 'dockerfile' | 'json';
  code?: string;
  predictionConfig?: LessonBlock['predictionConfig'];
  codeTraceConfig?: LessonBlock['codeTraceConfig'];
  terminalConfig?: LessonBlock['terminalConfig']; // يشير إلى exerciseId خاص بالنظام أو قواعد بديلة
  misconceptions?: LessonBlock['misconceptions'];
  flashcards?: LessonBlock['flashcards'];
  instructorNoteConfig?: LessonBlock['instructorNoteConfig'];
  crossOsTip?: LocalizedText; // ملاحظة قصيرة تربط هذا المفهوم بالنظام الآخر
}

// داخل LessonBlock:
export interface LessonBlockV3 extends LessonBlock {
  osVariants?: Partial<Record<OsTrack, LessonBlockOsOverride>>;
  applicableOs?: OsTrack[]; // اختياري: لإظهار كتلة خاصة بنظام واحد فقط (مثل كتلة إعداد WSL2 لمسار Windows)
}
```

**دالة الحل النقية في المحرك (`src/engine/osContentResolver.ts`):**
```ts
export function resolveLessonForOs(
  lesson: Lesson,
  osTrack: OsTrack,
  windowsMode: WindowsShellPreference = 'powershell_with_wsl_bridge'
): ResolvedLesson;
```
- **نقية 100% وقابلة لاختبار الوحدة (`node:test`) بدون React/DOM.**
- إذا كان المستخدم على `windows` مع `wsl2_ubuntu`، تَستخدم المتغيرات الخاصة بـ Linux للأوامر داخل الطرفية وتحتفظ ببطاقات ملاحظات جسر Windows/WSL2.
- إذا كانت الكتلة لا تحتوي على `osVariants` (مثل المفاهيم النظرية العامة كالتعلم العميق أو الـ RAG)، تُعرض مباشرةً دون أي تكرار في البيانات!
- نفس المبدأ يُطبق على `QuizQuestion` (عبر `osVariants?: Partial<Record<OsTrack, QuestionOsOverride>>`) وعلى `ProjectMilestone` (عبر `deliverablesOsVariants`).

### 3.3 توحيد الإتقان (Unified Skill Mastery Across OS Switches)
- **معرّفات الكتل (`block.id`) ومعرّفات الأسئلة (`question.id`) ومعرّفات المهارات (`skillTags`) تبقى ثابتة وموحدة بين Linux و Windows.**
- مثال: إذا أكمل الطالب الخطوة `l1-terminal` على Windows PowerShell ثم بدّل لاحقاً إلى Linux للمراجعة أو المقارنة، لا يضيع تقدمه ولا ينخفض مستواه من `mastered`؛ بل يرى علامة `"تم الإنجاز على Windows — يمكنك إعادة التدريب على Linux كـ تحدٍ إضافي"`.

---

## 4. مصفوفة تكييف مقرر `AIB-100` بالكامل (Linux مقابل Windows)

هكذا تتغير تجربة المتعلم جذرياً عبر دروس `AIB-100` الستة بناءً على اختياره الأول:

| الدرس | مسار **Linux Native (`bash`)** | مسار **Windows (`PowerShell 7` + جسر `WSL2`)** | الكفاءة الهندسية المشتركة |
| :--- | :--- | :--- | :--- |
| **L1: الطرفية والمسارات** | `pwd`, `ls -la`, `cd ..`, `mkdir -p services/agent-worker`, `touch README.md`، المسار الجذري `/` | `Get-Location` (`pwd`), `Get-ChildItem -Force` (`ls -Force`), `Set-Location ..`, `New-Item -ItemType Directory -Force services\agent-worker`, `New-Item services\agent-worker\README.md`، المسار `C:\Users\engineer\...` ومشكلة الـ Backslash `\` مقابل `/` في Python `pathlib` | فهم مجلد العمل الحالي، المسار المطلق مقابل النسبي، وتجنب كسر مسارات النماذج |
| **L2: الملفات و `.env` والأسرار** | `cat .env.example`, `export OPENAI_API_KEY=...`, `env`, `echo $VAR`, `.gitignore` | `Get-Content .env.example`, `$env:OPENAI_API_KEY = "..."`, `Get-ChildItem Env:`, `Write-Output $env:VAR`, ملف `.env` و `.gitignore` مع تحذير ترميز UTF-8 / BOM في Windows | فصل الإعدادات عن الكود ومنع تسريب المفاتيح إلى Git |
| **L3: الأذونات والأنابيب والسجلات** | `chmod 600 .env`, `chmod +x start.sh`, `cat logs/api.log \| grep ERROR`, `tail -n 20`, `stdout`/`stderr` (`2>&1`) | مفهوم ACL و `icacls .env /inheritance:r /grant:r "$($env:USERNAME):(R,W)"`, سياسة تنفيذ السكربتات `ExecutionPolicy`، أنابيب الكائنات `Get-Content logs\api.log \| Select-String "ERROR"`, `Get-Content -Tail 20` | حماية ملفات الأسرار وتشخيص أخطاء الخدمات من السجلات |
| **L4: بيئات Python المعزولة** | `python3 -m venv .venv`, `source .venv/bin/activate`, `which python`, `uv sync --frozen`, تحذير PEP 668 على Ubuntu | `py -m venv .venv`, `.\.venv\Scripts\Activate.ps1`, `Get-Command python` (`where.exe python`), تثبيت `uv` عبر PowerShell (`irm https://astral.sh/uv/install.ps1 \| iex`) و `uv sync --frozen`, حل خطأ `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` | عزل التبعيات وقفل الإصدارات القابل للتكرار |
| **L5: عتاد CPU/GPU و CUDA و PyTorch** | `nvidia-smi`, `nvcc --version`, Linux NVIDIA driver + CUDA toolkit, `torch.cuda.is_available()` | `nvidia-smi` في PowerShell، تثبيت تعريف NVIDIA على Windows وتوريثه تلقائياً لـ WSL2 (دون تثبيت driver داخل WSL2!)، واختيار wheel مناسب من PyTorch لـ Windows/CUDA | فهم سلسلة Driver → CUDA → PyTorch وتفادي الأعطال على أجهزة CPU فقط |
| **L6: حزمة الذكاء الاصطناعي المحلية والتشخيص** | `ps aux`, `ss -tulpn`, Docker Engine الأصلي (`docker ps`, `docker logs`), Ollama + Postgres/`pgvector` + Redis | `Get-Process`, `Get-NetTCPConnection -LocalPort 8000`, Docker Desktop مع محرك **WSL2 Backend** (شرح لماذا WSL2 هو الجسر الذهبي لتشغيل حاويات Linux على Windows)، تشخيص تعارض المنافذ والخدمات | تشغيل وتصحيح حزمة AI Backend محلياً قبل النشر السحابي |

---

## 5. التعديلات المطلوبة في مدقق المحتوى (`contentValidator.ts`)

توسيع `npm run content:validate` ليفرض القواعد التالية تلقائياً في CI:
1. كل درس في `AIB-100` (وأي مقرر موسوم `osAdaptive: true`) يجب أن يغطي كلا المسارين `linux` و `windows` في كل كتلة طرفية (`terminal_sim`) وكل كتلة كود تعتمد على أوامر نظام التشغيل.
2. التحقق من أن كل `exerciseId` مُشار إليه داخل `osVariants.windows.terminalConfig` موجود فعلاً في سجل تمارين PowerShell (`TERMINAL_EXERCISES`) وأن أوامره تمر باختبارات محرك الصدفة المزدوج.
3. التحقق من أن كل نص مخصص (`osVariants`) يحافظ على الثنائية اللغوية الكاملة (`ar` و `en` غير فارغين).
4. التحقق من عدم وجود أوامر Linux غير متوافقة (مثل `chmod 600` أو `source .venv/bin/activate`) داخل كود PowerShell بدون سياق مقارنة صريح.
