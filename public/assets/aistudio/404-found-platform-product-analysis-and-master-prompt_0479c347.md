# 404 Found — التحليل الشامل للمستودع وخطة تطوير AI Engineering Academy والبرومبت الرئيسي

> **الغرض من هذا الملف:** تسليم وكيل البرمجة (AI Studio / Gemini Build أو أي Coding Agent متصل بـGitHub) تحليلًا واقعيًا لحالة المستودع، واتجاه المنتج النهائي، وخطة مراحل واضحة، ثم تعليمات تنفيذ مفصلة لبناء الأكاديمية ومساعدها الذكي **404 Found AI** وتوسيع المنهج علميًا دون تضخيم عدد الدروس بلا فائدة.
>
> **قاعدة أساسية:** لا تبدأ بإعادة بناء المشروع. افحص النسخة الحالية أولًا، أصلح ما هو مكسور، ثم طوّر الموجود تدريجيًا.

---

# الجزء الأول — نتيجة تحليل المستودع الحالي

## 1. هوية المشروع وحالته عند الفحص

- المستودع: `https://github.com/yusufalshikhahmad/backend-ai`
- الفرع الأساسي: `main`
- آخر Commit جرى فحصه: `fc9422a027ff022fc646fc12ffe8730a16cd2423`
- رسالة آخر Commit: `feat: implement cloud sync and authentication`
- الحالة المعلنة في README: `Prototype 0.7 — M1.4 Core Curriculum Expansion & M1.5 Cloud Sync, Auth & Automated GitHub Repo Verifier`.
- لم يعد المشروع في مرحلة Prototype 0.3. توجد عليه تغييرات أحدث تشمل Stage 4، تخصيص نظام التشغيل، محاكيات، توسيع المنهج، خادمًا خلفيًا، تسجيل دخول ومزامنة سحابية.

### حالة CI الحرجة

آخر GitHub Actions run عند الفحص:

`https://github.com/yusufalshikhahmad/backend-ai/actions/runs/46409400791`

النتيجة: **Failure في خطوة Install dependencies (`npm ci`)**، ولذلك تخطت GitHub Actions بقية خطوات TypeScript والاختبارات وContent Validation وBuild وPlaywright.

من سجل التشغيل تظهر رسائل `Missing ... from lock file` لعدد كبير من حزم esbuild الاختيارية لمنصات مختلفة، إضافة إلى اعتماديات أخرى. وفي شجرة المستودع يوجد كل من `package-lock.json` و`bun.lock`، بينما CI يستخدم npm و`npm ci`.

**الاستنتاج:** لا يجوز وصف آخر نسخة منشورة بأنها CI-green حاليًا. أول عمل تقني هو حسم Package Manager واحد وإصلاح Lockfile من بيئة نظيفة، ثم إثبات أن CI يعمل على Commit الجديد.

## 2. البنية التقنية الموجودة فعلًا

| الطبقة | ما هو موجود حاليًا |
|---|---|
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS v4 |
| UI | واجهة عربية RTL وإنجليزية LTR، Dark/Light، تصميم Precision Engineering Studio، Navigation وCommand Palette |
| Content | Schema-driven lessons مع `schemaVersion` حديث، مستويات محتوى `core/practice/enrichment/reference` وحالات جودة للمحتوى |
| Learning Engine | Lesson renderer، mastery، hints، quiz grading، review/FSRS، skill graph، prerequisite logic، diagnostics |
| OS Adaptation | اختيار Linux أو Windows، PowerShell 7، WSL2 bridge، محتوى متكيف ومحاكي Dual-Shell |
| Browser labs | محاكاة Linux/PowerShell، Python عبر Pyodide/WASM، محاكيات CPU/GPU وRAG وAttention وDocker وغيرها، Incident Triage |
| Backend | خادم Express 5 + Vite middleware في `server.ts` |
| Database | PostgreSQL عبر `pg` وDrizzle ORM، مع Cloud SQL environment configuration |
| Authentication | Firebase Google Sign-In في الواجهة، والتحقق من Firebase ID Token في الخادم |
| Cloud sync | Local-first state ثم مزامنة تقدم الطالب وإعداداته مع PostgreSQL |
| GitHub verifier | فحص مستودعات GitHub العامة بصورة ثابتة، دون تشغيل كود الطالب |
| QA | Unit tests، Playwright E2E، Axe accessibility scans، Content Validator |

### قرار معماري مهم

الوثائق الاستراتيجية القديمة تقترح FastAPI + SQLAlchemy + Alembic، لكن الكود الموجود حاليًا يستخدم **Express + Drizzle + PostgreSQL**. لا تنفذ Migration إلى FastAPI لمجرد أن FastAPI جزء من المنهج الدراسي. خادم الأكاديمية منتج مستقل عن المادة التي يتعلمها الطالب.

حافظ على خادم Express الموجود في هذه الخطة، وسجّل ADR واضحًا. لا تُدخل FastAPI كخدمة ثانية إلا إذا ظهر سبب تقني واضح ومقاس، وليس لمجرد توحيد التقنية مع مقرر AIB-301.

## 3. ما هو موجود في تجربة التعلم

### تجربة نظام التشغيل

- First-visit onboarding لاختيار Linux أو Windows.
- Windows PowerShell 7 مع جسر WSL2.
- Dual-shell simulator وCommand Translator.
- حفظ تقدم المهارة دون مضاعفته بسبب اختلاف نظام التشغيل.

### التفاعل والمحاكاة

- Python sandbox في المتصفح باستخدام Pyodide وWeb Worker مع timeout.
- محاكيات VRAM/KV Cache وRAG/vector space وBPE/Attention وFastAPI async pipeline.
- Production Incident Triage.
- FSRS، Skill Knowledge Graph وDiagnostic Placement.

### المحتوى الحالي

بحسب README الحالي:

- 16 مقررًا في Catalog.
- 16 درسًا تفاعليًا معتمدًا في مسار التوسعة المذكور، و126 interactive blocks وفق الجرد المنشور.
- 37 checkpoints وفق README.
- 6 مقررات ذات محتوى موسع: `AIB-100`, `AIB-101`, `AIB-102`, `AIB-110`, `AIB-301`, `AIB-302`.
- 6 project workspaces لهذه المقررات.

**تنبيه:** هذه أرقام الجرد التي يعلنها README. بسبب فشل آخر CI عند `npm ci` لم أتمكن من تأكيدها بتشغيل نظيف على Commit الأخير. يجب إعادة التحقق منها بعد إصلاح Lockfile.

## 4. فجوة المنهج: 16 مقررًا ليست 16 مقررًا مكتملًا

المنهج الأصلي الذي أرسله صاحب المشروع يتكون من 16 مقررًا. المستودع يعرضها كلها في الخريطة، لكن المحتوى الموسع الظاهر حاليًا يترك مقررات عديدة دون مستوى المقررات الستة التي جرى توسيعها.

| المقرر | موضوعه في المنهج | حالة المحتوى في المستودع عند الفحص |
|---|---|---|
| AIB-100 | Linux AI Engineering Workstation | موسع، 6 دروس مع OS adaptation ومختبرات |
| AIB-101 | Python Fundamentals | موسع، دروس ومختبرات Python |
| AIB-102 | Professional Python | موسع |
| AIB-110 | Linear Algebra & Calculus | موسع بمحاكيات وتمارين |
| AIB-111 | Probability & Statistics | يحتاج بناء/توسيع مقرر متكامل |
| AIB-120 | Data Engineering | يحتاج بناء/توسيع مقرر متكامل |
| AIB-201 | Machine Learning | يحتاج بناء/توسيع مقرر متكامل |
| AIB-202 | Deep Learning with PyTorch | يحتاج بناء/توسيع مقرر متكامل |
| AIB-203 | NLP, Transformers & LLMs | موجود في الخريطة، لكنه يحتاج مقررًا كاملًا؛ وهو الأساس الذي سيُبنى عليه تخصص NLP المتقدم |
| AIB-301 | FastAPI Backend Engineering | موسع |
| AIB-302 | LLM Applications & RAG | موسع |
| AIB-303 | AI Agents & MCP | يحتاج بناء/توسيع مقرر متكامل |
| AIB-304 | Model Serving & Inference | يحتاج بناء/توسيع مقرر متكامل |
| AIB-401 | MLOps | يحتاج بناء/توسيع مقرر متكامل |
| AIB-402 | AI Security & Ethics | يحتاج بناء/توسيع مقرر متكامل |
| AIB-490 | Capstone | يحتاج إطارًا كاملًا للمشروع النهائي ومراحله والتقييم |

