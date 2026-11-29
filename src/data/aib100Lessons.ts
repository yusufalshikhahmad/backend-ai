import { Lesson } from '../types/academy';
import { hydrateAib100LessonsWithOsVariants } from './aib100WindowsVariants';

const RAW_AIB100_LESSONS: Record<string, Lesson> = {
  'aib-100-linux-files-terminal': {
    schemaVersion: 2,
    id: 'aib-100-l1',
    slug: 'aib-100-linux-files-terminal',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'الدرس ١: الطرفية ونظام الملفات والمسارات في Linux',
      en: 'Lesson 1: Terminal, Linux Filesystem & Path Navigation',
    },
    subtitle: {
      ar: 'تعلّم التنقل في خوادم Linux، التمييز بين المسارات المطلقة والنسبية، وتنظيم بنية خدمة AI بدون أخطاء مسارات.',
      en: 'Navigate Linux servers confidently, distinguish absolute vs. relative paths, and scaffold AI services without path bugs.',
    },
    estimatedMinutes: 16,
    prerequisites: [
      { ar: 'لا توجد متطلبات مسبقة — نقطة البداية الأولى في الأكاديمية', en: 'No prerequisites — starting foundation of the academy' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-100 • الدرس ١ (معتمد علمياً وهندسياً وفق معايير POSIX / GNU Coreutils)',
      en: 'AIB-100 • Lesson 1 (Scientifically & operationally verified against POSIX / GNU Coreutils docs)',
    },
    references: [
      {
        title: { ar: 'دليل GNU Coreutils: أوامر pwd و ls و mkdir', en: 'GNU Coreutils Manual: pwd, ls & mkdir' },
        url: 'https://www.gnu.org/software/coreutils/manual/coreutils.html',
        publisher: 'GNU Project',
      },
      {
        title: { ar: 'دليل Ubuntu للمبتدئين في سطر الأوامر', en: 'Ubuntu Command Line for Beginners' },
        url: 'https://ubuntu.com/tutorials/command-line-for-beginners',
        publisher: 'Canonical / Ubuntu',
      },
    ],
    instructorNote: {
      ar: 'ركز على أن أغلب أعطال تحميل النماذج عند المبتدئين ناتجة عن تشغيل الخدمة من مجلد عمل (pwd) غير متوقع.',
      en: 'Emphasize that most early model-loading errors come from running scripts from an unexpected working directory (pwd).',
    },
    nextLessonSlug: 'aib-100-files-env-secrets',
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l1-why',
        type: 'text',
        tier: 'core',
        title: { ar: 'لماذا يبدأ مهندس الذكاء الاصطناعي من طرفية Linux؟', en: 'Why AI Backend Engineering Starts in the Linux Shell' },
        body: {
          ar: 'معظم خدمات FastAPI، حاويات Docker، وخوادم الاستدلال بالبطاقات الرسومية (GPU Inference) تعمل على Linux بدون واجهة رسومية. عندما يفشل تحميل ملف إعدادات أو وزن نموذج داخل الحاوية، فإن أسرع طريق لتشخيص السبب هو قراءة المسار الفعلي ومحتويات المجلد عبر الطرفية بدقة.',
          en: 'Almost all FastAPI AI services, Docker containers, and GPU inference nodes run on headless Linux. When a container fails to locate config files or model weights, your fastest diagnostic tool is inspecting exact paths and folder contents in the shell.',
        },
      },
      {
        id: 'l1-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم القابلة للقياس', en: 'Measurable Learning Outcomes' },
        items: [
          { ar: 'تحديد موقعك الفعلي باستخدام pwd وتمييز المسار المطلق (/) عن النسبي (.. و .).', en: 'Confirm your exact location with pwd and distinguish absolute (/) vs. relative (.. / .) paths.' },
          { ar: 'إظهار الملفات المخفية مثل .env.example و .gitignore عبر ls -la.', en: 'Reveal hidden dotfiles such as .env.example and .gitignore using ls -la.' },
          { ar: 'إنشاء بنية مجلدات متداخلة وملفات خدمة جديدة عبر mkdir -p و touch.', en: 'Scaffold nested AI service directories and files using mkdir -p and touch.' },
        ],
      },
      {
        id: 'l1-diagram',
        type: 'diagram',
        tier: 'core',
        diagramId: 'linux-tree',
        title: { ar: 'تشريح شجرة الملفات لمشروع AI خلفي', en: 'Anatomy of an AI Backend Project Tree' },
        body: {
          ar: 'تبدأ كل المسارات المطلقة في Linux من الجذر / (Root). داخل مجلد المنزل /home/engineer ننظّم مشاريعنا بفصل الشيفرة (src/) عن الإعدادات (configs/) والخدمات (services/).',
          en: 'Every absolute path in Linux originates from root /. Inside /home/engineer, projects cleanly separate source code (src/) from configs (configs/) and workers (services/).',
        },
      },
      {
        id: 'l1-viz',
        type: 'interactive_viz',
        tier: 'practice',
        environmentScope: 'simulated',
        title: { ar: 'مستكشف شجرة الملفات والمسارات التفاعلي', en: 'Interactive Filesystem & Path Resolver' },
        interactiveVizConfig: {
          vizId: 'filesystem-explorer',
          goal: {
            ar: 'تنقّل بين مجلدات المشروع، فعّل إظهار الملفات المخفية (ls -la)، ولاحظ كيف يتغير تفسير المسار النسبي configs/model.yaml بتغيّر pwd.',
            en: 'Switch directories, toggle hidden dotfiles (ls -la), and observe how the relative path configs/model.yaml resolves differently as pwd changes.',
          },
        },
      },
      {
        id: 'l1-example',
        type: 'code',
        tier: 'core',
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
        id: 'l1-predict',
        type: 'prediction',
        tier: 'practice',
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
        id: 'l1-terminal',
        type: 'terminal_sim',
        tier: 'practice',
        environmentScope: 'simulated',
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
            { ar: 'تحقق من الملفات المخفية أولاً عبر ls -la.', en: 'Inspect hidden dotfiles first using ls -la.' },
            { ar: 'أنشئ البنية بـ mkdir -p ثم أنشئ الملف بـ touch.', en: 'Create nested folders with mkdir -p, then create README.md with touch.' },
            { ar: 'التسلسل: ls -la ثم mkdir -p services/agent-worker ثم touch services/agent-worker/README.md', en: 'Sequence: ls -la, mkdir -p services/agent-worker, touch services/agent-worker/README.md' },
          ],
        },
      },
      {
        id: 'l1-flashcards',
        type: 'flashcards',
        tier: 'practice',
        title: { ar: 'بطاقات تثبيت المفاهيم (Flashcards)', en: 'Active Recall Flashcards' },
        flashcards: [
          {
            id: 'fc-pwd',
            tag: 'navigation',
            front: { ar: 'ما الفرق الجوهري بين pwd و ls -la؟', en: 'What is the core difference between pwd and ls -la?' },
            back: { ar: 'pwd يطبع مسارك الحالي بالكامل؛ ls -la يسرد الملفات داخل المجلد بما فيها المخفية وصلاحياتها.', en: 'pwd prints your full current path; ls -la lists folder entries including hidden dotfiles and mode bits.' },
          },
          {
            id: 'fc-dots',
            tag: 'paths',
            front: { ar: 'إلامَ يشير الرمزان . و .. في مسارات Linux؟', en: 'What do . and .. denote in Linux paths?' },
            back: { ar: 'النقطة (.) = المجلد الحالي، والنقطتان (..) = المجلد الأب المباشر.', en: 'Single dot (.) = current directory; double dot (..) = immediate parent directory.' },
          },
          {
            id: 'fc-mkdirp',
            tag: 'scaffolding',
            front: { ar: 'لماذا نمرّر الراية -p مع الأمر mkdir؟', en: 'Why pass -p to mkdir?' },
            back: { ar: 'تنشئ المجلدات الأبوية المفقودة تلقائياً ولا تعيد خطأ إذا كان المجلد موجوداً مسبقاً.', en: 'It creates missing parent directories automatically and is idempotent if directories already exist.' },
          },
        ],
      },
      {
        id: 'l1-misconceptions',
        type: 'misconceptions',
        tier: 'core',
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
        id: 'l1-quiz',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة التحقق (Quiz Checkpoint)', en: 'Lesson Checkpoint' },
        quizQuestionId: 'q-aib100-relative-absolute',
      },
      {
        id: 'l1-instructor',
        type: 'instructor_note',
        tier: 'enrichment',
        title: { ar: 'ملاحظة المدرس الهندسي', en: 'Engineering Instructor Note' },
        instructorNoteConfig: {
          pedagogyGoal: { ar: 'ترسيخ النموذج الذهني لشجرة المسارات قبل الانتقال لأي برمجة Python.', en: 'Lock in the filesystem mental model before touching Python runtime paths.' },
          pacingTip: { ar: 'تأكد من تجربة cd .. داخل المستكشف التفاعلي ومحاكي الطرفية قبل إكمال الدرس.', en: 'Make sure you test cd .. inside both the interactive explorer and terminal simulator.' },
          commonStumble: { ar: 'نسيان الراية -a في ls يؤدي غالباً للاعتقاد بأن ملف .env مفقود رغم وجوده.', en: 'Omitting -a from ls often tricks beginners into believing .env is missing.' },
        },
      },
      {
        id: 'l1-reflection',
        type: 'reflection',
        tier: 'core',
        title: { ar: 'تأمل هندسي (Teach-back)', en: 'Engineering Reflection (Teach-back)' },
        body: {
          ar: 'اشرح بكلماتك في جملة واحدة: لماذا يجب فحص pwd واستخدام مسار أساسي مثل APP_ROOT عند تشغيل خدمات الذكاء الاصطناعي؟',
          en: 'In one sentence: why should production AI services verify pwd or anchor file lookups on APP_ROOT instead of loose relative paths?',
        },
      },
      {
        id: 'l1-project',
        type: 'project_link',
        tier: 'practice',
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
        id: 'l1-source',
        type: 'source',
        tier: 'reference',
        title: { ar: 'مرجعية المحتوى والمصادر الرسمية', en: 'Content Source & Official References' },
        body: {
          ar: 'تم تطوير هذا الدرس وفق توثيق GNU Coreutils الرسمي ومعايير تشغيل خوادم Linux لخدمات الذكاء الاصطناعي.',
          en: 'Verified against official GNU Coreutils documentation and Linux production service conventions.',
        },
      },
    ],
  },

  'aib-100-files-env-secrets': {
    schemaVersion: 2,
    id: 'aib-100-l2',
    slug: 'aib-100-files-env-secrets',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'الدرس ٢: إدارة الملفات، متغيرات البيئة، وأمان .env',
      en: 'Lesson 2: File Inspection, Environment Variables & .env Hygiene',
    },
    subtitle: {
      ar: 'كيف تقرأ وتكتب ملفات الإعداد بأمان، وتفصل الأسرار عن الشيفرة عبر .env.example و export.',
      en: 'Read and write config files safely, export shell runtime variables, and isolate secrets from Git.',
    },
    estimatedMinutes: 16,
    prerequisites: [
      { ar: 'إتمام الدرس ١: فهم المسارات والملفات المخفية (ls -la)', en: 'Lesson 1: Path navigation and hidden dotfiles (ls -la)' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-100 • الدرس ٢ (موثّق وفق Twelve-Factor Config وتوثيق Git / GNU Bash)',
      en: 'AIB-100 • Lesson 2 (Verified against Twelve-Factor Config, Git & GNU Bash docs)',
    },
    references: [
      {
        title: { ar: 'قاعدة Twelve-Factor: الإعدادات في البيئة', en: 'The Twelve-Factor App: Config' },
        url: 'https://12factor.net/config',
        publisher: 'Twelve-Factor',
      },
      {
        title: { ar: 'توثيق Git الرسمي: .gitignore', en: 'Git Docs: gitignore Pattern Format' },
        url: 'https://git-scm.com/docs/gitignore',
        publisher: 'Git Project',
      },
    ],
    nextLessonSlug: 'aib-100-permissions-pipes-logs',
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l2-why',
        type: 'text',
        tier: 'core',
        title: { ar: 'لماذا تفشل معظم مشاريع المبتدئين عند النشر بسبب الأسرار؟', en: 'Why Secret Leaks & Missing Env Vars Break Early Deployments' },
        body: {
          ar: 'في هندسة خدمات الذكاء الاصطناعي، نمرّر مفاتيح النماذج وإعدادات المنافذ عبر متغيرات البيئة (Environment Variables) وملف .env محلي بدلاً من كتابتها داخل ملفات Python. هذا يفصل الكود القابل للمشاركة عن أسرار التشغيل.',
          en: 'In AI backend engineering, model keys and server ports are injected via environment variables or a local .env file rather than hardcoded in Python. This separates shareable source code from sensitive runtime secrets.',
        },
      },
      {
        id: 'l2-outcome',
        type: 'outcome',
        tier: 'core',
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
        tier: 'core',
        diagramId: 'env-flow',
        title: { ar: 'تدفق الإعدادات من .env.example إلى خدمة FastAPI', en: 'Configuration Flow: .env.example to FastAPI Runtime' },
        body: {
          ar: 'يوضح المخطط كيف يقرأ المطور القالب .env.example، ينشئ .env محلياً، ويحمي المستودع عبر .gitignore بينما تقرأ الخدمة المتغيرات من البيئة.',
          en: 'The diagram shows how developers read .env.example, populate a local .env ignored by Git, and pass variables into the FastAPI runtime.',
        },
      },
      {
        id: 'l2-viz',
        type: 'interactive_viz',
        tier: 'practice',
        environmentScope: 'simulated',
        title: { ar: 'محاكي حماية الأسرار قبل Git Commit', en: 'Interactive Git Secret-Leak Guard Simulator' },
        interactiveVizConfig: {
          vizId: 'secret-leak-sim',
          goal: {
            ar: 'اضبط .gitignore و .env.example لتصل إلى حالة مستودع آمنة خالية من تسريب أي مفتاح سري.',
            en: 'Configure .gitignore and .env.example cleanly until git status reports zero exposed secrets.',
          },
        },
      },
      {
        id: 'l2-trace',
        type: 'code_trace',
        tier: 'core',
        title: { ar: 'تتبّع قراءة متغيرات البيئة في خدمة FastAPI', en: 'Trace Env Resolution in a FastAPI Service' },
        codeTraceConfig: {
          language: 'python',
          summary: {
            ar: 'الخدمة لا تخزّن المفاتيح أبداً في الشيفرة؛ بل تقرأها عند الإقلاع وتفشل مبكراً برسالة واضحة إذا غاب المتغير المطلوب.',
            en: 'Services never hardcode keys; they read runtime env vars at startup and fail fast if a required key is missing.',
          },
          steps: [
            {
              code: 'import os',
              stateTag: 'stdlib',
              explanation: {
                ar: 'استيراد وحدة نظام التشغيل القياسية لقراءة بيئة العملية الموروثة من Linux shell.',
                en: 'Imports Python standard library os module to inspect process environment variables inherited from the shell.',
              },
            },
            {
              code: 'port = int(os.environ.get("MODEL_PORT", "8000"))',
              stateTag: 'default=8000',
              explanation: {
                ar: 'قراءة منفذ التشغيل بأمان مع قيمة افتراضية غير حساسة (8000) إذا لم يُضبط MODEL_PORT.',
                en: 'Reads a non-secret configuration value with a safe fallback port when MODEL_PORT is unset.',
              },
            },
            {
              code: 'api_key = os.environ["MODEL_API_KEY"]',
              stateTag: 'fail-fast',
              explanation: {
                ar: 'استخدام الفهرسة المباشرة للمتغيرات السرية الحرجة كي تتوقف الخدمة فوراً بـ KeyError بدل العمل دون مصادقة.',
                en: 'Uses strict lookup for mandatory secrets so startup fails immediately instead of running silently unauthenticated.',
              },
            },
          ],
        },
      },
      {
        id: 'l2-callout',
        type: 'callout',
        tier: 'core',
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
        tier: 'practice',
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
        tier: 'practice',
        environmentScope: 'simulated',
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
            { ar: 'ابدأ بفحص القالب: cat .env.example و cat .gitignore', en: 'Start by checking templates: cat .env.example and cat .gitignore' },
            { ar: 'اكتب الإعداد في .env ثم صدّره للجلسة دون مسافات حول =', en: 'Write .env with >, then export with no spaces around =' },
            { ar: 'نفّذ: echo "MODEL_PORT=8080" > .env ثم export MODEL_PORT=8080', en: 'Run: echo "MODEL_PORT=8080" > .env and export MODEL_PORT=8080' },
          ],
        },
      },
      {
        id: 'l2-misconceptions',
        type: 'misconceptions',
        tier: 'core',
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
        tier: 'core',
        title: { ar: 'نقطة التحقق: أمان الإعدادات والمتغيرات', en: 'Checkpoint: Env Hygiene & Export' },
        quizQuestionId: 'q-aib100-env-hygiene',
      },
      {
        id: 'l2-reflection',
        type: 'reflection',
        tier: 'core',
        title: { ar: 'تأمل هندسي', en: 'Engineering Reflection' },
        body: {
          ar: 'ماذا سيحدث إذا نسي مطور إضافة .env إلى .gitignore؟ وما البديل الصحيح لمشاركة أسماء المتغيرات مع الفريق؟',
          en: 'What happens if a developer forgets to add .env to .gitignore, and how should required config keys be shared safely?',
        },
      },
      {
        id: 'l2-project',
        type: 'project_link',
        tier: 'practice',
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
        tier: 'reference',
        title: { ar: 'مرجعية المحتوى والمصادر الرسمية', en: 'Content Source & Official References' },
        body: {
          ar: 'موثّق وفق منهجية Twelve-Factor App (Config) وتوثيق Git لإدارة الملفات المستبعدة.',
          en: 'Verified against Twelve-Factor App config principles and official Git .gitignore docs.',
        },
      },
    ],
  },

  'aib-100-permissions-pipes-logs': {
    schemaVersion: 2,
    id: 'aib-100-l3',
    slug: 'aib-100-permissions-pipes-logs',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'الدرس ٣: الأذونات، التدفقات والأنابيب (Pipes)، وتحليل السجلات',
      en: 'Lesson 3: Linux Permissions, Streams, Pipes & Log Inspection',
    },
    subtitle: {
      ar: 'اقرأ رموز الصلاحيات في Linux، احمِ ملفات الأسرار بـ chmod، واستخرج الأخطاء من السجلات عبر grep و wc.',
      en: 'Read Linux rwx permission bits, lock down secrets with chmod, and filter service logs via streams and pipes.',
    },
    estimatedMinutes: 18,
    prerequisites: [
      { ar: 'إتمام الدرس ٢: فهم .env وملفات المشروع المخفية', en: 'Lesson 2: .env hygiene and hidden dotfiles' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-100 • الدرس ٣ (موثّق وفق GNU Coreutils chmod و GNU Grep)',
      en: 'AIB-100 • Lesson 3 (Verified against GNU Coreutils chmod & GNU Grep docs)',
    },
    references: [
      {
        title: { ar: 'GNU Coreutils: chmod والأوضاع الرقمية', en: 'GNU Coreutils: Numeric Modes & chmod' },
        url: 'https://www.gnu.org/software/coreutils/manual/html_node/Numeric-Modes.html',
        publisher: 'GNU Project',
      },
      {
        title: { ar: 'دليل GNU Grep لتصفية النصوص', en: 'GNU Grep Manual' },
        url: 'https://www.gnu.org/software/grep/manual/grep.html',
        publisher: 'GNU Project',
      },
    ],
    nextLessonSlug: 'aib-100-python-toolchains',
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l3-why',
        type: 'text',
        tier: 'core',
        title: { ar: 'لماذا تمنع Linux أحياناً تشغيل سكربت أو تكشف ملف أسرار؟', en: 'Why Permissions & Log Filtering Matter in Production' },
        body: {
          ar: 'على خوادم الإنتاج، خطأ Permission denied أو تسرب ملف .env مفتوح للجميع يحدثان بسبب صلاحيات غير مضبوطة. في المقابل، عندما يمتلئ سجل الخادم بآلاف الأسطر، تمنحك الأنابيب (Pipes) قدرة فورية على عزل سطور ERROR في ثوانٍ.',
          en: 'On production servers, Permission denied errors and overly permissive secret files both stem from misconfigured modes. Meanwhile, when logs grow to thousands of lines, pipes let you isolate ERROR events in seconds.',
        },
      },
      {
        id: 'l3-outcome',
        type: 'outcome',
        tier: 'core',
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
        tier: 'core',
        diagramId: 'permissions-pipes',
        title: { ar: 'تفكيك الصلاحيات الرقمية وتدفق الأنابيب', en: 'Permission Octal Breakdown & Pipe Stream' },
        body: {
          ar: 'كل خانة في الصلاحية الثلاثية (مثل 600 أو 755) تمثل مجموع: القراءة (4) + الكتابة (2) + التنفيذ (1). والأنبوب | يمرر ناتج أمر كمدخل للأمر التالي.',
          en: 'Each octal digit (e.g. 600 or 755) sums Read (4) + Write (2) + Execute (1), while | streams stdout into the next command.',
        },
      },
      {
        id: 'l3-trace',
        type: 'code_trace',
        tier: 'core',
        title: { ar: 'تتبّع خط أنابيب تصفية السجلات خطوة بخطوة', en: 'Step-by-Step Pipeline Stream Trace' },
        codeTraceConfig: {
          language: 'bash',
          summary: {
            ar: 'كل مرحلة في الأنبوب تستهلك مخرجات المرحلة السابقة وتُقلّص حجم البيانات دون إنشاء ملفات وسيطة.',
            en: 'Each pipeline stage transforms stdout from the prior command into stdin for the next without creating temporary files.',
          },
          steps: [
            {
              code: 'tail -n 200 logs/api.log',
              stateTag: '200 lines',
              explanation: {
                ar: 'يقرأ آخر 200 سطر فقط من نهاية السجل دون تحميل ملفات ضخمة بالكامل إلى الذاكرة.',
                en: 'Reads only the newest 200 lines from the tail of the log instead of dumping gigabytes.',
              },
            },
            {
              code: '| grep ERROR',
              stateTag: 'filtered',
              explanation: {
                ar: 'يستقبل الأسطر عبر stdin ويمرر فقط الأسطر التي تحتوي كلمة ERROR.',
                en: 'Consumes lines via stdin and forwards only lines matching ERROR.',
              },
            },
            {
              code: '| wc -l',
              stateTag: 'count: 2',
              explanation: {
                ar: 'يعدّ عدد الأسطر المطابقة ويطبع رقماً واحداً موجزاً للمراقبة أو سكربتات الفحص.',
                en: 'Counts matching lines and emits a clean integer ideal for alerts and CI healthchecks.',
              },
            },
          ],
        },
      },
      {
        id: 'l3-callout',
        type: 'callout',
        tier: 'core',
        calloutTone: 'warning',
        title: { ar: 'قاعدة أمان: لا تستخدم chmod 777 أبداً كحل سريع', en: 'Security Rule: Never Use chmod 777 as a Quick Fix' },
        body: {
          ar: 'منح الصلاحية 777 يعني السماح لأي مستخدم أو عملية على النظام بقراءة وتعديل وتنفيذ الملف. استخدم دائماً أقل صلاحية لازمة (Least Privilege).',
          en: 'Mode 777 grants read, write, and execute permissions to every user on the system. Always enforce Least Privilege (e.g., 600 or 755).',
        },
      },
      {
        id: 'l3-enrichment-streams',
        type: 'callout',
        tier: 'enrichment',
        environmentScope: 'host_command_reference',
        calloutTone: 'info',
        title: { ar: 'تعمّق اختياري: دمج stdout و stderr عبر 2>&1', en: 'Optional Deep Dive: Merging stdout & stderr (2>&1)' },
        body: {
          ar: 'في أنظمة Linux، تذهب المخرجات العادية إلى الواصف 1 (stdout) ورسائل الأخطاء إلى 2 (stderr). الأنبوب | ينقل الواصف 1 فقط؛ لذا عند فحص أخطاء FastAPI أو PyTorch على خادم فعلي قد تحتاج python3 app.py 2>&1 | grep ERROR لالتقاط أخطاء stderr أيضاً.',
          en: 'In POSIX shells, normal output uses fd 1 (stdout) and error traces use fd 2 (stderr). Plain pipes only forward fd 1, so on real Linux hosts python3 app.py 2>&1 | grep ERROR merges stderr into the pipe.',
        },
      },
      {
        id: 'l3-predict',
        type: 'prediction',
        tier: 'practice',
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
        tier: 'practice',
        environmentScope: 'simulated',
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
            { ar: 'صفّ السجل أولاً باستخدام grep ثم أصلح صلاحيات .env و start.sh.', en: 'Filter the log with grep first, then fix .env and start.sh modes.' },
            { ar: 'تذكّر: 600 للملف السري و +x للسكربت القابل للتنفيذ.', en: 'Use 600 on secret files and +x on executable scripts.' },
            { ar: 'نفّذ: cat logs/api.log | grep ERROR ثم chmod 600 .env ثم chmod +x scripts/start.sh', en: 'Run: cat logs/api.log | grep ERROR, chmod 600 .env, chmod +x scripts/start.sh' },
          ],
        },
      },
      {
        id: 'l3-matching',
        type: 'matching',
        tier: 'practice',
        title: { ar: 'تطابق مفاهيم الصلاحيات والأنابيب', en: 'Concept Matching: Modes & Pipelines' },
        quizQuestionId: 'q-aib100-permissions-match',
      },
      {
        id: 'l3-quiz',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة التحقق: الصلاحيات', en: 'Checkpoint: Least-Privilege Permissions' },
        quizQuestionId: 'q-aib100-chmod-secrets',
      },
      {
        id: 'l3-reflection',
        type: 'reflection',
        tier: 'core',
        title: { ar: 'تأمل هندسي', en: 'Engineering Reflection' },
        body: {
          ar: 'لماذا نفضّل الجمع بين tail و grep بدلاً من طباعة كامل ملف سجل بحجم 500MB عبر cat؟',
          en: 'Why is combining tail and grep safer and faster on production servers than dumping a 500MB log with raw cat?',
        },
      },
      {
        id: 'l3-project',
        type: 'project_link',
        tier: 'practice',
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
        tier: 'reference',
        title: { ar: 'مرجعية المحتوى والمصادر الرسمية', en: 'Content Source & Official References' },
        body: {
          ar: 'موثّق وفق توثيق GNU Coreutils (chmod) و GNU Grep لمعالجة السجلات.',
          en: 'Verified against official GNU Coreutils (chmod) and GNU Grep documentation.',
        },
      },
    ],
  },

  'aib-100-python-toolchains': {
    schemaVersion: 2,
    id: 'aib-100-l4',
    slug: 'aib-100-python-toolchains',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    qualityStatus: 'approved',
    tier: 'core',
    environmentScope: 'host_command_reference',
    title: {
      ar: 'الدرس ٤: بيئات Python المعزولة — venv و pip و uv و pyproject.toml',
      en: 'Lesson 4: Isolated Python Toolchains — venv, pip, uv & pyproject.toml',
    },
    subtitle: {
      ar: 'احمِ بايثون نظام التشغيل من التلف، واعزل حزم كل مشروع AI لضمان تكرار التشغيل بين حاسوبك وخادم الإنتاج.',
      en: 'Protect OS Python from dependency corruption and build reproducible AI environments with .venv, pyproject.toml, and uv.',
    },
    estimatedMinutes: 18,
    prerequisites: [
      { ar: 'إتمام الدروس ١–٣ (المسارات، .env، والصلاحيات)', en: 'Lessons 1–3 (paths, .env config, permissions)' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-100 • الدرس ٤ (موثّق وفق Python venv / PyPA pyproject.toml / Astral uv)',
      en: 'AIB-100 • Lesson 4 (Verified against Python venv, PyPA pyproject.toml & Astral uv docs)',
    },
    references: [
      {
        title: { ar: 'توثيق Python الرسمي: venv', en: 'Python Docs: Virtual Environments (venv)' },
        url: 'https://docs.python.org/3/library/venv.html',
        publisher: 'Python Software Foundation',
      },
      {
        title: { ar: 'توثيق PyPA: pyproject.toml', en: 'Python Packaging User Guide: pyproject.toml' },
        url: 'https://packaging.python.org/en/latest/guides/writing-pyproject-toml/',
        publisher: 'PyPA',
      },
      {
        title: { ar: 'توثيق Astral uv الرسمي', en: 'Astral uv Documentation' },
        url: 'https://docs.astral.sh/uv/',
        publisher: 'Astral',
      },
    ],
    nextLessonSlug: 'aib-100-cpu-gpu-pytorch',
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l4-why',
        type: 'text',
        tier: 'core',
        title: { ar: 'لماذا تفشل المشاريع عندما تثبّت الحزم في Python النظامي؟', en: 'Why System-Wide pip Breaks AI Backends' },
        body: {
          ar: 'خدمة RAG قد تتطلب pydantic v2 بينما سكربت قديم على نفس الخادم يحتاج v1. كما أن توزيعات Ubuntu/Debian الحديثة تمنع التعديل المباشر على /usr/bin/python3 لحماية أدوات النظام (PEP 668). الحل الهندسي الدائم هو عزل كل مشروع في بيئته الافتراضية (.venv) مع ملف قفل حتمي.',
          en: 'One RAG service may depend on pydantic v2 while a legacy pipeline needs v1, and modern Ubuntu/Debian hosts block modifying /usr/bin/python3 to protect OS utilities (PEP 668). The clean solution is isolating each service inside its own .venv with pinned dependency resolution.',
        },
      },
      {
        id: 'l4-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Measurable Learning Outcomes' },
        items: [
          { ar: 'فهم سبب تجنّب pip العام على مستوى النظام وحماية PEP 668.', en: 'Explain why global pip installs harm OS stability and why PEP 668 exists.' },
          { ar: 'إنشاء وتفعيل بيئة .venv بـ python3 -m venv أو إدارتها مباشرة عبر uv.', en: 'Create and activate isolated .venv environments via venv or modern uv workflows.' },
          { ar: 'التمييز بين أدوار pyproject.toml و uv.lock و .gitignore (.venv/).', en: 'Differentiate pyproject.toml, uv.lock, and gitignored .venv/ folders.' },
        ],
      },
      {
        id: 'l4-diagram',
        type: 'diagram',
        tier: 'core',
        diagramId: 'python-toolchain',
        title: { ar: 'مقارنة معمارية: System Python مقابل venv و uv', en: 'Architecture Comparison: System Python vs venv vs uv' },
        body: {
          ar: 'يوضح المخطط كيف يحمي العزل كل مشروع ويجعل uv بيئات التشغيل سريعة وحتمية عبر uv.lock.',
          en: 'The diagram contrasts unsafe OS-level installs against isolated .venv and deterministic uv + uv.lock setups.',
        },
      },
      {
        id: 'l4-viz',
        type: 'interactive_viz',
        tier: 'practice',
        environmentScope: 'simulated',
        title: { ar: 'مقارن بيئات بايثون التفاعلي (System vs venv vs uv)', en: 'Interactive Python Isolation Comparator' },
        interactiveVizConfig: {
          vizId: 'venv-uv-compare',
          goal: {
            ar: 'استعرض الأوضاع الثلاثة وقارن بين العزل، ملفات القفل، وسرعة التثبيت.',
            en: 'Inspect all three Python workflows to compare isolation, lockfiles, and reproducibility.',
          },
        },
      },
      {
        id: 'l4-trace',
        type: 'code_trace',
        tier: 'core',
        title: { ar: 'تشريح ملف pyproject.toml لخدمة FastAPI + AI', en: 'Anatomy of pyproject.toml for an AI Backend' },
        codeTraceConfig: {
          language: 'toml',
          summary: {
            ar: 'ملف pyproject.toml هو العقد المركزي لتعريف إصدار Python والاعتماديات الأساسية وأدوات التطوير.',
            en: 'pyproject.toml is the canonical contract declaring Python version constraints, runtime deps, and dev tools.',
          },
          steps: [
            {
              code: '[project]',
              stateTag: 'PEP 621',
              explanation: {
                ar: 'القسم القياسي الذي تعتمده جميع أدوات بايثون الحديثة (uv, pip, hatch, poetry).',
                en: 'Standard metadata table supported across modern Python packaging tools (uv, pip, hatch, poetry).',
              },
            },
            {
              code: 'requires-python = ">=3.11"',
              stateTag: 'runtime pin',
              explanation: {
                ar: 'يمنع تشغيل الخدمة على إصدار Python قديم قبل حدوث أخطاء صيغة أو نوع غير متوقعة.',
                en: 'Fails fast if an older Python interpreter tries to install or run the service.',
              },
            },
            {
              code: 'dependencies = ["fastapi>=0.115", "uvicorn>=0.32"]',
              stateTag: 'runtime deps',
              explanation: {
                ar: 'يحدّد مكتبات التشغيل الفعلية فقط؛ أما exact hashes فتُحفظ تلقائياً في uv.lock.',
                en: 'Lists direct runtime libraries only; exact resolved hashes are pinned cleanly inside uv.lock.',
              },
            },
            {
              code: '[dependency-groups]\ndev = ["pytest>=8.0", "ruff>=0.8"]',
              stateTag: 'dev only',
              explanation: {
                ar: 'يفصل أدوات الاختبار والتدقيق عن صورة Docker الإنتاجية لتقليل حجمها.',
                en: 'Separates test/lint tooling from slim production Docker images.',
              },
            },
          ],
        },
      },
      {
        id: 'l4-host-callout',
        type: 'callout',
        tier: 'core',
        environmentScope: 'host_command_reference',
        calloutTone: 'info',
        title: { ar: 'مرجع تشغيل على جهازك الحقيقي (Linux / WSL2)', en: 'Host CLI Reference (Run on Real Linux / WSL2)' },
        body: {
          ar: 'ملاحظة شفافية: أوامر uv و venv التالية تُنفّذ على طرفية جهازك أو حاوية Docker حقيقية، وليس داخل محاكي Linux المدمج بالمتصفح: curl -LsSf https://astral.sh/uv/install.sh | sh ثم uv init ai-api && cd ai-api && uv add fastapi uvicorn && uv run uvicorn main:app',
          en: 'Scope note: uv and venv commands execute on your real Linux/WSL2 workstation or Docker container rather than the browser sandbox: uv init ai-api && uv add fastapi uvicorn && uv run uvicorn main:app',
        },
      },
      {
        id: 'l4-matching',
        type: 'matching',
        tier: 'practice',
        title: { ar: 'مطابقة ملفات وأوامر بيئة Python', en: 'Matching: Python Packaging & Lockfiles' },
        quizQuestionId: 'q-aib100-pyproject-match',
      },
      {
        id: 'l4-quiz',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة التحقق: عزل بايثون وحماية PEP 668', en: 'Checkpoint: Python Isolation & PEP 668' },
        quizQuestionId: 'q-aib100-uv-venv',
      },
      {
        id: 'l4-instructor',
        type: 'instructor_note',
        tier: 'enrichment',
        title: { ar: 'ملاحظة المدرس: متى نختار venv ومتى نختار uv؟', en: 'Instructor Note: When venv vs uv?' },
        instructorNoteConfig: {
          pedagogyGoal: { ar: 'فهم المبدأ أولاً (العزل داخل .venv) ثم تقدير سرعة uv وملفات القفل.', en: 'Grasp isolation first (.venv), then adopt uv for speed and deterministic lockfiles.' },
          pacingTip: { ar: 'احرص على إضافة .venv/ داخل .gitignore دائماً قبل git add .', en: 'Always verify .venv/ is inside .gitignore before running git add .' },
          commonStumble: { ar: 'نسخ ملف requirements.txt يحتوي عشرات الحزم الفرعية دون تمييز المباشر عن الفرعي، أو رفع .venv/ لـ Git.', en: 'Committing .venv/ to Git or forgetting which packages are direct vs transitive.' },
        },
      },
      {
        id: 'l4-source',
        type: 'source',
        tier: 'reference',
        title: { ar: 'مرجعية المحتوى والمصادر الرسمية', en: 'Content Source & Official References' },
        body: {
          ar: 'موثّق وفق دليل Python venv الرسمي ودليل PyPA pyproject.toml وتوثيق Astral uv.',
          en: 'Verified against official Python venv docs, PyPA pyproject.toml guide, and Astral uv docs.',
        },
      },
    ],
  },

  'aib-100-cpu-gpu-pytorch': {
    schemaVersion: 2,
    id: 'aib-100-l5',
    slug: 'aib-100-cpu-gpu-pytorch',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    qualityStatus: 'approved',
    tier: 'practice',
    environmentScope: 'host_command_reference',
    title: {
      ar: 'الدرس ٥: عتاد CPU مقابل GPU والتحقق من بيئة PyTorch و CUDA',
      en: 'Lesson 5: CPU vs GPU Hardware & PyTorch Device Verification',
    },
    subtitle: {
      ar: 'افهم متى يكفي CPU ومتى نحتاج GPU، وكيف تفحص السائق والبطاقة بـ nvidia-smi وتكتب كود PyTorch آمناً لا ينهار على أجهزة CPU.',
      en: 'Learn when CPU suffices vs when GPU is essential, inspect drivers with nvidia-smi, and write resilient PyTorch device checks.',
    },
    estimatedMinutes: 16,
    prerequisites: [
      { ar: 'إتمام الدرس ٤: بيئات Python المعزولة (.venv / uv)', en: 'Lesson 4: Isolated Python toolchains (.venv / uv)' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-100 • الدرس ٥ (موثّق وفق توثيق PyTorch CUDA Semantics)',
      en: 'AIB-100 • Lesson 5 (Verified against official PyTorch CUDA Semantics docs)',
    },
    references: [
      {
        title: { ar: 'توثيق PyTorch: دلالات CUDA والأجهزة', en: 'PyTorch Docs: CUDA Semantics' },
        url: 'https://pytorch.org/docs/stable/notes/cuda.html',
        publisher: 'PyTorch / Linux Foundation',
      },
      {
        title: { ar: 'مرجع أدوات NVIDIA Container Toolkit', en: 'NVIDIA Container Toolkit Overview' },
        url: 'https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/index.html',
        publisher: 'NVIDIA',
      },
    ],
    nextLessonSlug: 'aib-100-local-ai-stack-debug',
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l5-why',
        type: 'text',
        tier: 'core',
        title: { ar: 'متى يكفي CPU ومتى يصبح GPU حاسماً في أنظمة الذكاء الاصطناعي؟', en: 'CPU vs GPU in AI Backend Systems' },
        body: {
          ar: 'خوادم الـ API مثل FastAPI وقواعد البيانات والمنطق الخلفي وإرسال الطلبات لنماذج خارجية (API calls) تعمل بكفاءة ممتازة على CPU. أما حساب مصفوفات الشبكات العصبية المحلية (Embeddings، التدريب، أو استدلال LLM محلي) فيعتمد على التوازي الهائل في GPU وذاكرة VRAM.',
          en: 'FastAPI request orchestration, Postgres queries, and calling external LLM APIs run great on CPUs. Heavy dense matrix math—training, local embedding batches, or local LLM inference—relies on GPU parallelism and VRAM bandwidth.',
        },
      },
      {
        id: 'l5-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Measurable Learning Outcomes' },
        items: [
          { ar: 'التمييز بين دور CPU (التحكم وزمن الاستجابة) و GPU (التوازي و VRAM).', en: 'Distinguish CPU (control/latency) from GPU (parallel tensor math & VRAM).' },
          { ar: 'فهم العلاقة الطبقية بين Linux NVIDIA Driver و CUDA Runtime و PyTorch.', en: 'Explain the layered relationship between NVIDIA Driver, CUDA Runtime, and PyTorch.' },
          { ar: 'كتابة نمط torch.device الآمن بحيث لا تتعطل الخدمة على بيئة CPU فقط.', en: 'Implement safe torch.device selection with graceful CPU fallback.' },
        ],
      },
      {
        id: 'l5-diagram',
        type: 'diagram',
        tier: 'core',
        diagramId: 'gpu-cuda-stack',
        title: { ar: 'معمارية طبقات PyTorch و CUDA وسائق Linux', en: 'PyTorch, CUDA Runtime & Linux NVIDIA Driver Stack' },
        body: {
          ar: 'أي انقطاع في أي طبقة (غياب السائق، عدم تطابق نسخة CUDA، أو عدم تمرير GPU للحاوية) يجعل torch.cuda.is_available() يرجع False.',
          en: 'If any layer breaks (missing driver, mismatched CUDA wheel, or missing container GPU flag), torch.cuda.is_available() returns False.',
        },
      },
      {
        id: 'l5-viz',
        type: 'interactive_viz',
        tier: 'practice',
        environmentScope: 'simulated',
        title: { ar: 'محاكي اختيار الجهاز في PyTorch (CPU vs GPU Fallback)', en: 'Interactive PyTorch Device & Fallback Simulator' },
        interactiveVizConfig: {
          vizId: 'cpu-gpu-device',
          goal: {
            ar: 'بدّل بين خادم ببطاقة GPU وخادم CPU فقط، وقارن بين .to("cuda") الصلب وبين النمط المرن torch.device.',
            en: 'Toggle GPU vs CPU-only hosts and compare hardcoded .to("cuda") crashes against safe torch.device fallback.',
          },
        },
      },
      {
        id: 'l5-predict',
        type: 'prediction',
        tier: 'practice',
        title: { ar: 'توقّع نتيجة تشغيل كود PyTorch غير المحمي على CI', en: 'Predict CI Failure on Hardcoded CUDA' },
        predictionConfig: {
          prompt: {
            ar: 'في خط اختبارات GitHub Actions (جهاز CPU بدون بطاقة NVIDIA)، نفّذ الاختبار الشيفرة التالية. ما النتيجة؟',
            en: 'On a standard CPU-only GitHub Actions runner, pytest executes the following snippet. What happens?',
          },
          snippet: `import torch
x = torch.randn(4, 128).to("cuda")
print(x.device)`,
          options: [
            { ar: 'يطبع cpu تلقائياً دون أي خطأ', en: 'Automatically prints cpu with zero errors' },
            { ar: 'ينهار الاختبار باستثناء AssertionError / RuntimeError لعدم توفر CUDA', en: 'Crashes with AssertionError / RuntimeError because CUDA is unavailable' },
            { ar: 'يتصل بسحابة NVIDIA مجاناً لتنفيذ العملية', en: 'Connects to cloud GPUs automatically' },
            { ar: 'يحذف حزمة torch من .venv', en: 'Uninstalls torch from .venv' },
          ],
          correctIndex: 1,
          hint: {
            ar: 'طلب "cuda" صراحةً دون فحص torch.cuda.is_available() يفترض وجود بطاقة وسائق CUDA.',
            en: 'Requesting "cuda" unconditionally assumes an active NVIDIA GPU and CUDA runtime.',
          },
          explanation: {
            ar: 'سيفشل الاختبار فوراً لعدم توفر CUDA على خادم CI الافتراضي. لذلك يجب استخدام torch.device("cuda" if torch.cuda.is_available() else "cpu") دائماً.',
            en: 'CI fails immediately since standard runners lack GPUs. Always wrap device selection using torch.cuda.is_available().',
          },
        },
      },
      {
        id: 'l5-host-code',
        type: 'code',
        tier: 'core',
        environmentScope: 'host_command_reference',
        language: 'bash',
        title: { ar: 'أمر التحقق القياسي على جهاز Linux الحقيقي', en: 'Real Linux Host Verification Snippet' },
        body: {
          ar: 'على خادم Linux حقيقي مزود ببطاقة NVIDIA، يجمع مهندس الذكاء الاصطناعي بين nvidia-smi واختبار سطر واحد في بايثون لتأكيد رؤية PyTorch للبطاقة.',
          en: 'On a physical Linux GPU host, engineers pair nvidia-smi with a one-line PyTorch check inside .venv.',
        },
        code: `$ nvidia-smi
$ uv run python -c "import torch; d=torch.device('cuda' if torch.cuda.is_available() else 'cpu'); print('device:', d, 'count:', torch.cuda.device_count())"`,
      },
      {
        id: 'l5-enrichment-abi',
        type: 'callout',
        tier: 'enrichment',
        environmentScope: 'host_command_reference',
        calloutTone: 'info',
        title: { ar: 'تعمّق اختياري: لماذا يطبع nvidia-smi نسخة CUDA مختلفة عن torch.version.cuda؟', en: 'Optional Deep Dive: Driver CUDA Version vs PyTorch CUDA Wheel' },
        body: {
          ar: 'الرقم في أعلى يمين nvidia-smi يمثّل أعلى نسخة CUDA يدعمها سائق النظام (NVIDIA Driver)، بينما تأتي حزم PyTorch غالباً مع مكتبات CUDA Runtime و cuDNN مدمجة داخل wheel الخاص بها. يكفي أن يكون السائق مساوياً أو أحدث من متطلبات نسخة PyTorch wheel.',
          en: 'The CUDA version shown in nvidia-smi is the maximum CUDA API supported by the installed kernel driver, while PyTorch wheels ship their own CUDA/cuDNN runtime libraries—your driver simply needs to be equal or newer.',
        },
      },
      {
        id: 'l5-quiz',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة التحقق: اختيار الجهاز بأمان في PyTorch', en: 'Checkpoint: Safe PyTorch Device Selection' },
        quizQuestionId: 'q-aib100-gpu-pytorch-device',
      },
      {
        id: 'l5-source',
        type: 'source',
        tier: 'reference',
        title: { ar: 'مرجعية المحتوى والمصادر الرسمية', en: 'Content Source & Official References' },
        body: {
          ar: 'موثّق وفق توثيق PyTorch CUDA Semantics ودليل NVIDIA Container Toolkit.',
          en: 'Verified against official PyTorch CUDA Semantics and NVIDIA Container Toolkit documentation.',
        },
      },
    ],
  },

  'aib-100-local-ai-stack-debug': {
    schemaVersion: 2,
    id: 'aib-100-l6',
    slug: 'aib-100-local-ai-stack-debug',
    courseCode: 'AIB-100',
    courseSlug: 'linux-environment',
    qualityStatus: 'approved',
    tier: 'practice',
    environmentScope: 'mixed',
    title: {
      ar: 'الدرس ٦: مكدس AI المحلي (Docker/Ollama/pgvector/Redis)، العمليات، وتشخيص الأعطال',
      en: 'Lesson 6: Local AI Stack (Docker, Ollama, pgvector, Redis), Processes & Debugging',
    },
    subtitle: {
      ar: 'افهم كيف تتكامل الحاويات والخدمات الداعمة محلياً، وطبق حلقة تشخيص الأعطال المنهجية لإصلاح فشل إقلاع خدمة FastAPI.',
      en: 'See how containers and stateful AI services fit together locally, then execute a systematic debugging workflow to repair a broken FastAPI startup.',
    },
    estimatedMinutes: 20,
    prerequisites: [
      { ar: 'إتمام الدروس ١–٥: أساسيات Linux وأمان .env والصلاحيات و Python/GPU', en: 'Lessons 1–5: Linux navigation, .env, permissions, and Python/GPU' },
    ],
    verifiedSource: true,
    sourceRef: {
      ar: 'AIB-100 • الدرس ٦ (موثّق وفق توثيق Docker / pgvector / Redis / GNU Bash)',
      en: 'AIB-100 • Lesson 6 (Verified against Docker, pgvector, Redis & GNU Bash docs)',
    },
    references: [
      {
        title: { ar: 'توثيق Docker الرسمي', en: 'Docker Docs: Get Started & Volumes' },
        url: 'https://docs.docker.com/get-started/',
        publisher: 'Docker',
      },
      {
        title: { ar: 'مستودع pgvector الرسمي', en: 'pgvector: Open-source vector similarity search for Postgres' },
        url: 'https://github.com/pgvector/pgvector',
        publisher: 'pgvector',
      },
      {
        title: { ar: 'توثيق Redis الرسمي', en: 'Redis Documentation' },
        url: 'https://redis.io/docs/latest/',
        publisher: 'Redis',
      },
    ],
    nextLabSlug: 'linux-aib100',
    blocks: [
      {
        id: 'l6-why',
        type: 'text',
        tier: 'core',
        title: { ar: 'صورة محطة العمل الكاملة لمهندس الذكاء الاصطناعي الخلفي', en: 'The Complete Local AI Engineering Workstation' },
        body: {
          ar: 'تطبيق الذكاء الاصطناعي الحديث ليس ملف Python واحداً؛ بل شبكة مصغّرة من خدمات متعاونة غالباً داخل حاويات Docker: واجهة FastAPI، خادم نماذج محلي (Ollama)، قاعدة بيانات علائقية ومتجهية (PostgreSQL + pgvector)، وذاكرة مؤقتة/طابور مهام (Redis). وعندما تتعطل أي حلقة، يحسم التشخيص القائم على الأدلة المشكلة في دقائق.',
          en: 'A modern AI backend is never a single Python file—it orchestrates cooperating services typically run in Docker: FastAPI, local LLM inference (Ollama), relational + vector storage (PostgreSQL + pgvector), and fast cache/queues (Redis). Evidence-driven debugging resolves failures across this stack fast.',
        },
      },
      {
        id: 'l6-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Measurable Learning Outcomes' },
        items: [
          { ar: 'تمييز أدوار ومنافذ Docker و Ollama و PostgreSQL+pgvector و Redis.', en: 'Distinguish roles and ports of Docker, Ollama, PostgreSQL+pgvector, and Redis.' },
          { ar: 'فحص العمليات النشطة والمتوقفة عبر ps وتفسير رمز الخروج 0 مقابل غير الصفر.', en: 'Inspect active/exited processes via ps and interpret exit code 0 vs non-zero.' },
          { ar: 'تطبيق حلقة التشخيص المنهجية لإصلاح عطل مركّب (صلاحية 000 + متغير بيئة مفقود).', en: 'Execute a structured debugging loop to repair a multi-cause startup failure.' },
        ],
      },
      {
        id: 'l6-diagram-stack',
        type: 'diagram',
        tier: 'core',
        diagramId: 'local-ai-infra',
        title: { ar: 'خريطة خدمات مكدس الذكاء الاصطناعي المحلي', en: 'Local AI Engineering Stack Topology' },
        body: {
          ar: 'يتحدث FastAPI عبر الشبكة المحلية أو شبكة Docker الداخلية مع Ollama (:11434) و Postgres+pgvector (:5432) و Redis (:6379).',
          en: 'FastAPI communicates over localhost or a Docker bridge network with Ollama (:11434), Postgres+pgvector (:5432), and Redis (:6379).',
        },
      },
      {
        id: 'l6-viz-docker',
        type: 'interactive_viz',
        tier: 'practice',
        environmentScope: 'simulated',
        title: { ar: 'محاكي دورة حياة حاويات Docker والـ Volumes', en: 'Interactive Docker Container & Volume Lifecycle' },
        interactiveVizConfig: {
          vizId: 'docker-lifecycle',
          goal: {
            ar: 'تنقّل بين مراحل build و run و logs و volume لفهم كيف نحمي الأسرار والبيانات الدائمة.',
            en: 'Step through build, run, logs, and volume modes to see how secrets and persistent data stay safe.',
          },
        },
      },
      {
        id: 'l6-viz-stack',
        type: 'interactive_viz',
        tier: 'practice',
        environmentScope: 'simulated',
        title: { ar: 'محاكي تشخيص أعطال مكدس RAG المحلي', en: 'Interactive Local AI Stack Fault Simulator' },
        interactiveVizConfig: {
          vizId: 'local-ai-stack',
          goal: {
            ar: 'شغّل وأوقف خدمات Ollama و Postgres+pgvector و Redis ولاحظ أثر كل عطل على استجابة /ask، ثم أصلح المكدس بالكامل.',
            en: 'Toggle Ollama, Postgres+pgvector, and Redis states to inspect failure errors, then bring the full stack back to 200 OK.',
          },
        },
      },
      {
        id: 'l6-diagram-debug',
        type: 'diagram',
        tier: 'core',
        diagramId: 'service-debug',
        title: { ar: 'منهجية تشخيص أعطال الخدمات على Linux', en: 'Linux AI Service Troubleshooting Loop' },
        body: {
          ar: 'تسلسل التشخيص الآمن يبدأ بفحص الموقع والملفات ثم العمليات ثم السجلات وأخيراً تطبيق الإصلاح المحدد.',
          en: 'Evidence-driven triage moves sequentially from path/files → processes → logs → targeted repair.',
        },
      },
      {
        id: 'l6-terminal',
        type: 'terminal_sim',
        tier: 'practice',
        environmentScope: 'simulated',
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
            { ar: 'تحقق أولاً من العمليات والسجلات عبر ps و tail.', en: 'Check active/exited processes and logs first with ps and tail.' },
            { ar: 'هناك خطآن: صلاحية .env (000) وغياب متغير MODEL_API_KEY.', en: 'Two faults exist: .env permissions (000) and unset MODEL_API_KEY.' },
            { ar: 'الإصلاح: chmod 600 .env ثم export MODEL_API_KEY=local-dev-key', en: 'Repair: chmod 600 .env then export MODEL_API_KEY=local-dev-key' },
          ],
        },
      },
      {
        id: 'l6-matching',
        type: 'matching',
        tier: 'practice',
        title: { ar: 'مطابقة مكونات مكدس AI المحلي', en: 'Matching: Local AI Stack Components' },
        quizQuestionId: 'q-aib100-stack-roles-match',
      },
      {
        id: 'l6-quiz-exit',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة التحقق: رموز الخروج في Linux', en: 'Checkpoint: Linux Exit Codes' },
        quizQuestionId: 'q-aib100-exit-codes',
      },
      {
        id: 'l6-quiz-capstone',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'التحقق الختامي (تقييم ذاتي بالمعيار)', en: 'Capstone Check (Self-Assessment Rubric)' },
        quizQuestionId: 'q-aib100-teachback-env',
      },
      {
        id: 'l6-reflection',
        type: 'reflection',
        tier: 'core',
        title: { ar: 'التأمل الختامي لمقرر AIB-100', en: 'AIB-100 Final Teach-Back Reflection' },
        body: {
          ar: 'رتّب في جملتين خطتك الشخصية عند مواجهة أي خطأ في خادم Linux أو حاوية Docker مستقبلاً (من أين تبدأ وبماذا تتحقق؟).',
          en: 'Summarize in two sentences your personal triage checklist when an AI service or container fails tomorrow.',
        },
      },
      {
        id: 'l6-checkpoint',
        type: 'project_checkpoint',
        tier: 'practice',
        title: { ar: 'الانتقال لمشروع AIB-100 الكامل', en: 'Launch Full AIB-100 Project (Milestone 4)' },
        projectCheckpointConfig: {
          projectSlug: 'linux-ai-service-scaffold',
          milestoneId: 'ms-4',
          summary: {
            ar: 'أنت الآن جاهز لإكمال كل محطات مشروع تأسيس بيئة خدمة AI الخلفية وتوثيق الأدلة والتحقق من معايير القبول.',
            en: 'You are ready to complete all 4 milestones of the AIB-100 workstation project and record your verification evidence.',
          },
        },
      },
      {
        id: 'l6-source',
        type: 'source',
        tier: 'reference',
        title: { ar: 'مرجعية المحتوى والمصادر الرسمية', en: 'Content Source & Official References' },
        body: {
          ar: 'موثّق وفق توثيق Docker و pgvector و Redis و GNU Bash Exit Status.',
          en: 'Verified against official Docker, pgvector, Redis, and GNU Bash Exit Status documentation.',
        },
      },
    ],
  },
};

export const AIB100_LESSONS: Record<string, Lesson> =
  hydrateAib100LessonsWithOsVariants(RAW_AIB100_LESSONS);
