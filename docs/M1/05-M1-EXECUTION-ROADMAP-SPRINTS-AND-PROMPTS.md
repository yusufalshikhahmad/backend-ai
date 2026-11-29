# M1.5 — خارطة التنفيذ العملية، السبرنتات، معايير القبول، وبرومبتات البدء الجاهزة

> **الهدف:** تحويل رؤية `M1` إلى **خطة تنفيذ هندسية ملموسة خطوة بخطوة** محددة بالملفات والاختبارات وبوابات القبول، بحيث يمكن البدء بتنفيذ `M1.1` ثم `M1.2` ثم `M1.3` بأعلى دقة واستمرارية دون أي ارتجال.

---

## 1. جدول السبرنتات وبوابات القبول (`M1.1` → `M1.6`)

### المرحلة `M1.1` — اختيار نظام التشغيل عند أول دخول (`Linux` vs `Windows`) + `Schema v3` + المحاكي المزدوج
**الأولوية:** قصوى (نقطة الانطلاق الأولى بعد تفعيل Pilot Stage 4)  
**الملفات المستهدفة:**
- `src/types/academy.ts`: إضافة `OsTrack`, `WindowsShellPreference`, `LearnerOsProfile`, `LessonBlockOsOverride`, `osVariants`, ترقية `LearnerState` إلى `schemaVersion: 4`.
- `src/state/learnerStore.ts`: ترقية الهجرة (`v1/v2/v3 → v4`) وتحديث `deleteAllLocalStorageData()`.
- `src/context/AcademyContext.tsx`: توفير `osProfile`, `setOsTrack`, `setWindowsMode`, `completeOsOnboarding`.
- `src/engine/osContentResolver.ts` *(جديد)* + `src/engine/osContentResolver.test.ts`: حل محتوى الدرس والسؤال والمشروع حسب `osTrack` بنقاء تام.
- `src/engine/shell/` *(ترقية `terminalFs.ts`)*: فصل `bashParser.ts` + إضافة `powershellParser.ts` + `commandTranslator.ts` + اختبارات وحدة شاملة لأوامر PowerShell 7.
- `src/components/OsOnboardingScreen.tsx` *(جديد)*: شاشة الدخول الأول النظيفة (اختيار Linux أو Windows/WSL2 مع معاينة حيّة للأوامر).
- `src/components/OsTrackSwitcher.tsx` *(جديد)*: أداة تبديل سريعة + درج `Compare Linux ↔ Windows`.
- `src/data/aib100Lessons.ts`, `src/data/aib100Questions.ts`, `src/data/terminalExercises.ts`: إضافة `osVariants.windows` لكل الدروس والتمارين والأسئلة في `AIB-100`.
- `src/engine/contentValidator.ts`: إضافة فحص تغطية `linux` و `windows` في الدروس المتكيفة (`osAdaptive`).
- `tests/e2e/os-onboarding-and-windows.spec.ts` *(جديد)*: اختبار رحلة طالب Windows كاملة (Onboarding → PowerShell Lab → تبديل لـ Linux مع بقاء التقدم → Axe WCAG 2.2 AA).

**بوابة قبول `M1.1` (Definition of Done):**
- [ ] أول دخول نظيف يعرض اختيار `Linux` / `Windows` ويحفظ الاختيار.
- [ ] كل دروس وتمارين `AIB-100` تعرض أوامر PowerShell 7 ومسارات Windows الصحيحة وملاحظات جسر WSL2 عند اختيار `Windows`.
- [ ] محاكي الطرفية ينفذ أوامر PowerShell 7 الأساسية (`Get-Location`, `Get-ChildItem -Force`, `Set-Location`, `New-Item`, `Get-Content`, `Select-String`, `$env:...`, `icacls`, `Get-Process`) ويتحقق من أهداف التمارين الأربعة.
- [ ] تبديل النظام من `Windows` إلى `Linux` والعكس يحافظ على 100% من تقدم الكتل والإتقان.
- [ ] `npm run lint` + `npm test` (≥ 60 اختبار) + `npm run content:validate` + `npm run build` + `npm run test:e2e` خضراء بالكامل.

---