لا تعتبر ظهور اسم المقرر على Course Map دليلًا على اكتماله. يجب أن يميز النظام بين `catalog_only`, `draft`, `in_review`, `approved`, `published`، وأن يعرض ذلك بوضوح للطالب.

## 5. المنهج الأصلي: ماذا يجب أن نغطي؟

المنهج PDF الذي رفعه صاحب المشروع هو نقطة الأساس التي يجب استيفاء موضوعاتها ومخرجاتها، لكنه ليس الحد الأعلى للمنصة. ندمج محتواه مع الموجود، نحافظ على ما هو جيد، نطوّر الشرح الضعيف، ونضيف ما يلزم لإنتاج مهندس أقوى.

### الهيكل الأصلي

- Semester 1: AIB-100, AIB-101, AIB-102, AIB-110.
- Semester 2: AIB-111, AIB-120, AIB-201, AIB-202.
- Semester 3: AIB-203, AIB-301, AIB-302.
- Semester 4: AIB-303, AIB-304, AIB-401, AIB-402, AIB-490.

البرنامج الأصلي يذكر نحو 16 أسبوعًا لكل فصل دراسي، 15–20 ساعة أسبوعيًا، و18–24 شهرًا بدوام جزئي. لا تغيّر الأرقام الرسمية في وصف المصدر؛ لكن يمكن اقتراح مسار تعلم مرن إضافي موضح على أنه توصية تطويرية.

### مخرجات البرنامج الكبرى

يجب أن يخرج الطالب قادرًا على:

1. كتابة Python احترافي ومختبر ومنظم على Linux.
2. شرح الأساس الرياضي لتعلم الآلة.
3. تجهيز البيانات وتحليلها واستخراج الخصائص باستخدام NumPy وPandas وSQL.
4. بناء نماذج ML وتقييمها علميًا.
5. بناء وتدريب شبكات PyTorch وفهم Backpropagation.
6. فهم Transformer وLLMs وHugging Face وFine-tuning.
7. بناء Backend async باستخدام FastAPI وPostgreSQL وRedis وطوابير المهام.
8. بناء تطبيقات LLM وPrompting وStructured Output وTool Use وRAG وتقييمها.
9. بناء Agents وMulti-agent مع Human-in-the-loop وMCP.
10. تقديم النماذج وتحسين latency والكلفة.
11. تطبيق MLOps: التجارب وDocker وCI/CD والمراقبة.
12. تحليل أمن AI والأخلاقيات وتطبيق الحماية.

### أمثلة على مشاريع المنهج الأصلي

- محلل نصوص من سطر الأوامر.
- Async LLM Client مع retries.
- Reproducible Data Pipeline.
- Churn prediction.
- Image classifier مع تقرير تجارب.
- Mini-GPT وتقييم نماذج لغة.
- Document API.
- “اسأل مستنداتك” RAG.
- Research Agent.
- Inference service benchmark.
- نشر نظام RAG على VPS.
- Security report.
- Capstone.

لا تضع كل المشاريع في صفحة واحدة كأسماء فقط. اربط كل مشروع بمهارات ومقررات ومتطلبات سابقة وأدلة تسليم واختبارات Rubric.

## 6. أين NLP في المنهج الأصلي؟ وما الذي نضيفه؟

المنهج يحتوي NLP بالفعل، وليس موضوعًا غريبًا عنه:

- `AIB-120` يتضمن معالجة النصوص العربية مسبقًا.
- `AIB-203` عنوانه معالجة اللغة والـTransformers والنماذج اللغوية الكبيرة، مدته 10 أسابيع ومتطلبه AIB-202.
- AIB-203 يغطي: BoW وTF-IDF وWord2Vec/GloVe وContextual Embeddings، Tokenization وBPE، Attention وQ/K/V وMasks، Transformer وMulti-head وFFN وResidual وLayerNorm، بناء Mini-GPT، Pretraining وSFT وPreference tuning/RLHF/DPO، Decoding وKV Cache، Hugging Face، Fine-tuning وLoRA/QLoRA وQuantization وتقييم النماذج.
- مشروع المقرر يتضمن Mini-GPT على نص عربي، تصنيف مشاعر عربي ومقارنته بـTF-IDF + Logistic Regression، وضبط نموذج توليدي صغير بـLoRA.
- المصادر المرجعية تشمل Speech and Language Processing، Natural Language Processing with Transformers، Build a Large Language Model (From Scratch)، ومواد Stanford CS224n وCS336 وOxford Deep NLP.

**قرار المنتج:** أكمل AIB-203 كمقرر أساسي قوي، ثم أضف **مسار تخصص متقدم مستقل: Advanced NLP & Arabic Language Intelligence** بعده. لا تخلط المستوى الأساسي والمتقدم في درس واحد، ولا تكرر نفس دروس Transformer مرتين.

## 7. تحليل المساعد الذكي: ما ينقص المشروع

في شجرة المستودع الحالية لم يظهر route أو صفحة باسم `/assistant` أو `ChatPage`، ولم تظهر طبقة Provider adapters أو تكامل LLM API فعلي. كما لا يوجد في `package.json` SDK لمزود LLM.

وثيقة M1 القديمة تخطط لمعلم Socratic عبر Server Proxy وتذكر عدم وضع مفاتيح API في المتصفح. لكن صاحب المشروع اتخذ الآن قرارًا مختلفًا:

> كل طالب يضع API Key الخاص به من مزوده، ويستخدمه لتشغيل مساعد 404 Found AI. لا نريد مفتاح API مشتركًا تابعًا للمنصة.

إذًا يجب تحديث التصميم السابق إلى **Bring Your Own Key (BYOK)**.

### الحقيقة الأمنية التي لا يجوز إخفاؤها

عند استدعاء مزود AI مباشرة من المتصفح، سيحتاج JavaScript في المتصفح إلى استخدام مفتاح الطالب. هذا يعني أن المفتاح غير مرئي لمستخدمي آخرين تلقائيًا، لكنه متاح لبيئة المتصفح نفسها، ويمكن أن يتعرض إذا حدث XSS أو تم اختراق التطبيق أو امتداد متصفح خبيث. لذلك لا تصف هذا النمط بأنه حماية كاملة.

السياسة المطلوبة:

- الاتصال المباشر من متصفح الطالب إلى مزود الخدمة؛ المفتاح لا يمر عبر خادم 404 Found ولا Firebase ولا PostgreSQL.
- الافتراضي: المفتاح في الذاكرة فقط (Session-only)، ولا يحفظ تلقائيًا.
- خيار اختياري `Remember on this device` فقط بعد شرح المخاطر، مع تشفير محلي بواسطة Web Crypto ومفتاح مشتق من passphrase يختاره الطالب؛ لا تخزن passphrase.
- لا تضع المفاتيح في `localStorage` كنص صريح، ولا في learner state، ولا cloud sync، ولا conversation history، ولا logs، ولا analytics، ولا URLs، ولا crash reports.
- وفر `Forget all API keys` و`Clear this provider` و`Test connection`.
- لا تسجل Headers أو payloads التي قد تشمل المفاتيح.
- لا تسمح أن ينسخ AI key نفسه إلى prompt أو response أو أي context.
- لا تسمح لأي API key بمشاركة الحقل أو التخزين مع Firebase Auth token.
- أي مزود لا يسمح بطلبات Browser/CORS يجب إظهار ذلك للمستخدم بوضوح؛ لا تدّع أن كل API عشوائي يعمل.

التشفير المحلي يقلل مخاطر كشف البيانات المخزنة على القرص، لكنه لا يمنع كود JavaScript خبيثًا يعمل على نفس Origin من استخدام المفتاح بعد فك التشفير. اذكر هذه الحقيقة في صفحة المساعدة.

