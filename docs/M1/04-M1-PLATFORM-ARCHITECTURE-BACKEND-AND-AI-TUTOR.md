# M1.4 — البنية التحتية الكاملة، المزامنة السحابية، المعلم الذكي المقيد، ونموذج الأمان

> **الهدف:** بناء طبقة خادم إنتاجية صلبة (`M1.5`) ومعلم ذكي سقراطي مضبوط علمياً (`M1.6`) وتوسيع المنهج (`M1.4`) دون المساس بسرعة الواجهة المحلية أو خصوصية المتعلمين.

---

## 1. البنية المعمارية الشاملة لـ M1 (`Local-First Hybrid Architecture`)

تستمر المنصة في العمل فوراً كـ **تطبيق محلي فائق السرعة بدون تسجيل دخول إجباري (Guest Local-First)**؛ وعندما ينشئ الطالب حساباً، تتم المزامنة بسلاسة مع خادم **FastAPI + PostgreSQL**:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Frontend SPA (React 19 + TypeScript + Tailwind v4 + CodeMirror + Pyodide) │
│  ├── Local Cache: IndexedDB / localStorage v4 (osProfile, FSRS, attempts) │
│  └── Sync Queue: Idempotent Event Outbox (works offline, syncs on login)  │
└──────────────────────────────────┬─────────────────────────────────────────┘
                                   │ HTTPS + Secure HttpOnly Session / CSRF
                                   ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ Backend API (FastAPI + Pydantic v2 + SQLAlchemy 2.0 + Alembic)            │
│  ├── /api/v1/auth          (GitHub / Google OAuth + Passkeys + Logout)    │
│  ├── /api/v1/profile       (OS Track, Lang, Theme, Motion, Full Delete)   │
│  ├── /api/v1/progress      (Idempotent sync of blocks, exercises, FSRS)   │
│  ├── /api/v1/projects      (Submissions + Automated GitHub Repo Verifier) │
│  ├── /api/v1/content       (Versioned Schema v3 Lessons & Integrity Hash) │
│  └── /api/v1/tutor         (Bounded Socratic AI Tutor — SSE Streaming)    │
└───────────┬────────────────────────────────────────────┬───────────────────┘
            ▼                                            ▼
┌──────────────────────────────┐        ┌────────────────────────────────────┐
│ PostgreSQL 16 + pgvector     │        │ Isolated Execution & AI Services   │
│  • users & sessions          │        │  • Grounded RAG Index (Approved    │
│  • learner_os_profiles       │        │    Lessons + Primary Official Docs)│
│  • skill_mastery_fsrs        │        │  • Tier-2 MicroVM/gVisor Runner    │
│  • attempt_history           │        │    (FastAPI/Postgres labs — M1.6)  │
│  • project_submissions       │        │  • Redis (Rate Limits + Caching)   │
│  • content_versions          │        └────────────────────────────────────┘
└──────────────────────────────┘
```

---

## 2. نموذج البيانات والترحيل السلس من `localStorage` إلى السحابة (`M1.5`)

### 2.1 الجداول الأساسية في PostgreSQL
1. `users (id, email_hash, display_name, role, created_at, deleted_at)`
2. `learner_preferences (user_id, os_track, windows_mode, lang, theme, reduced_motion, updated_at)`
3. `lesson_block_progress (user_id, lesson_slug, block_id, completed_on_os, completed_at)`
4. `checkpoint_attempts (id, user_id, question_id, os_track, correctness, assessment_mode, hint_count, fsrs_stability, fsrs_difficulty, next_review_at, created_at)`
5. `project_submissions (id, user_id, project_slug, repo_url, reflection_note, verified_milestones_json, automated_check_report_json, status, submitted_at)`
6. `content_releases (version_tag, schema_version, sha256_manifest, published_at)`

### 2.2 استراتيجية دمج التقدم المحلي عند أول تسجيل دخول (`Merge Strategy`)
- عندما يتعلم المستخدم كـ "ضيف" في المتصفح ثم يسجل الدخول:
  - يُرسل المتصفح لقطة `localStorage v4` إلى `POST /api/v1/progress/import-local`.
  - الدمج يكون **اتحادياً غير مدمّر (Union / Last-Write-Wins by Timestamp)** للكتل المكتملة وتمارين الطرفية، ويدمج `attemptHistory` مع إزالة التكرار عبر `attempt.id`.
  - لا يُمسح تقدم المتعلم المحلي أبداً دون تأكيد نجاح المزامنة (`200 OK`).
- **الحق في النسيان والحذف الكامل (GDPR / Privacy):**
  - نقطة `DELETE /api/v1/account` تحذف جميع السجلات وتصدر إيصالاً فورياً، وتمسح مفاتيح المتصفح الأربعة (+ `ai_eng_os_track`) في نفس التدفق.

### 2.3 فاحص مشاريع GitHub الآلي (`Automated Repo Rubric Verifier`)
نقلة نوعية لـ `ProjectsPage`:
- عند إدخال الطالب رابط مستودع GitHub عام لمشروعه (`https://github.com/user/aib100-service`)، يستطيع الخادم (بقراءة API عامة محدودة المعدل، بدون تنفيذ كود الطالب!) فحص معايير موضوعية آلياً:
  - وجود `.gitignore` يتضمن `.env` وعدم وجود ملف `.env` مسرّب في شجرة المستودع!
  - وجود `.env.example` و `README.md` وبنية `src/` و `configs/`.
  - وجود `pyproject.toml` أو `requirements.txt`.
