import { Lesson } from '../types/academy';

export const AIB100_LESSONS: Record<string, Lesson> = {
  'aib-100-linux-files-terminal': {
    id: 'aib-100-l1',
    slug: 'aib-100-linux-files-terminal',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    title: {
      ar: 'الدرس ١: الطرفية ونظام الملفات والمسارات في Linux',
      en: 'Lesson 1: Terminal, Linux Filesystem & Path Navigation',
    },
    subtitle: {
      ar: 'تعلّم التنقل في خوادم Linux، التمييز بين المسارات المطلقة والنسبية، وتنظيم بنية خدمة AI بدون أخطاء مسارات.',
      en: 'Navigate Linux servers confidently, distinguish absolute vs. relative paths, and scaffold AI services without path bugs.',
    },
    estimatedMinutes: 16,
    verifiedSource: false,
    sourceRef: {
      ar: 'AIB-100 — الدرس ١ (مسودة متوافقة مع docs/02 و docs/03 — بانتظار التحقق من ملف PDF الرسمي)',
      en: 'AIB-100 — Lesson 1 (Draft aligned with docs/02 & docs/03 — pending official PDF verification)',
    },
    nextLessonSlug: 'aib-100-files-env-secrets',
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'b1-why',
        type: 'text',
        title: { ar: 'لماذا يبدأ مهندس الذكاء الاصطناعي من طرفية Linux؟', en: 'Why AI Backend Engineering Starts in the Linux Shell' },
        body: {
          ar: 'معظم خدمات FastAPI، حاويات Docker، وخوادم الاستدلال بالبطاقات الرسومية (GPU Inference) تعمل على Linux بدون واجهة رسومية. عندما يفشل تحميل ملف إعدادات أو وزن نموذج داخل الحاوية، فإن أسرع طريق لتشخيص السبب هو قراءة المسار الفعلي ومحتويات المجلد عبر الطرفية بدقة.',
          en: 'Almost all FastAPI AI services, Docker containers, and GPU inference nodes run on headless Linux. When a container fails to locate config files or model weights, your fastest diagnostic tool is inspecting exact paths and folder contents in the shell.',
        },
      },
      {
        id: 'b2-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم القابلة للقياس', en: 'Measurable Learning Outcomes' },
        items: [
          { ar: 'تحديد موقعك الفعلي باستخدام pwd وتمييز المسار المطلق (/) عن النسبي (.. و .).', en: 'Confirm your exact location with pwd and distinguish absolute (/) vs. relative (.. / .) paths.' },
          { ar: 'إظهار الملفات المخفية مثل .env.example و .gitignore عبر ls -la.', en: 'Reveal hidden dotfiles such as .env.example and .gitignore using ls -la.' },
          { ar: 'إنشاء بنية مجلدات متداخلة وملفات خدمة جديدة عبر mkdir -p و touch.', en: 'Scaffold nested AI service directories and files using mkdir -p and touch.' },
        ],
      },
      {
        id: 'b3-diagram',
        type: 'diagram',
        diagramId: 'linux-tree',
        title: { ar: 'تشريح شجرة الملفات لمشروع AI خلفي', en: 'Anatomy of an AI Backend Project Tree' },
        body: {
          ar: 'تبدأ كل المسارات المطلقة في Linux من الجذر / (Root). داخل مجلد المنزل /home/engineer ننظّم مشاريعنا بفصل الشيفرة (src/) عن الإعدادات (configs/) والخدمات (services/).',
          en: 'Every absolute path in Linux originates from root /. Inside /home/engineer, projects cleanly separate source code (src/) from configs (configs/) and workers (services/).',
        },
      },
      {
        id: 'b4-example',
        type: 'code',
        language: 'bash',
        title: { ar: 'مثال محلول مع التعليل الهندسي', en: 'Worked Example with Engineering Reasoning' },
        body: {
          ar: 'نبدأ دائماً بـ pwd للتأكد من مجلد العمل قبل إنشاء أي مجلدات. نمرّر -p إلى mkdir لإنشاء كل المجلدات الأبوية دفعة واحدة، ثم نتحقق بـ ls -la لإظهار الملفات المخفية.',
          en: 'Always verify your working directory with pwd before creating folders. Pass -p to mkdir to create missing parent folders safely, then inspect with ls -la to verify hidden dotfiles.',
        },
        code: `$ pwd
/home/engineer/ai-backend

$ mkdir -p services/rag-api/configs
$ touch services/rag-api/.env.example
$ ls -la services/rag-api
drwxr-xr-x  .
drwxr-xr-x  ..
-rw-r--r--  .env.example
drwxr-xr-x  configs`,
      },
      {
        id: 'b5-callout',
        type: 'callout',
        calloutTone: 'info',
        title: { ar: 'تذكير عملي: ماذا تعني النقطتان .. والنقطة .؟', en: 'Core Mental Model: . vs ..' },
        body: {
          ar: 'النقطة الواحدة (.) تشير إلى المجلد الحالي، بينما النقطتان (..) تشيران إلى المجلد الأب المباشر. أي مسار لا يبدأ بـ / أو ~ يُحسب نسبةً إلى ناتج pwd.',
          en: 'A single dot (.) means the current directory; double dots (..) mean the immediate parent directory. Any path not starting with / or ~ is resolved relative to pwd.',
        },
      },
      {
        id: 'b6-prediction',
        type: 'prediction',
        title: { ar: 'توقّع المخرجات قبل التشغيل', en: 'Predict the Output Before Reveal' },
        predictionConfig: {
          prompt: {
            ar: 'إذا كنت تقف الآن في المسار /home/engineer/ai-backend ونفّذت الأوامر التالية بالتسلسل، فما الناتج الذي سيطبعه pwd في النهاية؟',
            en: 'If your starting location is /home/engineer/ai-backend and you run these commands in sequence, what will pwd print at the end?',
          },
          snippet: `cd services/rag-api
cd ..
pwd`,
          options: [
            { ar: '/home/engineer/ai-backend/services/rag-api', en: '/home/engineer/ai-backend/services/rag-api' },
            { ar: '/home/engineer/ai-backend/services', en: '/home/engineer/ai-backend/services' },
            { ar: '/home/engineer/ai-backend', en: '/home/engineer/ai-backend' },
            { ar: '/home/engineer', en: '/home/engineer' },
          ],
          correctIndex: 1,
          hint: {
            ar: 'الأمر cd services/rag-api ينقلك مستويين للأسفل (services ثم rag-api)، بينما cd .. يصعد بك مستوى واحداً فقط.',
            en: 'cd services/rag-api descends two levels (services → rag-api), whereas cd .. climbs up only one level.',
          },
          explanation: {
            ar: 'الناتج هو /home/engineer/ai-backend/services لأنك نزلت مستويين ثم صعدت مستوى واحداً باستخدام ..',
            en: 'Correct: /home/engineer/ai-backend/services — you descended two levels and climbed back up one level with ..',
          },
        },
      },
      {
        id: 'b7-terminal',
        type: 'terminal_sim',
        title: { ar: 'التطبيق الموجه والتحدي العملي (محاكي Linux الآمن)', en: 'Guided Lab & Challenge (Safe Terminal)' },
        body: {
          ar: 'نفّذ المهمة داخل المحاكي الآمن: 1) شغّل ls -la لاستكشاف الملفات المخفية، 2) أنشئ المجلد services/agent-worker باستخدام mkdir -p، 3) أنشئ داخله الملف README.md.',
          en: 'Complete the task inside the virtual Linux sandbox: 1) run ls -la to inspect hidden dotfiles, 2) create services/agent-worker with mkdir -p, 3) create README.md inside it.',
        },
        terminalConfig: {
          exerciseId: 'ex-aib100-nav-tree',
          goal: {
            ar: 'تشغيل ls -la وإنشاء /home/engineer/ai-backend/services/agent-worker/README.md',
            en: 'Run ls -la and create /home/engineer/ai-backend/services/agent-worker/README.md',
          },
          requiredFiles: ['/home/engineer/ai-backend/services/agent-worker/README.md'],
          requiredCommands: ['ls -la'],
          hints: [
            { ar: 'شغّل أولاً: ls -la لرؤية ملفات البيئة المخفية مثل .env.example.', en: 'First run: ls -la to see hidden dotfiles like .env.example.' },
            { ar: 'ثم نفّذ: mkdir -p services/agent-worker && touch services/agent-worker/README.md (أو كل أمر في سطر).', en: 'Then run: mkdir -p services/agent-worker and touch services/agent-worker/README.md.' },
          ],
        },
      },
      {
        id: 'b8-misconceptions',
        type: 'misconceptions',
        title: { ar: 'أخطاء ومفاهيم شائعة يجب تجنبها', en: 'Common Mistakes & Misconceptions' },
        misconceptions: [
          {
            mistake: { ar: 'الظن أن الأمر ls يعرض موقعك الحالي أو كل الملفات.', en: 'Assuming ls prints your location or shows every file.' },
            correction: { ar: 'pwd يعرض موقعك، بينما ls -la ضروري لرؤية الملفات المخفية مثل .env و .gitignore.', en: 'pwd shows your path; ls -la is required to inspect hidden dotfiles such as .env and .gitignore.' },
          },
          {
            mistake: { ar: 'كتابة مسارات نسبية دون التحقق من WorkingDirectory في خدمات الإنتاج.', en: 'Using unanchored relative paths in production services.' },
            correction: { ar: 'إذا تغيّر مجلد بدء الخدمة في Docker أو systemd ستفشل المسارات النسبية في إيجاد النماذج.', en: 'If Docker or systemd changes WorkingDirectory, unanchored relative paths fail to find model weights or configs.' },
          },
        ],
      },
      {
        id: 'b9-quiz',
        type: 'quiz',
        title: { ar: 'نقطة التحقق (Quiz Checkpoint)', en: 'Lesson Checkpoint' },
        quizQuestionId: 'q-aib100-relative-absolute',
      },
      {
        id: 'b10-reflection',
        type: 'reflection',
        title: { ar: 'تأمل هندسي (Teach-back)', en: 'Engineering Reflection (Teach-back)' },
        body: {
          ar: 'اشرح بكلماتك في جملة واحدة: لماذا يجب فحص pwd و استخدام مسار أساسي مثل APP_ROOT عند تشغيل خدمات الذكاء الاصطناعي؟',
          en: 'In one sentence: why should production AI services verify pwd or anchor file lookups on APP_ROOT instead of loose relative paths?',
        },
      },
      {
        id: 'b11-project',
        type: 'project_link',
        title: { ar: 'الربط بالمشروع العملي (المحطة ١)', en: 'Connection to AIB-100 Project (Milestone 1)' },
        projectLinkConfig: {
          projectSlug: 'linux-ai-service-scaffold',
          milestoneId: 'ms-1',
          rationale: {
            ar: 'البنية التي طبّقتها الآن هي الأساس للمحطة الأولى في مشروع AIB-100: فصل src/ عن configs/ و services/. انتقل للدرس ٢ لإضافة إدارة ملفات البيئة والأمان.',
            en: 'The directory structure you built powers Milestone 1 of the AIB-100 project. Continue to Lesson 2 to learn safe .env configuration.',
          },
        },
      },
      {
        id: 'b12-source',
        type: 'source',
        title: { ar: 'مرجعية المحتوى وحالة التحقق', en: 'Content Source & Verification Status' },
        body: {
          ar: 'مبني على هيكل AIB-100 في docs/02 و docs/03. ملف PDF الرسمي غير مرفق بالمستودع بعد، لذا يبقى المحتوى موسومًا كمسودة لحين المطابقة النهائية.',
          en: 'Structured from AIB-100 specs in docs/02 and docs/03. Marked draft pending page-by-page verification against the owner-supplied PDF.',
        },
      },
    ],
  },

  'aib-100-files-env-secrets': {
    id: 'aib-100-l2',
    slug: 'aib-100-files-env-secrets',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    title: {
      ar: 'الدرس ٢: إدارة الملفات، متغيرات البيئة، وأمان .env',
      en: 'Lesson 2: File Inspection, Environment Variables & .env Hygiene',
    },
    subtitle: {
      ar: 'كيف تقرأ وتكتب ملفات الإعداد بأمان، وتفصل الأسرار عن الشيفرة عبر .env.example و export.',
      en: 'Read and write config files safely, export shell runtime variables, and isolate secrets from Git.',
    },
    estimatedMinutes: 16,
    verifiedSource: false,
    sourceRef: {
      ar: 'AIB-100 — الدرس ٢ (مسودة متوافقة مع docs/02 و docs/16 — بانتظار التحقق من PDF الرسمي)',
      en: 'AIB-100 — Lesson 2 (Draft aligned with docs/02 & docs/16 — pending official PDF verification)',
    },
    nextLessonSlug: 'aib-100-permissions-pipes-logs',
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l2-why',
        type: 'text',
        title: { ar: 'لماذا تفشل معظم مشاريع المبتدئين عند النشر بسبب الأسرار؟', en: 'Why Secret Leaks & Missing Env Vars Break Early Deployments' },
        body: {
          ar: 'في هندسة خدمات الذكاء الاصطناعي، نمرّر مفاتيح النماذج وإعدادات المنافذ عبر متغيرات البيئة (Environment Variables) وملف .env محلي بدلاً من كتابتها داخل ملفات Python. هذا يفصل الكود القابل للمشاركة عن أسرار التشغيل.',
          en: 'In AI backend engineering, model keys and server ports are injected via environment variables or a local .env file rather than hardcoded in Python. This separates shareable source code from sensitive runtime secrets.',
        },
      },
      {
        id: 'l2-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Measurable Learning Outcomes' },
        items: [
          { ar: 'فحص ملفات الإعداد والقوالب عبر cat دون تعديلها.', en: 'Inspect config files and templates non-destructively using cat.' },
          { ar: 'التمييز الصارم بين .env.example (يُرفع لـ Git) و .env (يُستبعد عبر .gitignore).', en: 'Strictly distinguish .env.example (committed) from .env (excluded via .gitignore).' },
          { ar: 'ضبط متغيرات البيئة المؤقتة للجلسة عبر export وقراءتها عبر env و echo $VAR.', en: 'Export session runtime variables via export and verify them with env and echo $VAR.' },
        ],
      },
      {
        id: 'l2-diagram',
        type: 'diagram',
        diagramId: 'env-flow',
        title: { ar: 'تدفق الإعدادات من .env.example إلى خدمة FastAPI', en: 'Configuration Flow: .env.example to FastAPI Runtime' },
        body: {
          ar: 'يوضح المخطط كيف يقرأ المطور القالب .env.example، ينشئ .env محلياً، ويحمي المستودع عبر .gitignore بينما تقرأ الخدمة المتغيرات من البيئة.',
          en: 'The diagram shows how developers read .env.example, populate a local .env ignored by Git, and pass variables into the FastAPI runtime.',
        },
      },
      {
        id: 'l2-example',
        type: 'code',
        language: 'bash',
        title: { ar: 'مثال عملي: التحقق من .gitignore وإنشاء .env', en: 'Worked Example: Verifying .gitignore & Creating .env' },
        body: {
          ar: 'نقرأ القالب وملف .gitignore أولاً، ثم نكتب الإعداد في .env عبر إعادة التوجيه (>) أو نصدّر المتغير مباشرة للجلسة الحالية.',
          en: 'Inspect the template and .gitignore first, then write local settings to .env with safe redirection or export directly to the shell session.',
        },
        code: `$ cat .env.example
APP_ENV=development
MODEL_PORT=8000

$ cat .gitignore
.env

$ echo "MODEL_PORT=8080" > .env
$ export MODEL_PORT=8080
$ echo $MODEL_PORT
8080`,
      },
      {
        id: 'l2-callout',
        type: 'callout',
        calloutTone: 'warning',
        title: { ar: 'تحذير أمني: الفرق بين > و >> عند الكتابة في الملفات', en: 'Safety Warning: > Overwrites vs >> Appends' },
        body: {
          ar: 'الرمز > يستبدل محتوى الملف بالكامل، بينما >> يضيف سطراً جديداً في نهايته دون مسح السطور السابقة. تحقّق دائماً بـ cat بعد الكتابة.',
          en: 'Single > overwrites the entire file content, whereas >> appends a new line at the end. Always verify with cat afterwards.',
        },
      },
      {
        id: 'l2-predict',
        type: 'prediction',
        title: { ar: 'توقّع مخرجات متغيرات البيئة', en: 'Predict Environment Variable Resolution' },
        predictionConfig: {
          prompt: {
            ar: 'افترض أن MODEL_PORT غير مضبوط مسبقاً. ماذا سيطبع الأمر الأخير في هذا التسلسل؟',
            en: 'Assume MODEL_PORT is initially unset. What will the final command print?',
          },
          snippet: `export MODEL_PORT=8080
echo "MODEL_PORT=9000" > .env
echo $MODEL_PORT`,
          options: [
            { ar: '9000 (لأن ملف .env يغيّر متغير الـ shell تلقائياً)', en: '9000 (because writing .env auto-updates shell vars)' },
            { ar: '8080 (لأن كتابة ملف .env لا تُحمّله تلقائياً في بيئة الـ shell)', en: '8080 (because writing .env does not auto-export into shell env)' },
            { ar: 'فارغ (سيتم مسح المتغير)', en: 'Empty (the variable gets cleared)' },
            { ar: 'MODEL_PORT=9000', en: 'MODEL_PORT=9000' },
          ],
          correctIndex: 1,
          hint: {
            ar: 'تعديل ملف نصي اسمه .env على القرص لا يغير ذاكرة جلسة الطرفية ما لم تقم بتحميله أو استخدام export.',
            en: 'Writing a text file on disk does not mutate active shell environment memory unless exported or loaded.',
          },
          explanation: {
            ar: 'سيطبع 8080 لأن export MODEL_PORT=8080 ضبط قيمة الجلسة، بينما كتابة ملف .env تحفظ النص على القرص فقط إلى أن يقرأه التطبيق أو سكربت التحميل.',
            en: 'It prints 8080 because export set the shell memory variable, while writing .env only persists text on disk until loaded.',
          },
        },
      },
      {
        id: 'l2-terminal',
        type: 'terminal_sim',
        title: { ar: 'تمرين عملي: تهيئة .env وضبط المتغير البيئي', en: 'Hands-on Exercise: Configure .env & Export Runtime Var' },
        body: {
          ar: 'في المحاكي: 1) اقرأ .env.example، 2) أنشئ .env وفيه MODEL_PORT=8080، 3) نفّذ export MODEL_PORT=8080.',
          en: 'In the sandbox: 1) read .env.example, 2) create .env containing MODEL_PORT=8080, 3) run export MODEL_PORT=8080.',
        },
        terminalConfig: {
          exerciseId: 'ex-aib100-env-config',
          goal: {
            ar: 'وجود MODEL_PORT=8080 داخل .env وضبط export MODEL_PORT=8080 في البيئة',
            en: '.env contains MODEL_PORT=8080 and shell variable MODEL_PORT equals 8080',
          },
          hints: [
            { ar: 'نفّذ: echo "MODEL_PORT=8080" > .env', en: 'Run: echo "MODEL_PORT=8080" > .env' },
            { ar: 'ثم نفّذ: export MODEL_PORT=8080 (وتأكد بـ echo $MODEL_PORT).', en: 'Then run: export MODEL_PORT=8080 (verify with echo $MODEL_PORT).' },
          ],
        },
      },
      {
        id: 'l2-misconceptions',
        type: 'misconceptions',
        title: { ar: 'أخطاء شائعة في إدارة ملفات البيئة', en: 'Common Mistakes with Env Configs' },
        misconceptions: [
          {
            mistake: { ar: 'وضع مفاتيح API حقيقية داخل .env.example أو الكود للاختبار السريع.', en: 'Putting real API keys inside .env.example or Python files for quick testing.' },
            correction: { ar: 'بمجرد رفع المفتاح لـ GitHub يصبح مكشوفاً في السجل؛ استبدله فوراً واحصره في .env المستبعد.', en: 'Once pushed to GitHub, a key is exposed in commit history; rotate it and keep secrets in ignored .env.' },
          },
          {
            mistake: { ar: 'ترك مسافات حول علامة المساواة مثل export MODEL_PORT = 8080.', en: 'Adding spaces around = in bash such as export MODEL_PORT = 8080.' },
            correction: { ar: 'في Bash يجب عدم وضع مسافات حول = عند تعريف المتغيرات: export MODEL_PORT=8080.', en: 'In Bash, variable assignment must have zero spaces around =: export MODEL_PORT=8080.' },
          },
        ],
      },
      {
        id: 'l2-quiz',
        type: 'quiz',
        title: { ar: 'نقطة التحقق: أمان الإعدادات والمتغيرات', en: 'Checkpoint: Env Hygiene & Export' },
        quizQuestionId: 'q-aib100-env-hygiene',
      },
      {
        id: 'l2-reflection',
        type: 'reflection',
        title: { ar: 'تأمل هندسي', en: 'Engineering Reflection' },
        body: {
          ar: 'ماذا سيحدث إذا نسي مطور إضافة .env إلى .gitignore؟ وما البديل الصحيح لمشاركة أسماء المتغيرات مع الفريق؟',
          en: 'What happens if a developer forgets to add .env to .gitignore, and how should required config keys be shared safely?',
        },
      },
      {
        id: 'l2-project',
        type: 'project_link',
        title: { ar: 'الربط بالمشروع العملي (المحطة ٢)', en: 'Connection to AIB-100 Project (Milestone 2)' },
        projectLinkConfig: {
          projectSlug: 'linux-ai-service-scaffold',
          milestoneId: 'ms-2',
          rationale: {
            ar: 'المحطة الثانية في المشروع تطلب إعداد .env.example و .gitignore بصورة سليمة دون تسريب أي أسرار.',
            en: 'Milestone 2 requires a clean .env.example template and .gitignore policy with zero leaked secrets.',
          },
        },
      },
      {
        id: 'l2-source',
        type: 'source',
        title: { ar: 'مرجعية المحتوى وحالة التحقق', en: 'Content Source & Verification Status' },
        body: {
          ar: 'مسودة تعليمية متوافقة مع docs/02 و docs/16 — بانتظار مطابقة صفحات ملف PDF الرسمي للمنهج.',
          en: 'Draft curriculum unit aligned with docs/02 and docs/16 — pending official syllabus PDF verification.',
        },
      },
    ],
  },

  'aib-100-permissions-pipes-logs': {
    id: 'aib-100-l3',
    slug: 'aib-100-permissions-pipes-logs',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    title: {
      ar: 'الدرس ٣: الأذونات، الأنابيب (Pipes)، وتحليل سجلات الخدمات',
      en: 'Lesson 3: Linux Permissions, Pipes & Log Inspection',
    },
    subtitle: {
      ar: 'اقرأ رموز الصلاحيات في Linux، احمِ ملفات الأسرار بـ chmod، واستخرج الأخطاء من السجلات عبر grep و wc.',
      en: 'Read Linux rwx permission bits, lock down secrets with chmod, and filter service logs via pipes.',
    },
    estimatedMinutes: 16,
    verifiedSource: false,
    sourceRef: {
      ar: 'AIB-100 — الدرس ٣ (مسودة متوافقة مع docs/02 — بانتظار التحقق من PDF الرسمي)',
      en: 'AIB-100 — Lesson 3 (Draft aligned with docs/02 — pending official PDF verification)',
    },
    nextLessonSlug: 'aib-100-processes-troubleshooting',
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l3-why',
        type: 'text',
        title: { ar: 'لماذا تمنع Linux أحياناً تشغيل سكربت أو تكشف ملف أسرار؟', en: 'Why Permissions & Log Filtering Matter in Production' },
        body: {
          ar: 'على خوادم الإنتاج، خطأ Permission denied أو تسرب ملف .env مفتوح للجميع يحدثان بسبب صلاحيات غير مضبوطة. في المقابل، عندما يمتلئ سجل الخادم بآلاف الأسطر، تمنحك الأنابيب (Pipes) قدرة فورية على عزل سطور ERROR في ثوانٍ.',
          en: 'On production servers, Permission denied errors and overly permissive secret files both stem from misconfigured modes. Meanwhile, when logs grow to thousands of lines, pipes let you isolate ERROR events in seconds.',
        },
      },
      {
        id: 'l3-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Measurable Learning Outcomes' },
        items: [
          { ar: 'تفسير خانات الصلاحيات في مخرجات ls -la للمالك والمجموعة والبقية (rwx).', en: 'Interpret Owner, Group, and Other permission bits (rwx) in ls -la.' },
          { ar: 'تطبيق chmod 600 لحماية الأسرار و chmod +x لجعل سكربتات التشغيل قابلة للتنفيذ.', en: 'Apply chmod 600 to protect secrets and chmod +x for startup scripts.' },
          { ar: 'تصفية السجلات وعدّ النتائج بدمج cat و tail و grep و wc -l عبر الأنبوب |.', en: 'Filter and count log lines by chaining cat, tail, grep, and wc -l with pipes.' },
        ],
      },
      {
        id: 'l3-diagram',
        type: 'diagram',
        diagramId: 'permissions-pipes',
        title: { ar: 'تفكيك الصلاحيات الرقمية وتدفق الأنابيب', en: 'Permission Octal Breakdown & Pipe Stream' },
        body: {
          ar: 'كل خانة في الصلاحية الثلاثية (مثل 600 أو 755) تمثل مجموع: القراءة (4) + الكتابة (2) + التنفيذ (1). والأنبوب | يمرر ناتج أمر كمدخل للأمر التالي.',
          en: 'Each octal digit (e.g. 600 or 755) sums Read (4) + Write (2) + Execute (1), while | streams stdout into the next command.',
        },
      },
      {
        id: 'l3-example',
        type: 'code',
        language: 'bash',
        title: { ar: 'مثال عملي: قفل .env وتحليل سجل الأخطاء', en: 'Worked Example: Securing .env & Filtering Logs' },
        body: {
          ar: 'لاحظ كيف نحصر ملف .env على المالك فقط بـ 600 (-rw-------)، ونمنح scripts/start.sh حق التنفيذ (+x)، ثم نعدّ أسطر الأخطاء.',
          en: 'Notice how chmod 600 locks .env to owner-only (-rw-------), +x enables script execution, and piped grep + wc counts errors.',
        },
        code: `$ chmod 600 .env
$ chmod +x scripts/start.sh
$ ls -la .env
-rw-------  .env

$ cat logs/api.log | grep ERROR | wc -l
2`,
      },
      {
        id: 'l3-callout',
        type: 'callout',
        calloutTone: 'warning',
        title: { ar: 'قاعدة أمان: لا تستخدم chmod 777 أبداً كحل سريع', en: 'Security Rule: Never Use chmod 777 as a Quick Fix' },
        body: {
          ar: 'منح الصلاحية 777 يعني السماح لأي مستخدم أو عملية على النظام بقراءة وتعديل وتنفيذ الملف. استخدم دائماً أقل صلاحية لازمة (Least Privilege).',
          en: 'Mode 777 grants read, write, and execute permissions to every user on the system. Always enforce Least Privilege (e.g., 600 or 755).',
        },
      },
      {
        id: 'l3-predict',
        type: 'prediction',
        title: { ar: 'توقّع مخرجات الصلاحيات والأنابيب', en: 'Predict Permission & Pipe Output' },
        predictionConfig: {
          prompt: {
            ar: 'إذا كان ملف logs/api.log يحتوي سطرين فيهما ERROR وسطرين فيهما INFO وسطر WARN، ماذا يطبع الأمر التالي؟',
            en: 'Given logs/api.log contains 2 ERROR lines, 2 INFO lines, and 1 WARN line, what does this pipeline output?',
          },
          snippet: `cat logs/api.log | grep ERROR | wc -l`,
          options: [
            { ar: '5 (مجموع كل أسطر الملف)', en: '5 (total lines in the file)' },
            { ar: '2 (عدد الأسطر المطابقة لكلمة ERROR فقط)', en: '2 (count of lines matching ERROR)' },
            { ar: 'يطبع نص الأخطاء بالكامل بدون رقم', en: 'Prints the full error text with no number' },
            { ar: 'خطأ في الصيغة لأن grep لا يقبل أنبوباً', en: 'Syntax error because grep cannot accept piped input' },
          ],
          correctIndex: 1,
          hint: {
            ar: 'grep ERROR يصفّي السطور أولاً فيبقي سطرين فقط، ثم يستقبل wc -l هذين السطرين ليعدّهما.',
            en: 'grep ERROR filters the stream down to 2 lines first, then wc -l counts those 2 lines.',
          },
          explanation: {
            ar: 'الناتج هو 2. كل مرحلة في الأنبوب تعالج مخرجات المرحلة السابقة خطوة بخطوة.',
            en: 'Output is 2. Each stage in a Unix pipeline transforms the output stream of the preceding command.',
          },
        },
      },
      {
        id: 'l3-terminal',
        type: 'terminal_sim',
        title: { ar: 'تمرين عملي: إصلاح الصلاحيات وتصفية السجل', en: 'Hands-on Exercise: Repair Modes & Filter Logs' },
        body: {
          ar: 'نفّذ المطلوب: 1) ابحث عن الأخطاء بـ cat logs/api.log | grep ERROR، 2) اضبط chmod 600 .env، 3) امنح scripts/start.sh صلاحية +x.',
          en: 'Execute: 1) filter errors via cat logs/api.log | grep ERROR, 2) set chmod 600 .env, 3) set chmod +x scripts/start.sh.',
        },
        terminalConfig: {
          exerciseId: 'ex-aib100-logs-perms',
          goal: {
            ar: 'تشغيل grep ERROR وتعديل صلاحية .env إلى 600 و scripts/start.sh إلى 755',
            en: 'Run grep ERROR, set .env mode to 600, and set scripts/start.sh mode to 755',
          },
          hints: [
            { ar: 'ابدأ بتصفية السجل: cat logs/api.log | grep ERROR', en: 'Filter logs first: cat logs/api.log | grep ERROR' },
            { ar: 'ثم: chmod 600 .env و chmod +x scripts/start.sh', en: 'Then run: chmod 600 .env and chmod +x scripts/start.sh' },
          ],
        },
      },
      {
        id: 'l3-misconceptions',
        type: 'misconceptions',
        title: { ar: 'أخطاء شائعة في الصلاحيات والأنابيب', en: 'Common Misconceptions' },
        misconceptions: [
          {
            mistake: { ar: 'منح ملفات الإعداد النصية (.env أو .yaml) صلاحية +x.', en: 'Adding +x executable bit to passive config files like .env or .yaml.' },
            correction: { ar: 'ملفات الإعداد تُقرأ ولا تُنفّذ؛ امنحها 600 أو 644، واحصر +x في السكربتات القابلة للتشغيل.', en: 'Config files are data, not executables—use 600/644 for configs and reserve +x for runnable scripts.' },
          },
        ],
      },
      {
        id: 'l3-quiz',
        type: 'quiz',
        title: { ar: 'نقطة التحقق: الصلاحيات', en: 'Checkpoint: Least-Privilege Permissions' },
        quizQuestionId: 'q-aib100-chmod-secrets',
      },
      {
        id: 'l3-reflection',
        type: 'reflection',
        title: { ar: 'تأمل هندسي', en: 'Engineering Reflection' },
        body: {
          ar: 'لماذا نفضّل الجمع بين tail و grep بدلاً من طباعة كامل ملف سجل بحجم 500MB عبر cat؟',
          en: 'Why is combining tail and grep safer and faster on production servers than dumping a 500MB log with raw cat?',
        },
      },
      {
        id: 'l3-project',
        type: 'project_link',
        title: { ar: 'الربط بالمشروع العملي (المحطة ٣)', en: 'Connection to AIB-100 Project (Milestone 3)' },
        projectLinkConfig: {
          projectSlug: 'linux-ai-service-scaffold',
          milestoneId: 'ms-3',
          rationale: {
            ar: 'المحطة الثالثة تطلب التحقق من صلاحيات .env (600) وقابلية تنفيذ scripts/start.sh.',
            en: 'Milestone 3 verifies least-privilege modes on .env (600) and executable status on scripts/start.sh.',
          },
        },
      },
      {
        id: 'l3-source',
        type: 'source',
        title: { ar: 'مرجعية المحتوى وحالة التحقق', en: 'Content Source & Verification Status' },
        body: {
          ar: 'مسودة متوافقة مع docs/02 (تشخيص الصلاحيات والطرفية) — بانتظار المراجعة أمام PDF المنهج الرسمي.',
          en: 'Draft aligned with docs/02 (permissions & debugging) — pending official PDF verification.',
        },
      },
    ],
  },

  'aib-100-processes-troubleshooting': {
    id: 'aib-100-l4',
    slug: 'aib-100-processes-troubleshooting',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    title: {
      ar: 'الدرس ٤: العمليات، رموز الخروج، وتشخيص أعطال الخدمات',
      en: 'Lesson 4: Processes, Exit Codes & Service Troubleshooting',
    },
    subtitle: {
      ar: 'ادمج كل مهارات AIB-100 لتتبع العمليات الجارية، قراءة رموز الخروج، وإصلاح فشل إقلاع خدمة FastAPI خطوة بخطوة.',
      en: 'Combine all AIB-100 skills to inspect running processes, interpret exit codes, and debug a failing FastAPI service.',
    },
    estimatedMinutes: 17,
    verifiedSource: false,
    sourceRef: {
      ar: 'AIB-100 — الدرس ٤ (مسودة متوافقة مع docs/02 — بانتظار التحقق من PDF الرسمي)',
      en: 'AIB-100 — Lesson 4 (Draft aligned with docs/02 — pending official PDF verification)',
    },
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l4-why',
        type: 'text',
        title: { ar: 'من حفظ الأوامر إلى التشخيص المنهجي للأعطال', en: 'From Memorizing Commands to Systematic Debugging' },
        body: {
          ar: 'في بيئة الإنتاج، لن يسألك أحد "ما هو أمر عرض المجلد؟"، بل ستتوقف خدمة الذكاء الاصطناعي أو يفشل خط CI وعليك تشخيص السبب بدليل واضح: هل المسار خاطئ؟ هل الصلاحية مرفوضة؟ أم أن متغير البيئة ناقص؟',
          en: 'In production, no one quizzes you on isolated flags—an AI service crashes or CI fails, and you must isolate the root cause from evidence: bad CWD, denied permissions, or missing environment variables.',
        },
      },
      {
        id: 'l4-outcome',
        type: 'outcome',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Measurable Learning Outcomes' },
        items: [
          { ar: 'فحص العمليات النشطة والمتوقفة عبر ps وتحديد رقم العملية (PID).', en: 'Inspect active and exited worker processes using ps and identify PIDs.' },
          { ar: 'التمييز بين رمز النجاح القياسي (0) ورموز الفشل غير الصفرية (مثل 1).', en: 'Distinguish standard exit code 0 (success) from non-zero failure codes.' },
          { ar: 'تطبيق حلقة التشخيص المنهجية لإصلاح عطل مركّب (صلاحية + متغير بيئة).', en: 'Execute a structured debugging loop to repair a multi-cause startup failure.' },
        ],
      },
      {
        id: 'l4-diagram',
        type: 'diagram',
        diagramId: 'service-debug',
        title: { ar: 'خريطة تشخيص عطل خدمة AI على Linux', en: 'Linux AI Service Troubleshooting Loop' },
        body: {
          ar: 'تسلسل التشخيص الآمن يبدأ بفحص الموقع والملفات ثم العمليات ثم السجلات وأخيراً تطبيق الإصلاح المحدد.',
          en: 'Evidence-driven triage moves sequentially from path/files → processes → logs → targeted fix.',
        },
      },
      {
        id: 'l4-example',
        type: 'code',
        language: 'bash',
        title: { ar: 'مثال عملي: تتبع فشل healthcheck وإصلاحه', en: 'Worked Example: Tracing a Healthcheck Failure' },
        body: {
          ar: 'نرى عبر ps أن سكربت healthcheck توقف برمز 1، ثم تكشف tail السبب في السجل قبل أن نطبّق أي تعديل.',
          en: 'ps reveals the healthcheck script exited with code 1; tail exposes the exact failure messages before applying the repair.',
        },
        code: `$ ps
PID   USER      STATUS   CMD
101   engineer  running  python3 -m uvicorn src.main:app --host 0.0.0.0 --port 8000
129   engineer  stopped  bash scripts/healthcheck.sh (exit 1)

$ tail -n 3 logs/api.log
2026-11-27T08:02:09Z ERROR Missing MODEL_API_KEY in environment
2026-11-27T08:02:10Z ERROR Permission denied reading .env (mode 000)`,
      },
      {
        id: 'l4-predict',
        type: 'prediction',
        title: { ar: 'توقّع نتيجة محاولة قراءة ملف بصلاحية 000', en: 'Predict Behavior on a Mode 000 File' },
        predictionConfig: {
          prompt: {
            ar: 'ملف .env موجود فعلاً لكن صلاحيته 000 (----------). ماذا يحدث عند تنفيذ cat .env بحساب engineer؟',
            en: 'A .env file exists on disk with mode 000 (----------). What happens when user engineer runs cat .env?',
          },
          snippet: `ls -la .env
----------  .env
cat .env`,
          options: [
            { ar: 'يطبع محتوى الملف لأن engineer هو المالك', en: 'Prints the contents because engineer owns the file' },
            { ar: 'يرجع رسالة خطأ Permission denied ورمز خروج غير صفري', en: 'Fails with Permission denied and a non-zero exit code' },
            { ar: 'يحذف الملف تلقائياً', en: 'Deletes the file automatically' },
            { ar: 'يفتح الملف للتعديل', en: 'Opens an interactive editor' },
          ],
          correctIndex: 1,
          hint: {
            ar: 'عندما تكون خانة المالك 0 (---)، يُمنع حتى المالك من القراءة إلى أن يعيد ضبط الصلاحية بـ chmod.',
            en: 'When the owner digit is 0 (---), even the owner lacks read permission until chmod restores it.',
          },
          explanation: {
            ar: 'يرجع النظام Permission denied لأن بت القراءة (r) غير مفعّل للمالك. الحل الصحيح هو chmod 600 .env وليس 777.',
            en: 'The kernel denies the read with Permission denied because the owner read bit is off. Fix it safely with chmod 600 .env.',
          },
        },
      },
      {
        id: 'l4-terminal',
        type: 'terminal_sim',
        title: { ar: 'تحدي مستقل: أصلح خدمة الإقلاع المعطّلة', en: 'Independent Challenge: Repair the Broken Startup' },
        body: {
          ar: 'في هذا السيناريو، ملف .env مغلق بصلاحية 000 ومتغير MODEL_API_KEY مفقود. افحص العمليات بـ ps، راجع السجل، أصلح .env إلى 600، وصدّر MODEL_API_KEY=local-dev-key.',
          en: 'In this broken workspace, .env is locked at mode 000 and MODEL_API_KEY is unset. Inspect ps, check logs, restore .env to mode 600, and export MODEL_API_KEY=local-dev-key.',
        },
        terminalConfig: {
          exerciseId: 'ex-aib100-debug-crash',
          goal: {
            ar: 'فحص ps، إصلاح صلاحية .env إلى 600، وضبط MODEL_API_KEY=local-dev-key',
            en: 'Inspect ps, restore .env to mode 600, and export MODEL_API_KEY=local-dev-key',
          },
          hints: [
            { ar: 'ابدأ بفحص الأدلة: ps ثم tail -n 3 logs/api.log', en: 'Inspect evidence first: ps then tail -n 3 logs/api.log' },
            { ar: 'الإصلاح: chmod 600 .env ثم export MODEL_API_KEY=local-dev-key', en: 'Repair: chmod 600 .env then export MODEL_API_KEY=local-dev-key' },
          ],
        },
      },
      {
        id: 'l4-misconceptions',
        type: 'misconceptions',
        title: { ar: 'أخطاء شائعة عند تشخيص الأعطال', en: 'Common Troubleshooting Pitfalls' },
        misconceptions: [
          {
            mistake: { ar: 'افتراض أن exit code 1 يعني "عملية واحدة تعمل بنجاح".', en: 'Thinking exit code 1 means "one service succeeded".' },
            correction: { ar: 'في Linux، رمز النجاح الوحيد هو 0؛ وأي قيمة غير صفرية تعني حدوث خطأ.', en: 'In POSIX/Linux, 0 is the only success exit code; any non-zero code signals failure.' },
          },
        ],
      },
      {
        id: 'l4-quiz',
        type: 'quiz',
        title: { ar: 'نقطة التحقق الختامية (تقييم ذاتي بالمعيار)', en: 'Capstone Check (Self-Assessment Rubric)' },
        quizQuestionId: 'q-aib100-teachback-env',
      },
      {
        id: 'l4-reflection',
        type: 'reflection',
        title: { ar: 'التأمل الختامي لمقرر AIB-100', en: 'AIB-100 Final Teach-Back Reflection' },
        body: {
          ar: 'رتّب في جملتين خطتك الشخصية عند مواجهة أي خطأ في خادم Linux مستقبلاً (من أين تبدأ وبماذا تتحقق؟).',
          en: 'Summarize in two sentences your personal checklist when an AI service fails on Linux tomorrow.',
        },
      },
      {
        id: 'l4-project',
        type: 'project_link',
        title: { ar: 'الانتقال لمشروع AIB-100 الكامل', en: 'Launch Full AIB-100 Project (Milestone 4)' },
        projectLinkConfig: {
          projectSlug: 'linux-ai-service-scaffold',
          milestoneId: 'ms-4',
          rationale: {
            ar: 'أنت الآن جاهز لإكمال كل محطات مشروع تأسيس بيئة خدمة AI الخلفية وتوثيق الأدلة والتحقق من معايير القبول.',
            en: 'You are ready to complete all 4 milestones of the AIB-100 service scaffold project and log your evidence.',
          },
        },
      },
      {
        id: 'l4-source',
        type: 'source',
        title: { ar: 'مرجعية المحتوى وحالة التحقق', en: 'Content Source & Verification Status' },
        body: {
          ar: 'مبني على هيكل AIB-100 في docs/02 و docs/03. ملف PDF المنهج غير متوفر في المستودع بعد، لذا يبقى موسومًا كمسودة لحين المراجعة الرسمية.',
          en: 'Built from AIB-100 specs in docs/02 and docs/03. Remains flagged draft until verified against the official curriculum PDF.',
        },
      },
    ],
  },
};