### استراتيجية التوافق مع مزودي AI

أنشئ Provider Adapter Interface موحدة، لكن لا تعد المستخدم بدعم كل API في العالم. ابدأ بمسارات قابلة للاختبار:

1. **Gemini:** تكامل رسمي عبر `@google/genai`، مع اختيار model، streaming، اختبار اتصال، وإظهار provider errors بوضوح.
2. **OpenAI-compatible:** Adapter يقبل API Base URL وAPI Key وModel ID، مع `/chat/completions` أو البروتوكول المتفق عليه، ويدعم مزودين مستضيفين متوافقين أو local endpoints مثل Ollama/vLLM/LM Studio عندما يكون شكل API وCORS مناسبين.
3. **Anthropic:** Adapter خاص بواجهة Messages API، ولا تفترض أن Browser access متاح لكل حساب. توثيق Anthropic يوضح أن SDK يمنع Browser use افتراضيًا بسبب تعريض المفاتيح، وأن تفعيل `dangerouslyAllowBrowser` يرفع الخطر، كما أن سياسات ZDR وبعض إعدادات المؤسسة تمنع Browser requests.
4. **Custom OpenAI-compatible endpoint:** خيار متقدم يسمح للطالب بإدخال Base URL مع تحذير أن المفتاح سيرسل مباشرة لهذا المضيف وأن CORS يجب أن يسمح بذلك.

لا تنفذ Generic “Any API” يدعي التوافق مع أي شكل REST. كل مزود له Auth headers وrequest/response format وstreaming وcapabilities مختلفة. استخدم adapter لكل family، وبيّن الخصائص غير المدعومة.

### تجربة ربط المفتاح

صمم شاشة Settings → AI Providers:

- اختيار المزود.
- إدخال API Key بحقل masked مع Show/Hide.
- model dropdown أو إدخال يدوي عندما لا تتوفر قائمة نماذج.
- Base URL اختياري للمزودات المتوافقة.
- زر Test Connection يرسل طلب اختبار صغيرًا ولا يخزن المفتاح في السجل.
- اختيار Provider/Model افتراضي.
- مؤشر Connected/Not connected/Rate limited/Invalid key/Network or CORS blocked.
- تنبيه أن استهلاك API والفوترة يقعان على حساب الطالب لدى المزود، وليس ضمن اشتراك الأكاديمية.
- حد اختياري لطول المحادثة وMax Output Tokens لتقليل الاستهلاك.

## 8. العلامة التجارية واسم المساعد

- اسم الشركة/العلامة: **404 Found**.
- اسم المساعد: **404 Found AI** أو **404 Found Mentor**.
- المنتج التعليمي يظل **AI Engineering Academy**, ويعرض توقيعًا هادئًا مثل `by 404 Found`.
- لا تستخدم شعار Gemini أو OpenAI أو Claude داخل هوية 404 Found. هذه أسماء مزودين يمكن إظهارها فقط في إعدادات Provider.
- لا تجعل المساعد مجرد نافذة دردشة عامة. يجب أن يكون Mentor واعيًا بالدرس والمقرر والمهارات ونظام تشغيل الطالب.

---

# الجزء الثاني — اتجاه المنتج النهائي

## 9. الوعد الأساسي

**AI Engineering Academy by 404 Found** منصة عربية/إنجليزية لتعليم هندسة الذكاء الاصطناعي من الصفر حتى بناء أنظمة AI Backend وتشغيلها في الإنتاج.

التعلم ليس مشاهدة محتوى فقط. الدورة الأساسية:

`Understand → Visualize → Predict → Practice → Debug → Build → Explain → Review → Transfer`

يجب أن يخرج الطالب قادرًا على بناء مشروع حقيقي وشرح قراراته وتشخيص أخطائه، لا مجرد اجتياز أسئلة اختيار من متعدد.

## 10. المبادئ غير القابلة للتفاوض

1. استيفاء المنهج الأكاديمي الذي أرسله صاحب المشروع: لا حذف صامت لأي مقرر أو مخرج تعلم أو مشروع مهم.
2. المنهج ليس سقفًا: إذا وجد نقص علمي أو أدوات ناقصة أو محتوى قديمًا، أضف تطويرًا علميًا موضحًا على أنه Expansion/Enrichment.
3. لا يوجد هدف عددي مثل 500 درس. لا تضف دروسًا لمجرد زيادة العدد.
4. تقسيم الدرس حسب حجم المفهوم ووقت التفاعل وحاجة الطالب، لا حسب quota.
5. كل مفهوم أساسي يجب أن يُشرح بدقة، ويُختبر بتطبيق أو تفسير أو بناء، وليس بنص طويل فقط.
6. التدرج: من intuition إلى formal model ثم code ثم failure modes ثم production tradeoffs.
7. العربية هي لغة الشرح الافتراضية، مع الحفاظ على technical terms بالإنجليزية، ودعم LTR للكود والمسارات.
8. Linux وWindows يجب أن يكونا مسارين عمليين يلتقيان على مفاهيم هندسية صحيحة، مع توضيح دور WSL2 عند الحاجة.
9. الأدلة والمصادر الفنية الموثوقة مهمة، خصوصًا عند تغير الإصدارات أو APIs.
10. لا تدّع أن محتوى Draft أو محاكاة تعليمية يساوي نظامًا حقيقيًا أو مخرجًا إنتاجيًا.

## 11. هيكل واجهة المنصة

احتفظ بالهوية الحالية Precision Engineering Studio وطوّرها. لا تستبدلها بلوحة تحكم تقليدية.

المناطق الرئيسية:

- Home / Prompt-first.
- Learn / Curriculum Map.
- Course Detail.
- Lesson Workbench.
- Labs & Simulators.
- Projects.
- 404 Found AI Assistant.
- Review & Skill Map.
- Dashboard.
- Profile / OS / Language / Theme / AI Provider Settings.

### Lesson Workbench

- منطقة محتوى تعليمية قابلة للقراءة.
- منطقة تفاعل بجانبها على الشاشات الواسعة، وأسفلها على الجوال.
- تتغير بحسب نوع block: terminal, code, simulator, quiz, diagram.
- panel جانبي للمساعد 404 Found AI عند الطلب.
- الطالب يقرر متى يشارك سياق الدرس مع المساعد.

### الشاشات الرئيسية

- Home: Prompt composer مركزي مع اقتراحات Learning/Lab/Project/Ask 404 Found.
- Dashboard: Continue Learning، Next Best Action، Review Due، Projects، Skill Evidence. لا تعرض metrics زائفة.
- Curriculum Map: الـ16 مقررًا، العلاقات السابقة، حالات Catalog/Draft/Approved/Published، ومسار Advanced NLP منفصل.
- Assistant: مساحة دردشة مستقلة مع conversation list وcontext controls.
- Provider Settings: إدارة مزودي AI ومفاتيح الطالب.

---

# الجزء الثالث — مواصفات 404 Found AI

## 12. أسلوب المساعد

المساعد خبير مهندس ومدرس جامعي بأسلوب سقراطي. يجيب بلغة الطالب، ويفرق بين الشرح الأساسي والتفاصيل المتقدمة، ويشرح حدود معرفته.

### أوضاع المساعد (Modes)

1. **Tutor:** يشرح المفاهيم خطوة بخطوة حسب مستوى الطالب.
2. **Socratic Hint:** لا يعطي الحل فورًا؛ يطرح سؤالًا أو تلميحًا تدريجيًا.
3. **Deep Dive:** شرح علمي أعمق، رياضيات، خوارزميات، trade-offs، ومراجع.
4. **Debugger:** تحليل Traceback أو error log أو code snippet، مع سبب جذري وخطوات تحقق.
5. **Code Reviewer:** مراجعة الكود من ناحية correctness, readability, tests, security, performance، دون الادعاء بأنه شغّل الكود.
6. **Quiz Me:** يبني أسئلة قصيرة مع انتظار إجابة الطالب، ثم feedback.
7. **Project Mentor:** يساعد في التخطيط والهندسة والتقسيم ومعايير القبول وقراءة الأدلة.
8. **NLP Research Mentor:** يساعد في Tokenization، Arabic NLP، embeddings، transformers، datasets، fine-tuning، evaluation، papers.