- يُعيد تقريراً شفافاً يعرض كل معيار تم التحقق منه فعلياً بجانب رابط الملف في GitHub.

---

## 3. المعلم الذكي السقراطي المقيد بالمصادر (`Grounded Socratic AI Tutor` — `M1.6`)

> **القاعدة الذهبية:** المعلم الذكي في AI Engineering Academy **ليس روبوت دردشة عاماً يكتب الحل جاهزاً للطالب**؛ بل هو **مدرس جامعي ومهندس خبير** يوجّه المتعلم لاكتشاف الحل بنفسه ويلتزم بالمصادر المعتمدة فقط.

### 3.1 أوضاع التفاعل الستة المضبوطة (Bounded Tutor Modes)
1. **Explain Concept (اشرح المفهوم):** شرح مبسط مع تشبيه هندسي ومثال يناسب نظام المتعلم (`Linux` أو `Windows` تلقائياً!).
2. **Socratic Hint (تلميح سقراطي):** يطرح سؤالاً توجيهياً واحداً يقود الطالب للخطوة التالية دون إعطاء الأمر النهائي.
3. **Debug My Error (شخّص خطئي):** يقرأ سجل الخطأ من الطرفية الافتراضية أو Pyodide ويشير إلى سبب الفشل وطريقة التحقق.
4. **Translate OS Command (ترجم بين Linux و Windows):** يشرح الفروق الدقيقة (مثلاً فرق `chmod 600` عن `icacls` وسبب أهمية `WSL2`).
5. **Quiz Me (اختبرني):** يولّد سؤالاً تطبيقياً قصيراً من نفس الدرس للتحقق من الفهم الحقيقي.
6. **Summarize & Connect (اربط بالمشروع):** يربط المفهوم الحالي بمحطة المشروع العملي المرتبطة.