### المرحلة `M1.2` — ثورة واجهة المستخدم ونظام التصميم (`Precision Engineering Studio UI`)
**الملفات المستهدفة:**
- `index.html` & `src/index.css`: تحميل `IBM Plex Sans Arabic` + `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`)، وتطبيق متغيرات `60-30-10` الجديدة بدون كبسولات زخرفية وبدون تدرجات منخفضة التباين.
- `src/components/Navbar.tsx`: إعادة البناء وفق **عقد الشريط ثلاثي المناطق** (`Brand` — `5 Clean Text Links` — `⌘K + Controls`).
- `src/components/CommandPalette.tsx` *(جديد)*: بحث فوري (`Ctrl+K / ⌘K`) + مترجم أوامر فوري (`Linux ↔ Windows`).
- `src/pages/LessonPlayerPage.tsx`: ترقية التخطيط على الديسكتوب إلى **مساحة العمل المقسمة (`Two-Zone Workbench`: 40% شرح / 60% مسرح تفاعلي)** مع شريط علوي نظيف خالٍ من تكديس الشارات.
- `src/pages/HomePage.tsx`, `src/pages/DashboardPage.tsx`, `src/pages/CurriculumMapPage.tsx`: إزالة البطاقات المتداخلة (`Cards within Cards`)، إزالة الكبسولات الوصفية (`Zero-Pill`)، وإضافة خريطة متطلبات SVG تفاعلية.

**بوابة قبول `M1.2`:**
- [ ] تدقيق بصري للقطات الشاشة (Desktop `1440×900` + Mobile `390×844`، عربي RTL + إنجليزي LTR، داكن + فاتح).
- [ ] `0` انتهاكات Axe WCAG 2.2 AA على جميع الشاشات بما فيها `CommandPalette` و `OsOnboardingScreen`.
- [ ] `<= 1px` تجاوز أفقي عبر 5 مقاسات شاشة + 200% zoom، وسقف العناصر الثابتة على الجوال ≤ 15%.

---

### المرحلة `M1.3` — مختبر Python الحي (`Pyodide WASM`) + المحاكيات العميقة + `FSRS` + أعطال الإنتاج
**الملفات المستهدفة:**
- `src/engine/pythonWorker.ts` & `src/components/lesson/PythonLabBlock.tsx`: تشغيل Python حقيقي داخل Web Worker مع مهلة 4 ثوانٍ واختبارات مرئية ومخفية.
- `src/components/lesson/InteractiveVisualizations.tsx`: إضافة `vram-kv-cache-lab`, `vector-rag-space-2d`, `token-attention-lens`, `fastapi-async-pipeline`.
- `src/engine/fsrsEngine.ts` + اختبارات الوحدة: ترقية `reviewEngine.ts` لـ FSRS-4.5 مع الحفاظ على التوافق العكسي لسجل المحاولات.
- `src/components/IncidentTriageLab.tsx`: نمط "أعطال الإنتاج الحية" مع سجلات وملفات إعدادات وطرفية مزدوجة.

---

### المرحلة `M1.4` — توسيع المنهج الأساسي (`AIB-101`, `AIB-102`, `AIB-110`, `AIB-301`, `AIB-302`)
- بناء المقررات الخمسة الجوهرية بنفس عمق `AIB-100` مع تكييف `Linux / Windows` ومختبرات Pyodide واختبار تحديد المستوى (`Diagnostic Placement`).

---

### المرحلة `M1.5` — الخادم الهجين (`FastAPI + PostgreSQL`), الحسابات, المزامنة, وفاحص مشاريع GitHub
- خدمة FastAPI + Alembic + PostgreSQL + مصادقة آمنة + ترحيل غير مدمّر لتقدم `localStorage v4` + `Repo Rubric Verifier` + اختبارات تفويض (`Authorization Tests`) ونسخ احتياطي/حذف كامل.

---

### المرحلة `M1.6` — المعلم الذكي السقراطي المقيد (`Grounded AI Tutor`) + حاويات التنفيذ المعزولة (`Tier-2`)
- فهرس RAG معتمد من الدروس والمراجع الرسمية، أوضاع التفاعل الستة، قفل كشف الإجابات (`Spoiler Lock`)، حزمة التقييم الذهبي (50 اختباراً)، وعزل حاويات Tier-2 بعد تدقيق أمني مستقل.

---

## 2. سجل المخاطر وخطط التخفيف (M1 Risk Register)