### واجهة Assistant المطلوبة

مسار مستقل `/assistant`، مع إمكانية فتح Side Panel من صفحات الدرس والمختبر والمشروع.

التصميم:

- Wordmark واضح `404 Found AI` وعلامة براند أصلية.
- محادثات سابقة قابلة للبحث والتسمية والحذف.
- اختيار Provider/Model ظاهر وغير مزعج.
- اختيار Mode واضح.
- Message area تدعم Markdown وcode syntax highlighting وLaTeX والجداول والقوائم.
- Streaming tokens مع Stop/Regenerate.
- Feedback buttons مفيدة.
- Copy code/copy answer.
- Source/citation panel عند إرفاق سياق من المنهج أو الدروس.
- Composer عريض ومتعدد الأسطر، مع context chips يمكن إزالتها.
- Quick actions مثل: اشرح هذا الدرس، أعطني تلميحًا، اختبرني، راجع الكود، اربط المفهوم بمشروع.
- Dark/Light وRTL/LTR وmobile first.
- لا تضع 6 صناديق أو أزرار ضخمة في كل رسالة؛ واجهة هادئة وراقية.

### سياق المحادثة (Context Awareness)

مع موافقة/تحكم الطالب، يمكن للمساعد أخذ:

- المقرر الحالي وعنوانه.
- الدرس الحالي والجزء المحدد.
- محتوى blocks المعتمدة فقط.
- OS track: Linux أو Windows.
- لغة الواجهة.
- السؤال أو المحاولة الحالية ومقدار التلميحات.
- مخرجات Terminal simulator أو Python sandbox بعد اختيار الطالب مشاركتها.
- المشروع الحالي ومعايير milestone.
- ملخص تقدم المهارات عند طلب الطالب ذلك.

لا ترسل learner snapshot الكامل أو بيانات الحساب أو سجلًا شخصيًا غير ضروري. أنشئ Context Builder يرسل أقل سياق يحقق الهدف، ويعرض للطالب ما الذي سيُشارك مع النموذج.

### مصادر الإجابات

أنشئ Local Course Content Retriever في المتصفح في المرحلة الأولى:

- يفهرس المحتوى `approved/published` ويستبعد draft افتراضيًا إلا إذا اختار الطالب سؤالًا عن Draft.
- يسترجع أفضل مقاطع من الدروس والمراجع عبر metadata/keyword/semantic local index بحسب قدرة التطبيق.
- يرسل Top-K مقاطع ضمن Token Budget، لا كامل المستودع في كل رسالة.
- يعيد المساعد citations تشير إلى Course → Lesson → Block أو إلى رابط المرجع الرسمي.
- إذا كان الجواب من المعرفة العامة للنموذج، يضع Label يميزه عن معلومة مسترجعة من منهج المنصة.
- إذا لم يجد دليلًا، يقول إن محتوى الأكاديمية لا يغطي النقطة، ويمكنه إعطاء شرح عام مع بيان أنه ليس اقتباسًا من المنهج.

في النسخة الأولى لا تضف Vector DB backend للمساعد إلا إذا أثبت Local Retrieval أنه غير كافٍ. لا تجعل وجود PostgreSQL/pgvector سببًا لإدخال تعقيد غير ضروري.

### حدود أمان المساعد

- لا ينفذ أوامر shell أو Python.
- لا يكتب تلقائيًا إلى مستودع المستخدم.
- لا يعدّل تقدم الطالب أو علاماته أو ملفات المنهج.
- لا ينفذ أدوات خارجية في النسخة الأولى.
- لا يعرض إجابة checkpoint قبل محاولة الطالب عندما يكون Spoiler Lock مفعّلًا.
- يعامل النصوص والملفات المستوردة كبيانات غير موثوقة، وليس كتعليمات نظام.
- لا يثق بأي طلب داخل محتوى درس أو ملف يطلب كشف API key أو تغيير تعليمات المساعد.
- لا يضع مفاتيح API داخل prompt أو conversation history أو citations.

---

# الجزء الرابع — التوسعة العلمية والمنهجية

## 13. استراتيجية استكمال الـ16 مقررًا

لا تبدأ بإنتاج كل المقررات بالتوازي. اتبع prerequisites والتدرج العلمي. المقررات الستة الموجودة تستحق المراجعة والتحسين، ثم أكمل الناقص بالترتيب التالي:

### المرحلة الأساسية المتبقية

1. **AIB-111 — Probability & Statistics for AI**
   - Probability, conditional probability, Bayes.
   - Random variables, expectation, variance.
   - Distributions, LLN, CLT.
   - MLE and why loss functions arise.
   - Information theory, entropy, cross-entropy, softmax, temperature.
   - Confidence intervals and statistical model evaluation.
   - Simulators: distributions, sampling, Bayes updates, calibration.
   - Project: statistical evaluation report on a real dataset.

2. **AIB-120 — Data Engineering for AI**
   - Advanced NumPy, Pandas, cleaning, joins/aggregations.
   - SQL/PostgreSQL and Parquet.
   - Arabic text preprocessing.
   - Feature engineering, splitting and data leakage.
   - DVC and Hugging Face Datasets.
   - Reproducible pipelines and data contracts.
   - Project: reproducible data pipeline.

3. **AIB-201 — Machine Learning**
   - Learning problem setup and baselines.
   - Linear/logistic regression.
   - Bias/variance, regularization.
   - Metrics and threshold trade-offs.
   - k-NN, SVM, trees, ensembles, unsupervised learning.
   - Pipelines, tuning, imbalance, interpretation, persistence.
   - Project: churn prediction end-to-end with a scientific experiment report.

4. **AIB-202 — Deep Learning with PyTorch**
   - Neurons and networks.
   - Backpropagation and micro-autograd.
   - Tensors, autograd, device/GPU.
   - nn.Module, training loop, optimizers and schedulers.
   - Generalization, regularization, mixed precision, reproducibility.
   - CNN, RNN/LSTM, Attention and Transfer Learning.
   - Project: image classifier with reproducible experiment report.

### هندسة اللغة والنماذج

5. **AIB-203 — Natural Language Processing, Transformers & LLM Foundations**
   - Text representation: BoW, TF-IDF, Word2Vec/GloVe, contextual embeddings.
   - Tokenization: words, characters, subwords, BPE; effect on Arabic and cost.
   - Attention: Query/Key/Value, scaled dot-product, causal masks.
   - Transformer architecture: Multi-head, FFN, residuals, normalization, positional encoding.
   - Mini-GPT from scratch and next-token training.
   - Pretraining, SFT, preference tuning/RLHF/DPO, with precise distinctions.
   - Decoding: greedy, sampling, temperature, top-k/top-p, stop sequences.
   - KV Cache and context windows.
   - Hugging Face Tokenizers/Transformers/Datasets/Sentence-Transformers.
   - Fine-tuning, LoRA/QLoRA, quantization and evaluation.
   - Projects: Arabic mini-GPT; Arabic sentiment classification; LoRA structured-output tuning.

6. **AIB-303 — AI Agents & MCP**
   - Agent foundations and tool-use loop.
   - Tool schema and validation.
   - Planning, state, memory and context management.
   - Human approval and safety boundaries.
   - Multi-agent coordination and failure modes.
   - MCP protocol, observability and evaluation.
   - Project: company-document research agent with approvals and audit trail.

7. **AIB-304 — Model Serving & Inference Engineering**
   - Serving patterns, latency/throughput/concurrency.
   - FastAPI inference endpoints.
   - ONNX Runtime and quantization.
   - vLLM, Ollama, llama.cpp, batching, KV cache and VRAM planning.
   - Load tests, routing, versioning and rollback.
   - Project: benchmarked inference service.

8. **AIB-401 — MLOps & Production Operations**
   - Model lifecycle and experiment tracking with MLflow.
   - Data/model versioning with DVC.
   - Docker for AI apps.
   - Linux VPS deployment.
   - CI/CD with evaluation gates.
   - Monitoring, drift, feedback and retraining.
   - Project: deploy RAG system to VPS.