### 3.2 ضوابط الأمان والموثوقية والهلوسة (Anti-Hallucination & Guardrails)
- **استرجاع مقيد فقط (`Strict Grounded RAG`):** يبحث حصراً في فهرس `pgvector` المكوّن من الدروس المعتمدة (`qualityStatus: approved/published`) ومقتطفات التوثيق الرسمي (POSIX/GNU, Microsoft PowerShell/WSL2 Docs, Python, PyTorch, FastAPI, Docker).
- **الاستشهاد الإلزامي (Mandatory Citations):** كل إجابة يجب أن تتضمن مراجع قابلة للنقر (`[الدرس ٢ • الكتلة 4]` أو رابط التوثيق الرسمي). إذا لم يوجد دليل في المصادر، يقول بوضوح: *"هذا الموضوع خارج نطاق المصادر المعتمدة لهذا الدرس حالياً."*
- **حماية ضد كشف الإجابات في الاختبارات (Spoiler Lock):** أثناء وجود المتعلم داخل `QuizCheckpoint` لم يُجِب عنه بعد، يتحول المعلم تلقائياً لوضع التلميح السقراطي فقط ويمنع كشف الخيار الصحيح.
- **حماية ضد حقن الأوامر (Prompt Injection Firewall):** عزل مدخلات الطالب عن تعليمات النظام، حدود طول الإدخال، وحدود استهلاك يومية (`Rate Limit + Token Budget`) على مستوى الخادم (`server-side proxy` فقط — لا مفاتيح API في المتصفح أبداً).
- **مجموعة تقييم ذهبية (`Golden Eval Harness`):** قبل إطلاق المعلم لأي طالب، يجب أن يجتاز 50 حالة اختبار قياسية تغطي:
  - الدقة العلمية (≥ 95%)
  - الالتزام بالمصادر وعدم الهلوسة (≥ 95%)
  - عدم تسريب حلول الاختبارات (100%)
  - جودة العربية التقنية السليمة وعزل المصطلحات البرمجية (≥ 90%)
  - الدقة في التمييز بين أوامر `Linux` و `Windows PowerShell`.

---

## 4. نموذج أمان تشغيل الكود ذو الطبقتين (Two-Tier Code Execution Security)

| الطبقة | التقنية | المقررات المغطاة | مستوى العزل والتكلفة |
| :--- | :--- | :--- | :--- |
| **Tier 1 (M1.3)** | **Virtual Dual Shell + Pyodide (WebAssembly in Web Worker)** | `AIB-100`, `AIB-101`, `AIB-102`, `AIB-110`, `AIB-111` | **عزل كامل داخل متصفح الطالب**، صفر وصول للشبكة، مهلة 4 ثوانٍ، صفر تكلفة خادم. |
| **Tier 2 (M1.6)** | **Ephemeral MicroVM / gVisor Rootless Runner** (خدمة مستقلة كلياً عن API الرئيسي) | `AIB-120` (SQL), `AIB-301` (FastAPI), `AIB-302` (RAG), `AIB-401` (Docker/CI) | **غير جذري (non-root)**، بدون إنترنت (`--network=none`)، حدود CPU/RAM/PIDs صارمة (`256MB RAM`, `10s timeout`)، حذف فوري بعد كل تشغيل، لا متغيرات سرية، وتدقيق أمني مستقل قبل أي فتح عام. |

---

## 5. خارطة توسيع المنهج بعمق ثابت (`M1.4`)

لا نتوسع كمياً على حساب الجودة؛ كل مقرر جديد يمر بنفس بوابة `AIB-100` (دروس Schema v3، تكييف Linux/Windows حيث يلزم، مختبرات Pyodide/Simulators، 15+ سؤالاً بمفاهيم خاطئة وتلميحات من 3 مستويات، ومشروع بأدلة تحقق):

1. **`AIB-100` (تحديث M1.1):** تكييف كامل للـ 6 دروس + 4 تمارين + 17 سؤالاً + المشروع لمساري **Linux و Windows (PowerShell + WSL2)**.
2. **`AIB-101` — Python Fundamentals for AI Backend:** 6 دروس + مختبرات **Pyodide** حية + `pathlib` العابر للأنظمة (`Linux / Windows`) + مشروع CLI لمعالجة بيانات JSON/CSV.
3. **`AIB-102` — Professional Python Engineering:** Type Hints، Pydantic v2، `pytest`، Ruff، Structured Logging، وبنية `pyproject.toml` + `uv`.
4. **`AIB-110` — Linear Algebra & Calculus for AI:** محاكيات تفاعلية للمتجهات، الضرب النقطي، تشابه جيب التمام (`Cosine Similarity`)، وأشكال المصفوفات `(B, T, D)` + تمارين NumPy في Pyodide.
5. **`AIB-301` — FastAPI Backend Engineering:** محاكي `Event Loop`، عقود Pydantic، SSE Streaming، Timeouts/Retries، واختبارات Healthchecks.
6. **`AIB-302` — LLM Applications & RAG (تحويل من Draft إلى Approved):** 6 دروس كاملة + محاكي `vector-rag-space-2d` + تقييم Groundedness و Citation Recall.