| الخطر | الأثر | خطة التخفيف الهندسية |
| :--- | :--- | :--- |
| **تضاعف جهد تأليف المحتوى بين Linux و Windows** | عالٍ | استخدام نموذج `Canonical Lesson + Partial osVariants`؛ الكتل النظرية تُكتب مرة واحدة فقط، والتخصيص يقتصر على الأوامر والمسارات والملاحظات الفارقة. |
| **بطء تحميل المتصفح بسبب Pyodide (~10MB WASM)** | متوسط | تحميل كسول (Lazy Load) عند فتح كتلة `python_lab` فقط مع Service Worker Caching، وعدم تحميله في الصفحات الرئيسية أو `AIB-100`. |
| **تعثر طلاب Windows لاحقاً عند Docker/Production** | عالٍ | دمج «جسر WSL2» صراحةً في الدروس 4–6 من `AIB-100` وزر `Compare Linux ↔ Windows` ليبني المتعلم ثنائية معرفية سلسة. |
| **فقدان تقدم الطلاب القدامى عند ترقية Schema v4** | عالٍ | اختبارات وحدة صارمة لهجرة `v1/v2/v3 → v4` + إبقاء زر تصدير JSON متاحاً دائماً قبل أي تحديث. |
| **هلوسة أو تسريب حلول من المعلم الذكي في M1.6** | عالٍ | حظر الإطلاق قبل اجتياز `Golden Eval Harness` (50 حالة اختبار، 0% تسريب حلول، ≥ 95% التزام بالاستشهاد). |

---

## 3. برومبتات جاهزة للتنفيذ المباشر (Copy-Paste Prompts)

### برومبت تنفيذ `M1.1` (اختيار Linux/Windows + Schema v3 + محاكي PowerShell):
```text
نفّذ المرحلة M1.1 من خطة التطوير الموثقة في:
- docs/M1/00-M1-MASTER-PLAN.md
- docs/M1/01-M1-OS-ONBOARDING-AND-ADAPTIVE-CONTENT.md
- docs/M1/05-M1-EXECUTION-ROADMAP-SPRINTS-AND-PROMPTS.md

النطاق المطلوب في هذه الدفعة فقط (لا تبدأ M1.2 أو Backend بعد):
1. أضف شاشة اختيار بيئة العمل عند أول دخول (Linux vs Windows مع خيار PowerShell/WSL2) وأداة التبديل الدائم + مقارنة Linux ↔ Windows.
2. رقِّ حالة المتعلم إلى schemaVersion 4 مع هجرة آمنة من v1/v2/v3، وأنشئ src/engine/osContentResolver.ts مع اختبارات وحدة.
3. طوّر محاكي الطرفية ليدعم وضع PowerShell 7 بجانب Bash مع أخطاء تعليمية ذكية واختبارات وحدة كاملة.
4. أضف osVariants.windows لمقرر AIB-100 بالكامل (6 دروس، 4 تمارين طرفية، 17 سؤالاً، والمشروع) وفعّل تحقق التغطية في contentValidator.ts.
5. أضف اختبار Playwright E2E لمسار Windows + التحقق من WCAG 2.2 AA، وتأكد أن lint و test و content:validate و build و test:e2e تمر بنسبة 100%.
```

### برومبت تنفيذ `M1.2` (ثورة الـ UI/UX ونظام التصميم Precision Engineering Studio):
```text
نفّذ المرحلة M1.2 من خطة التطوير الموثقة في:
- docs/M1/02-M1-UI-UX-DESIGN-SYSTEM-REVOLUTION.md

النطاق المطلوب:
1. تطبيق نظام التصميم 60-30-10 والطباعة الجديدة (IBM Plex Sans Arabic + Plus Jakarta Sans + JetBrains Mono tabular-nums) مع Zero-Pill Metadata و Single-Elevation Depth.
2. ترقية Navbar لعقد الثلاث مناطق وإضافة Command Palette (Ctrl+K / ⌘K) مع مترجم أوامر فوري Linux ↔ Windows.
3. تحويل LessonPlayerPage على الديسكتوب إلى Two-Zone Interactive Workbench (40% شرح / 60% محاكي وتصور حي) وإعادة تصميم Home و Dashboard و Curriculum Dependency Graph.
4. التحقق البصري بلقطات شاشة (Desktop + Mobile، AR RTL + EN LTR، Dark + Light) و 0 انتهاكات Axe WCAG 2.2 AA.
```