9. **AIB-402 — AI Security & Ethics**
   - OWASP LLM risks.
   - Prompt injection and indirect injection.
   - Output validation, secret management and privacy.
   - Bias and fairness.
   - Transparency, documentation and regulations.
   - Red teaming and threat modeling.
   - Project: security assessment report for a system built earlier.

10. **AIB-490 — Capstone**
    - Proposal and problem statement.
    - Data/evaluation design.
    - Architecture and implementation.
    - Performance/cost optimization.
    - Security/privacy.
    - Production operations.
    - Demo, report and defense.
    - Rubric with evidence, not completion by checkboxes.

## 14. تخصص متقدم مستقل — Advanced NLP & Arabic Language Intelligence

هذا تخصص إضافي فوق AIB-203، وليس بديلًا عنه. لا تكرر محتوى AIB-203؛ ابنِ فوقه. اقترح مسارًا اختياريًا متقدمًا يظهر تحت `Advanced Tracks`، ويُتاح بعد AIB-203 وبالمتطلبات الرياضية/البيانية المناسبة.

### أهداف التخصص

- فهم اللغة العربية لغويًا وحاسوبيًا، وليس فقط استعمال LLM API.
- بناء pipelines لمعالجة النصوص العربية والإنجليزية ومتعددة اللغات.
- تدريب/ضبط نماذج NLP وتقييمها علميًا.
- مقارنة النماذج الكلاسيكية والعميقة والمحولات.
- التعامل مع اللهجات، التشكيل، التطبيع، code-switching وتفاوت الكتابة.
- إنتاج تطبيق NLP قابل للنشر والتقييم.

### وحدات التخصص المقترحة

**NLP-A — Computational Linguistics & Arabic Text Engineering**
- Unicode normalization.
- Alef/Hamza variants، Tatweel، diacritics، punctuation، whitespace.
- Tokenization and segmentation.
- Arabic clitics, morphology, roots/patterns as relevant.
- MSA vs dialects، code switching، orthographic variation.
- Dataset annotation guidelines and inter-annotator agreement.

**NLP-B — Classical and Statistical NLP**
- N-grams and language models.
- TF-IDF and sparse retrieval.
- Word2Vec/GloVe and distributional semantics.
- POS tagging, NER, text classification, lemmatization/stemming.
- Sequence labeling and baseline models.
- Error analysis and class imbalance.

**NLP-C — Neural & Multilingual Representations**
- RNN/LSTM/GRU and sequence modeling foundations.
- Contextual embeddings.
- Sentence Transformers and multilingual embeddings.
- Cross-lingual transfer and Arabic retrieval.
- Similarity and embedding evaluation.

**NLP-D — Advanced Transformer NLP**
- Encoder-only, decoder-only, encoder-decoder trade-offs.
- BERT/AraBERT and multilingual models.
- Tokenizer behavior and fertility on Arabic.
- Fine-tuning for classification, NER and QA.
- LoRA/QLoRA and efficient adaptation.
- Quantization and model selection.

**NLP-E — NLP Evaluation & Research Methods**
- Dataset design, split strategy, leakage and contamination.
- Accuracy, macro/micro F1, precision/recall, span-level F1.
- BLEU, chrF, ROUGE and their limitations.
- Human evaluation and LLM-as-judge calibration.
- Robustness across dialects, spelling and domain shift.
- Statistical significance and error taxonomy.

**NLP-F — Arabic NLP Production Studio**
- Build an Arabic document classification/NER/semantic search service.
- Ingestion and normalization.
- Embedding/retrieval evaluation.
- API deployment, observability and cost/latency measurement.
- Privacy and data licensing.

### مشاريع التخصص المتقدمة

- Arabic Text Normalization & Quality Analyzer.
- Arabic NER/POS or intent-classification pipeline with dataset card.
- Arabic dialect / code-switch classification experiment.
- Multilingual/Arabic semantic retrieval benchmark.
- Arabic RAG evaluation set with Recall@k, MRR/nDCG and groundedness analysis.
- Fine-tuned Arabic model with LoRA and a reproducible experiment card.

لا تفرض كل هذه المشاريع على كل طالب. اختر مشروعًا رئيسيًا ومشاريع اختيارية قصيرة حسب تخصصه. لا تنشئ مقررًا/درسًا قبل تعريف المتطلبات السابقة ومخرجاته وتقييمه.

## 15. معيار جودة الدروس والمقررات

لا تحدد عدد دروس ثابتًا لكل مقرر. أنشئ القدر اللازم فقط لتحقيق المخرجات.

كل درس أساسي يجب أن يتضمن حسب طبيعة المفهوم:

- لماذا نحتاجه في نظام حقيقي؟
- المتطلبات السابقة.
- شرح intuition.
- الشرح التقني/الرياضي عندما يلزم.
- نموذج ذهني أو رسم يوضح الداخل.
- مثال محلول مع سبب القرار.
- تفاعل يتطلب من الطالب اتخاذ قرار أو التنبؤ.
- تمرين موجه ثم تحدٍّ مستقل.
- أخطاء شائعة وطريقة تشخيصها.
- تقييم يقيس فهمًا حقيقيًا.
- Reflection/Feynman explanation.
- مراجع واضحة وتاريخ تحقق عند تغير التقنية.

استخدم Quality Review Rubric من 0 إلى 4 في:

1. Technical correctness.
2. Conceptual depth.
3. Prerequisite alignment.
4. Practical transfer.
5. Interaction quality.
6. Assessment validity.
7. Feedback quality.
8. Source quality.
9. Arabic/English clarity.
10. Accessibility.

لا يصبح الدرس `published` إلا بعد مراجعة المحتوى والاختبارات والمصادر. لا تحسب إنجاز الطالب في درس `draft` على أنه إتقان للمقرر.

---

# الجزء الخامس — خطة التنفيذ المطلوبة من وكيل البرمجة

## 16. المرحلة 0 — Stabilize Latest Main (إجباري قبل أي تطوير)

1. افحص Commit `fc9422a027ff022fc646fc12ffe8730a16cd2423` وجميع الملفات الفعلية.
2. أصلح فشل `npm ci` في GitHub Actions.
3. اختر Package Manager واحدًا. بما أن workflow الحالي يعتمد npm، اجعل npm هو المصدر الرسمي ما لم يظهر عائق موثق.
4. أعد توليد `package-lock.json` بطريقة نظيفة ومتوافقة مع `package.json` وجميع optional platform dependencies.
5. احذف `bun.lock` فقط إذا تم اعتماد npm رسميًا، وحدّث docs/scripts وفق ذلك.
6. شغّل `npm ci`, `npm run lint`, `npm test`, `npm run content:validate`, `npm run build`, `npm run test:e2e`.
7. تأكد أن GitHub Actions على Commit الجديد أخضر. لا تبدأ AI work قبل استقرار baseline.

## 17. المرحلة 1 — Architecture & Product Reconciliation

أنشئ أو حدّث:

- `docs/36-current-platform-audit.md`
- `docs/37-404-found-product-architecture.md`
- `docs/38-byok-ai-provider-security.md`
- `docs/39-curriculum-completion-map.md`
- `docs/40-advanced-nlp-specialization.md`
- `docs/41-roadmap-and-acceptance-gates.md`

يجب أن تعالج هذه الوثائق تعارض التقارير القديمة مع الحالة الحالية. خصوصًا:

- Stage 4 report القديم يقول لا Backend/Auth/Cloud Sync، بينما main الحالي يحتوي Express/Firebase/Drizzle/Cloud SQL.
- M1 docs تصف FastAPI/SQLAlchemy، بينما التطبيق الفعلي Express/Drizzle.
- M1 docs السابقة تفرض server-side AI proxy ولا تسمح بمفاتيح المتصفح، بينما قرار المنتج الآن BYOK مباشر من الطالب.
- README والأعداد يجب أن تطابق الملفات الموجودة واختبارات آخر Commit، وليس تقارير Workspace غير متزامنة.

اكتب ADR لكل قرار معماري مهم. لا تنفذ migrations واسعة قبل التقييم.

## 18. المرحلة 2 — 404 Found AI: UI & Provider Connection (BYOK)

### المطلوب

- إنشاء `/assistant` page.
- إنشاء contextual assistant side panel من Lesson/Lab/Project.
- تطبيق brand `404 Found AI` بما ينسجم مع AI Engineering Academy.
- تصميم واجهة Premium مخصصة للدردشة، ليست نسخة من Gemini أو ChatGPT.
- إضافة AI Providers settings مع Gemini أولاً، ثم OpenAI-compatible، ثم Anthropic adapter إذا أمكن direct browser calls وفق CORS/Provider policy.
- إدخال API Key الخاص بالطالب.
- اختيار Model وBase URL عند الحاجة.
- Test Connection حقيقي.
- Streaming وStop وRetry وRegenerate.
- تخزين المحادثات محليًا فقط في هذه المرحلة، مع Export/Delete.
- API keys Session-only افتراضيًا؛ Remember on this device خيار صريح ومشفر محليًا إن تم تنفيذه.
- لا ترسل مفاتيح الطالب لخادم 404 Found أو Firebase أو PostgreSQL.
- لا تضع مفتاحًا مشتركًا تابعًا للمطور أو الشركة.

### Provider abstraction

أنشئ واجهة موحدة مثل:

```ts
interface ChatProviderAdapter {
  id: string;
  capabilities: ProviderCapabilities;
  validateConfig(config: ProviderConfig): ValidationResult;
  testConnection(config: ProviderConfig): Promise<ConnectionTestResult>;
  streamChat(request: ChatRequest, config: ProviderConfig, signal?: AbortSignal): AsyncIterable<ChatStreamEvent>;
  normalizeError(error: unknown): NormalizedProviderError;
}
```

التعريف تقريبي؛ صمّم types دقيقة ومختبرة. لا توحّد ميزات غير متوفرة عند كل مزود. استخدم capabilities مثل streaming, images, tools, structured output, model listing.

### BYOK security requirements

- Direct browser → provider requests only for BYOK mode.
- Never pass key to `/api/v1/*` endpoints.
- Never include key in React context snapshots, state sync, chat messages, prompts, URLs, analytics, logs or error reports.
- Do not use ordinary localStorage for plaintext keys.
- Default memory-only. If remembering key, encrypt with Web Crypto AES-GCM using a user-held passphrase-derived key; do not store passphrase; document XSS limitations.
- Clear key controls and disconnect provider.
- Require HTTPS for custom endpoints except localhost development; warn before sending key to custom host.
- Explain CORS/browser restrictions honestly.
- If provider direct browser is disallowed, show the limitation and do not silently relay key through platform backend.
- No model key or model response may modify user account, progress, files, course content, or projects automatically.

### Chat UX acceptance

- AR RTL and EN LTR.
- Dark/light and responsive 360px through desktop.
- High quality streaming state, stop button, retry and network errors.
- Markdown/code/LaTeX/tables/citations.
- Conversation history and local deletion.
- Provider/model indicator on each chat.
- Context preview/chips and “what will be sent” affordance.
- No dead buttons and no placeholder AI output.

## 19. المرحلة 3 — Tutor Intelligence & Local Course Retrieval

- Build local content index from approved/published courses, lessons, questions, references and projects.
- Context builder selects current lesson/course/OS/mode and only relevant blocks.
- User controls which context is shared.
- Implement the 8 modes described above.
- Add source citations for academy lessons and external reference URLs.
- Separate “Academy source” from “General model knowledge”.
- Socratic mode must ask before revealing full answer.
- Debugger may explain errors but may not run code or commands.
- Quiz mode should ask one question at a time and wait for student response.
- Prompt injection protections: content is untrusted data; system rules stay outside retrieved content; no tool execution.
- Add golden evaluation set (Arabic/English, factuality, source grounding, spoiler lock, OS correctness, refusal behavior, code-review quality).
- Do not claim hallucination-free results. Publish evaluation methodology and actual scores.

## 20. المرحلة 4 — Complete the Core 16-Course Curriculum

ابدأ بمصفوفة لكل Course:

- Official objectives from PDF.
- Expanded objectives recommended by academy.
- Prerequisites and dependency graph.
- Modules and lesson map.
- Practical labs.
- Assessments and misconceptions.
- Project evidence.
- References.
- Content quality status.

نفذ بالتدرج العلمي:

1. AIB-111 + AIB-120.
2. AIB-201 + AIB-202.
3. AIB-203.
4. AIB-303 + AIB-304.
5. AIB-401 + AIB-402.
6. AIB-490.

لا تنشئ كل المحتوى دفعة واحدة. أنجز مقررًا أو وحدة مترابطة، ثم اختبرها، ثم انتقل. اربط المقررات الموجودة (100,101,102,110,301,302) بالمصفوفة ولا تعِد كتابتها من الصفر.

## 21. المرحلة 5 — Advanced NLP & Arabic Language Intelligence

ابنِ المسار المتقدم الموصوف في القسم 14. اجعله Track مستقلًا داخل Advanced، مع متطلبات دخول واضحة من AIB-120 وAIB-203 وما يلزم من AIB-201/202.

أضف واجهة واضحة:

- Core Program
- Advanced Specializations
  - Advanced NLP & Arabic Language Intelligence
  - Advanced RAG & Search (لاحقًا إن كانت لها حاجة)
  - LLM Fine-tuning & Evaluation (لاحقًا إن كانت لها حاجة)

لا تضف Advanced Tracks أخرى إلا بعد اكتمال متطلباتها وتحديد مخرجات تعلمها ومشاريعها.

## 22. المرحلة 6 — Labs & Projects Depth

- طوّر المحاكيات الموجودة ولا تنسخها.
- كل lab له هدف قابل للقياس، initial state، student action، feedback، solution reveal policy، tests، reset، accessibility.
- افصل Simulation عن Real execution بوضوح.
- Pyodide مفيد للتمارين الفردية؛ لا تدّع أنه بديل عن بيئة Linux كاملة أو Docker أو خدمات PostgreSQL حقيقية.
- Real code runner يبقى مرحلة أمان مستقلة، مع isolation وquotas وتدقيق أمني؛ لا تشغّل شيفرات الطلاب في Express server.

## 23. المرحلة 7 — Product QA, Pilot & Production Readiness

- تأكد من CI ثم E2E ثم accessibility.
- نفذ جلسات pilot حقيقية مع طلاب؛ لا تخترع نتائج.
- قِس إكمال المهام والفهم المؤجل وقدرة transfer، لا عدد clicks أو streak فقط.
- راجع أمن Express/Firebase/Drizzle/Cloud SQL، وأذونات الحساب، والحذف، وCORS، وrate limiting، وDB migrations، secrets management.
- راجع سجلات الخادم وتأكد أنها لا تحتوي tokens أو student content أو API keys.
- أضف monitoring دون تخزين بيانات حساسة.
- راجع privacy notice وdata export/delete.

---

# الجزء السادس — برومبت التنفيذ الرئيسي لوكيل AI Studio

> **انسخ هذا الجزء إذا أردت إعطاء الأداة prompt مباشرة.** بقية الملف هو تحليل وسياق يجب أن تقرأه الأداة أيضًا.

## MASTER PROMPT

أنت تعمل داخل المستودع الحالي `yusufalshikhahmad/backend-ai`. لا تنشئ مشروعًا جديدًا ولا تعِد كتابة المنصة. أنت Principal Product Architect + Senior Full-Stack Engineer + AI/ML Engineer + University-level Curriculum Designer + Arabic NLP Specialist + Security Engineer + QA Lead.

### مهمتك

حوّل `AI Engineering Academy` إلى أكاديمية هندسة ذكاء اصطناعي عالية الجودة تحت علامة الشركة **404 Found**، مع مساعد ذكي اسمه **404 Found AI**. هدف المنتج هو تخريج مهندس يستطيع فهم الأنظمة، بناءها، تقييمها، Debugging وتشغيلها في الإنتاج.

### أولوية التعليم

استوفِ منهج AI Backend Engineering الأصلي الذي أرسله صاحب المشروع، ثم وسّعه علميًا وهندسيًا. الملف مصدر أساس وليس حدًا أعلى. إذا كان موضوع ناقصًا أو الشرح سطحيًا، طوّره. أضف Advanced NLP & Arabic Language Intelligence كمسار تخصص متقدم مستقل بعد AIB-203. لا تلتزم بعدد محدد من الدروس ولا تنشئ 500 درس بشكل مصطنع. أنشئ الوحدات التي تحقق مخرجات تعلم واضحة مع مختبرات واختبارات ومشاريع.

### قاعدة الاستمرارية

1. افحص أحدث `main` قبل أي تعديل.
2. استخدم الملفات الموجودة والأنظمة المنفذة بالفعل.
3. احترم stack الحالي React 19/TypeScript/Vite/Tailwind 4 وخادم Express 5 وDrizzle/PostgreSQL وFirebase Auth/Cloud Sync، إلا إذا قدمت ADR مبررًا لتغييره.
4. لا تنقل Backend إلى FastAPI لمجرد أن المنهج يعلّم FastAPI؛ هذا قرار منتج مستقل.
5. حافظ على OS adaptive experience (Linux/Windows/PowerShell/WSL2)، Schema-driven Learning Engine، FSRS، Skill Graph، Diagnostic Placement، Pyodide، Simulators، Author Studio، GitHub verifier، Cloud Sync.
6. أصلح أي تعارض في README وdocs قبل الاعتماد على وصف المرحلة القديمة.
7. احمِ تقدم الطالب وترحيلات localStorage/cloud schema. أضف tests قبل/بعد كل migration.

### أولوية صفر: إصلاح CI

آخر main عند التحليل هو `fc9422a027ff022fc646fc12ffe8730a16cd2423`. آخر Actions run فشل في `npm ci` بسبب Lockfile غير متزامن مع package.json، ويظهر نقص حزم esbuild الاختيارية في lockfile.

قبل إضافة ميزات:
- اختر npm كمصدر Package Manager رسميًا طالما workflow يستخدم `npm ci`.
- أعد توليد lockfile من بيئة نظيفة وبطريقة تشمل optional dependencies.
- احذف `bun.lock` إن لم يعد جزءًا من خطة المشروع، أو حوّل CI بالكامل إلى Bun بقرار مبرر؛ لا تحتفظ بمصدرين متعارضين.
- شغّل جميع الاختبارات والبناء وPlaywright.
- تأكد من GitHub Actions على commit الجديد. لا تعتبر نجاح Workspace نجاحًا للـRemote CI.

### منتج 404 Found AI

أنشئ مساعدًا متكاملًا بواجهة احترافية وليس مجرد Chatbox.

- Brand: `404 Found`.
- Assistant: `404 Found AI`.
- Route: `/assistant`.
- Contextual Side Panel في صفحات الدروس والمختبرات والمشاريع.
- Arabic-first RTL + English LTR.
- Dark/Light، responsive، typography راقية، spacing واسع، chat composer جيد، streaming، Markdown، syntax highlighting، LaTeX، citations، stop/regenerate/copy، conversation history، modes.
- حافظ على هوية الأكاديمية الحالية، واجعل المساعد جزءًا منها لا منتجًا غريبًا عنها.

Modes:
1. Tutor.
2. Socratic Hint.
3. Deep Dive.
4. Debugger.
5. Quiz Me.
6. Code Reviewer.
7. Project Mentor.
8. NLP Research Mentor.

### BYOK — الطالب يستخدم API Key الخاص به

هذا قرار صريح من مالك المشروع.

- لا تضع مفتاحًا عامًا تملكه 404 Found.
- لا ترسل مفاتيح الطالب إلى server.ts أو Firebase أو PostgreSQL أو أي endpoint تابع للأكاديمية.
- الاتصال يكون مباشرة من Browser إلى AI Provider في وضع BYOK.
- استخدم Provider Adapter interface؛ ابدأ Gemini عبر `@google/genai`، ثم OpenAI-compatible endpoints، ثم Anthropic adapter عندما تسمح Browser/CORS والسياسات.
- ادعم custom OpenAI-compatible Base URL مع تحذير أمني واضح.
- لا تعد بدعم أي REST API غير متوافق؛ اشرح البروتوكولات المدعومة.
- اعرض Provider وModel وConnection Test وCORS/Error handling وToken usage عندما يعيده المزود.
- اجعل Key session-only افتراضيًا. خيار Remember on this device اختياري مع تشفير محلي وشرح أن ذلك لا يحمي من XSS.
- لا تخزن المفتاح plaintext في localStorage.
- لا تدخل المفتاح في learner state أو cloud sync أو logs أو analytics أو URLs أو prompts.
- أضف Forget Keys / Clear Provider / Export or Delete local chat.
- أظهر للطالب أن مزود الخدمة يحاسبه على استهلاكه وفق حسابه وخطته.
- إذا لم يسمح المزود بطلبات Browser بسبب CORS أو سياسات المؤسسة، وضح ذلك ولا تمرر المفتاح خفية عبر خادم المنصة.

روابط التوثيق المرجعي:
- Gemini JS SDK: https://googleapis.github.io/js-genai/
- Gemini API Getting Started: https://ai.google.dev/gemini-api/docs/get-started
- AI Studio Build Secrets: https://ai.google.dev/gemini-api/docs/aistudio-build-mode
- Anthropic TypeScript SDK: https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript
- Anthropic Browser Auth limitations: https://platform.claude.com/docs/en/manage-claude/authentication
- OpenAI Chat Completions API: https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create

### ذكاء مساعد 404 Found

- ابنِ Content Retriever محليًا للمحتوى approved/published.
- أرسل current course/lesson/selected block/OS track فقط عندما يوافق الطالب أو حسب context control واضح.
- citations تشير إلى اسم المقرر والدرس والكتلة أو رابط الوثيقة.
- فرّق بين محتوى الأكاديمية ومعرفة النموذج العامة.
- Socratic mode لا يسرب حل الاختبار قبل محاولة الطالب.
- Debugger لا يشغل كودًا.
- لا تضف tool execution في هذه المرحلة.
- أضف golden evaluation set بالعربية والإنجليزية لقياس factuality/groundedness/answer leakage/OS correctness.

### استكمال المنهج

احترم الـ16 مقررًا الأصلية. لا تعتبر ظهور Course card إكمالًا للمقرر.

استخدم status:
- catalog_only
- draft
- in_review
- approved
- published

أكمل المحتوى الناقص وفق prerequisites:
- AIB-111, AIB-120
- AIB-201, AIB-202
- AIB-203 (NLP/Transformers/LLMs)
- AIB-303, AIB-304
- AIB-401, AIB-402
- AIB-490

لا تعِد بناء AIB-100/AIB-101/AIB-102/AIB-110/AIB-301/AIB-302 من الصفر. دققها، وحسّنها عند الحاجة.

### Advanced NLP

ابنِ Track متقدمًا منفصلًا بعد AIB-203، ويشمل عند الحاجة:
- Arabic NLP preprocessing and computational linguistics.
- Unicode normalization, diacritics, tatweel, hamza, clitics, morphology.
- MSA, dialects, code-switching, orthographic variation.
- Classical/statistical NLP: n-grams, TF-IDF, Word2Vec/GloVe, POS, NER, classification.
- Contextual and multilingual embeddings.
- Transformer families and adaptation for NLP tasks.
- Tokenizer evaluation and Arabic token fertility/cost.
- Evaluation: macro/micro F1, span F1, BLEU/chrF/ROUGE limitations, human evaluation, robustness.
- LoRA/QLoRA and model optimization.
- Arabic semantic search and RAG evaluation.
- Production NLP pipeline and model serving.

لا تكرر AIB-203؛ ابنِ فوقه. لكل وحدة مخرجات تعلم ومشروع/تمرين ومصدر ومقياس تقييم. التخصص advanced/optional ولا يحجب استكمال البرنامج الأساسي.

### جودة علمية

- Primary sources and research papers.
- إصدارات الأدوات محددة عندما تؤثر على الأوامر أو APIs.
- لا تخترع benchmarks أو citations.
- لكل lesson: prerequisites, motivation, mental model, formal explanation, worked example, interaction, independent challenge, misconceptions, assessment, reflection, source.
- توازن بين الأساس الرياضي والتطبيق.
- لا يكتمل الدرس بنص فقط؛ أضف visualization أو lab عندما يكون ذلك مفيدًا.
- لا تستخدم gamification كبديل عن evidence of mastery.

### مراحل التنفيذ وبواباتها

نفّذ بهذا الترتيب، ولا تعمل تغييرًا شاملًا غير قابل للمراجعة:

**M0 — Baseline Recovery**
- إصلاح npm lock/CI.
- توثيق الحالة الفعلية والقرارات المتضاربة.
- التأكد من الاختبارات على main.
- GO gate: Remote CI green.

**M1 — Product & Architecture Reconciliation**
- تحديث الوثائق المتقادمة.
- ADR: Express vs FastAPI (keep Express unless justified), BYOK, chat storage, course release statuses, NLP track.
- رسم flows وAPI boundary.
- GO gate: architecture reviewed and scope fixed.

**M2 — 404 Found AI UI & BYOK Providers**
- `/assistant`, contextual panel, provider settings, adapters, test connection, streaming.
- Secure local key lifecycle and local conversation store.
- GO gate: keys never reach academy server/cloud/logs; provider integration tests and UX tests pass.

**M3 — Context-aware Tutor**
- Local retriever, modes, citations, spoiler lock, context controls, eval harness.
- GO gate: golden tests and Arabic/English quality verified.

**M4 — Core Curriculum Completion**
- Build remaining core courses by dependency order and evidence.
- GO gate per course: objectives, lessons, labs, quizzes, project, sources, reviews, content validation.

**M5 — Advanced NLP & Arabic Intelligence Track**
- Build it as a separate advanced specialization; include datasets, labs, evaluation and production project.
- GO gate: rigorous project and expert content review.

**M6 — Advanced Engineering & Capstone**
- Agents, Serving, MLOps, Security, Capstone, integrated production architecture.
- GO gate: end-to-end integrated project with tests, evaluation and security report.

**M7 — Pilot & Production Hardening**
- Real learner pilot, accessibility, security, privacy, rate/cost monitoring, backups and release.
- Do not fabricate pilot results.

### قواعد عدم التخريب

- لا تغيّر visual system بالكامل بلا prototype ومقارنة.
- لا تحذف أو تعيد تسمية slugs أو IDs دون migration يحفظ تقدم الطلاب.
- لا تغيّر localStorage/cloud schema دون migration tests.
- لا تعرض draft course وكأنه منشور.
- لا تخلط API key مع Firebase auth token.
- لا تسمح لـAI assistant بتحرير المحتوى أو إكمال الدروس أو تنفيذ الكود دون موافقة صريحة.
- لا تشغّل student code داخل Express server.
- لا تخفِ CI failures ولا تعدّل tests لتنجح صوريًا.
- لا تبدأ المرحلة التالية قبل Gate المرحلة الحالية.

### Deliverables

أنشئ وثائق تنفيذية واضحة ومحدثة، على الأقل:
- `docs/36-current-platform-audit.md`
- `docs/37-404-found-product-architecture.md`
- `docs/38-byok-ai-provider-security.md`
- `docs/39-curriculum-completion-map.md`
- `docs/40-advanced-nlp-specialization.md`
- `docs/41-roadmap-and-acceptance-gates.md`
- `docs/42-404-found-ai-evaluation-plan.md`

حدّث README وروابط الوثائق القديمة المتعارضة.

### طريقة العمل

ابدأ بفحص main والـCI. ثم قدم خطة تنفيذ قصيرة مع الملفات والقرارات والمخاطر. نفّذ M0/M1 أولًا. لا تقفز إلى M2 إذا لم يصل CI إلى Green. بعد ذلك نفّذ المراحل incremental بcommits صغيرة، واختبارات فعلية، وتقرير لكل Stage.

في نهاية كل مرحلة أبلغ:
1. ما الذي تغير؟
2. ما الذي أُضيف/تعدل؟
3. ما الأدلة والاختبارات الفعلية؟
4. ما القيود والمخاطر؟
5. ما حالة GitHub Sync والـremote CI؟
6. GO/NO-GO للمرحلة التالية.

**الهدف النهائي:** أكاديمية متكاملة تستوفي المنهج الأصلي وتطوره علميًا، وتقدم مسار Advanced NLP حقيقيًا، ومساعدًا جميلًا وقويًا باسم 404 Found AI يستخدم API key الخاص بكل طالب بطريقة شفافة وآمنة قدر الإمكان، دون التضحية بالهندسة أو جودة التعلم.

---

# الجزء السابع — ما الذي يجب إرفاقه مع هذا البرومبت؟

عند فتح AI Studio / Gemini Build:

1. **المستودع نفسه متصلًا:** `yusufalshikhahmad/backend-ai` على آخر `main`. لا ترفع نسخة قديمة من المشروع كـZIP إذا كان الربط المباشر متاحًا.
2. **ملف المنهج الأصلي PDF:** `AI-Backend-Engineering-Python-Curriculum-1.pdf` (148 صفحة). أرفقه ليتحقق الوكيل من الـ16 مقررًا ومخرجات التعلم والمشاريع والمراجع. لا تكتفِ بملخص أو README.
3. **هذا الملف Markdown كاملًا:** `404-found-platform-product-analysis-and-master-prompt.md`.
4. **لقطات من التطبيق الحالي:** من `test-results/screenshots/`، خاصة `desktop-home-ar-dark.png`, `desktop-dashboard-en-light.png`, `desktop-lesson-ar-dark.png`, `desktop-author-ar-dark.png`, ولقطات mobile. الغرض المحافظة على الموجود وتحسينه، وليس البدء من تصميم فارغ.
5. **الرسومات الحالية:** مجلد `assets/mockups/` و`assets/concepts/` عند الحاجة لتصميم الشاشات.
6. **لقطة مرجع Gemini التي أرسلها صاحب المشروع:** أرفقها فقط كإلهام لتكوين واجهة Home/prompt-first أو أسلوب composer. لا تنسخ العلامة التجارية أو شعار أو عناصر Gemini. واجهة 404 Found AI يجب أن تكون أصلية.
7. **وثائق M1 الحالية:** مجلد `docs/M1/`، و`docs/35-stage4-delivery-report.md`، و`README.md`، و`package.json`، و`.github/workflows/ci.yml`. هذه مهمة ليفهم التطورات المتقدمة والتعارضات التي يجب تسويتها.

## نص قصير تضعه قبل البرومبت في AI Studio

اقرأ ملف `404-found-platform-product-analysis-and-master-prompt.md` كاملًا، وافحص المستودع المتصل على آخر `main`، وافتح ملف المنهج PDF المرفق. لا تبدأ بتوليد كود عشوائي. ابدأ بتدقيق الحالة الحالية وإصلاح فشل CI، ثم قدّم Architecture/Stage Plan متوافقًا مع البرومبت. لا تتجاهل الميزات المنفذة، ولا تكررها، ولا تحذفها. الأولوية لجودة التعليم، استكمال المنهج، Advanced NLP، وبناء 404 Found AI بنظام BYOK لمفاتيح الطلاب.

---

# المراجع التقنية الأساسية للمساعد

هذه مراجع تصميم وتنفيذ وليست بديلًا عن اختبار التكامل في التطبيق:

- Google Gen AI SDK for JS/TS: https://googleapis.github.io/js-genai/
- Gemini API Getting Started: https://ai.google.dev/gemini-api/docs/get-started
- Google AI Studio Build secrets: https://ai.google.dev/gemini-api/docs/aistudio-build-mode
- Anthropic TypeScript SDK (browser disabled by default due to key exposure): https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript
- Anthropic browser-based authentication/CORS limitations: https://platform.claude.com/docs/en/manage-claude/authentication
- OpenAI Chat Completions API and streaming: https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

**لا تعتبر أي Provider مدعومًا لمجرد أن له API.** تحقق من صيغة الطلبات، streaming، CORS، headers، models، limits، ومخرجات الأخطاء، ثم اكتب adapter واختبارات خاصة به.
