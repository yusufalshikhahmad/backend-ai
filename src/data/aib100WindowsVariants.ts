import {
  ExerciseOsOverride,
  Lesson,
  LessonBlockOsOverride,
  LessonOsOverride,
  ProjectBrief,
  ProjectMilestoneOsOverride,
  ProjectOsOverride,
  QuizQuestion,
  QuestionOsOverride,
  TerminalExercise,
} from '../types/academy';

export interface LessonWindowsBundle {
  lesson: LessonOsOverride;
  blocks: Record<string, LessonBlockOsOverride>;
}

/**
 * Comprehensive, authentic bilingual (AR/EN) Windows (PowerShell 7 + WSL2 Bridge)
 * overrides for all 6 AIB-100 lessons. Canonical IDs remain 100% identical to Linux
 * so mastery, block progress, spaced repetition, and project evidence transfer seamlessly.
 */
export const AIB100_LESSON_WINDOWS_VARIANTS: Record<string, LessonWindowsBundle> = {
  'aib-100-linux-files-terminal': {
    lesson: {
      title: {
        ar: 'الدرس ١: طرفية PowerShell 7، نظام الملفات والمسارات في Windows',
        en: 'Lesson 1: PowerShell 7 Terminal, Windows Filesystem & Path Navigation',
      },
      subtitle: {
        ar: 'تعلّم التنقل في PowerShell 7، التمييز بين المسارات المطلقة والنسبية، وتنظيم بنية خدمة AI بذكاء قبل تشغيلها على خوادم Linux أو WSL2.',
        en: 'Navigate PowerShell 7 confidently, distinguish absolute vs. relative Windows paths, and scaffold AI services ready for both Windows and Linux/WSL2.',
      },
      sourceRef: {
        ar: 'AIB-100 • الدرس ١ (موثّق وفق Microsoft PowerShell 7 Docs و WSL2 Bridge)',
        en: 'AIB-100 • Lesson 1 (Verified against Microsoft PowerShell 7 Docs & WSL2 conventions)',
      },
      wslBridgeNote: {
        ar: 'جسر WSL2 والإنتاج: أوامر PowerShell 7 هنا هي بيئتك المحلية اليومية على Windows، بينما ستعمل حاويات Docker وخوادم الاستدلال غالباً على Linux (أو داخل WSL2 Ubuntu). لاحظ الفروقات السريعة عبر زر مقارنة Linux ↔ Windows.',
        en: 'WSL2 & Production Bridge: PowerShell 7 drives your local Windows workstation, while production Docker containers and GPU servers run Linux (or WSL2 Ubuntu). Use Compare Linux ↔ Windows anytime to map commands.',
      },
    },
    blocks: {
      'l1-why': {
        title: {
          ar: 'لماذا يبدأ مهندس الذكاء الاصطناعي على Windows من PowerShell 7؟',
          en: 'Why AI Backend Engineering on Windows Starts in PowerShell 7',
        },
        body: {
          ar: 'على حاسوبك الشخصي بنظام Windows، تُعد PowerShell 7 الطرفية الحديثة لإدارة مشاريع FastAPI و Python و Docker، مع جسر مباشر إلى WSL2 عندما تحتاج نواة Linux للبطاقات الرسومية والحاويات. عندما يفشل تحميل ملف إعدادات أو وزن نموذج، فإن فحص مجلد العمل الفعلي والملفات المخفية من الطرفية هو أسرع أداة تشخيص لديك.',
          en: 'On a Windows workstation, PowerShell 7 is your primary modern shell for managing FastAPI, Python, and Docker workflows—with a seamless bridge to WSL2 when you need a Linux kernel. When a service fails to locate configs or model weights, inspecting your exact working path and hidden files in the shell is your fastest diagnostic tool.',
        },
        crossOsTip: {
          ar: 'في Linux ستستخدم pwd و ls -la؛ أما في PowerShell 7 فتُستخدم Get-Location (أو pwd) و Get-ChildItem -Force (أو ls -Force).',
          en: 'On Linux you use pwd and ls -la; in PowerShell 7 use Get-Location (pwd) and Get-ChildItem -Force (or ls -Force).',
        },
      },
      'l1-outcome': {
        items: [
          {
            ar: 'تحديد موقعك الفعلي باستخدام Get-Location (pwd) وتمييز المسار المطلق (C:\\...) عن النسبي (.. و .).',
            en: 'Confirm your exact location with Get-Location (pwd) and distinguish absolute (C:\\...) vs. relative (.. / .) paths.',
          },
          {
            ar: 'إظهار الملفات المخفية مثل .env.example و .gitignore عبر Get-ChildItem -Force (أو ls -Force).',
            en: 'Reveal hidden dotfiles such as .env.example and .gitignore using Get-ChildItem -Force (or ls -Force).',
          },
          {
            ar: 'إنشاء بنية مجلدات متداخلة وملفات خدمة جديدة عبر New-Item -ItemType Directory -Force و New-Item.',
            en: 'Scaffold nested AI service directories and files using New-Item -ItemType Directory -Force and New-Item.',
          },
        ],
      },
      'l1-diagram': {
        title: {
          ar: 'تشريح شجرة الملفات لمشروع AI خلفي على Windows',
          en: 'Anatomy of an AI Backend Project Tree on Windows',
        },
        body: {
          ar: 'في Windows تبدأ المسارات المطلقة بحرف القرص مثل C:\\Users\\engineer\\ai-backend. حافظ على نفس البنية القياسية (src\\ و configs\\ و services\\) لتعمل شيفرتك بسلاسة على Windows وداخل حاويات Linux.',
          en: 'Absolute Windows paths begin with a drive root like C:\\Users\\engineer\\ai-backend. Keeping a standardized layout (src\\, configs\\, services\\) ensures seamless parity with Linux containers.',
        },
      },
      'l1-viz': {
        interactiveVizConfig: {
          vizId: 'filesystem-explorer',
          goal: {
            ar: 'تنقّل بين مجلدات المشروع، فعّل إظهار الملفات المخفية (Get-ChildItem -Force)، ولاحظ كيف يتغير تفسير المسار النسبي configs\\model.yaml بتغيّر مجلد العمل.',
            en: 'Switch directories, toggle hidden dotfiles (Get-ChildItem -Force), and observe how the relative path configs\\model.yaml resolves as your working directory changes.',
          },
        },
      },
      'l1-example': {
        language: 'powershell',
        body: {
          ar: 'نبدأ دائماً بـ Get-Location للتأكد من مجلد العمل قبل إنشاء أي مجلدات. نستخدم New-Item -ItemType Directory -Force لإنشاء المجلدات المتداخلة بأمان دون خطأ إذا كانت موجودة، ثم نتحقق بـ Get-ChildItem -Force لإظهار الملفات المخفية.',
          en: 'Always verify your working directory with Get-Location before scaffolding. Pass -ItemType Directory -Force to New-Item to create nested folders idempotently, then verify hidden dotfiles with Get-ChildItem -Force.',
        },
        code: `PS C:\\Users\\engineer\\ai-backend> Get-Location
C:\\Users\\engineer\\ai-backend

PS C:\\Users\\engineer\\ai-backend> New-Item -ItemType Directory -Force -Path services\\rag-api\\configs
PS C:\\Users\\engineer\\ai-backend> New-Item -ItemType File -Path services\\rag-api\\.env.example
PS C:\\Users\\engineer\\ai-backend> Get-ChildItem -Force services\\rag-api
Mode                 Length Name
----                 ------ ----
d-----                      configs
-a---h                    0 .env.example`,
        crossOsTip: {
          ar: 'المكافئ في Linux: mkdir -p services/rag-api/configs && touch services/rag-api/.env.example && ls -la services/rag-api',
          en: 'Linux equivalent: mkdir -p services/rag-api/configs && touch services/rag-api/.env.example && ls -la services/rag-api',
        },
      },
      'l1-predict': {
        predictionConfig: {
          prompt: {
            ar: 'إذا كنت تقف الآن في المسار C:\\Users\\engineer\\ai-backend ونفّذت أوامر PowerShell التالية بالتسلسل، فما الناتج الذي سيطبعه Get-Location في النهاية؟',
            en: 'If your starting location is C:\\Users\\engineer\\ai-backend and you run these PowerShell commands in sequence, what will Get-Location print?',
          },
          snippet: `Set-Location services\\rag-api
Set-Location ..
Get-Location`,
          options: [
            { ar: 'C:\\Users\\engineer\\ai-backend\\services\\rag-api', en: 'C:\\Users\\engineer\\ai-backend\\services\\rag-api' },
            { ar: 'C:\\Users\\engineer\\ai-backend\\services', en: 'C:\\Users\\engineer\\ai-backend\\services' },
            { ar: 'C:\\Users\\engineer\\ai-backend', en: 'C:\\Users\\engineer\\ai-backend' },
            { ar: 'C:\\Users\\engineer', en: 'C:\\Users\\engineer' },
          ],
          correctIndex: 1,
          hint: {
            ar: 'الأمر Set-Location services\\rag-api ينقلك مستويين للأسفل، بينما Set-Location .. يصعد بك مستوى واحداً فقط.',
            en: 'Set-Location services\\rag-api descends two levels, whereas Set-Location .. climbs up only one level.',
          },
          explanation: {
            ar: 'الناتج هو C:\\Users\\engineer\\ai-backend\\services لأنك نزلت مستويين ثم صعدت مستوى واحداً باستخدام ..',
            en: 'Correct: C:\\Users\\engineer\\ai-backend\\services — you descended two levels and climbed back up one level with ..',
          },
        },
      },
      'l1-terminal': {
        title: {
          ar: 'التطبيق الموجه والتحدي العملي (محاكي PowerShell 7 الآمن)',
          en: 'Guided Lab & Challenge (Safe PowerShell 7 Terminal)',
        },
        body: {
          ar: 'نفّذ المهمة داخل محاكي PowerShell 7 الآمن: 1) شغّل Get-ChildItem -Force لاستكشاف الملفات المخفية، 2) أنشئ المجلد services\\agent-worker عبر New-Item -ItemType Directory -Force، 3) أنشئ داخله الملف README.md.',
          en: 'Complete the task inside the virtual PowerShell 7 sandbox: 1) run Get-ChildItem -Force to inspect hidden dotfiles, 2) create services\\agent-worker with New-Item -ItemType Directory -Force, 3) create README.md inside it.',
        },
        terminalConfig: {
          exerciseId: 'ex-aib100-nav-tree',
          goal: {
            ar: 'تشغيل Get-ChildItem -Force وإنشاء C:\\Users\\engineer\\ai-backend\\services\\agent-worker\\README.md',
            en: 'Run Get-ChildItem -Force and create C:\\Users\\engineer\\ai-backend\\services\\agent-worker\\README.md',
          },
          requiredFiles: ['/home/engineer/ai-backend/services/agent-worker/README.md'],
          hints: [
            {
              ar: 'تحقق من الملفات المخفية أولاً عبر Get-ChildItem -Force (أو اختصارها ls -Force).',
              en: 'Inspect hidden dotfiles first using Get-ChildItem -Force (or alias ls -Force).',
            },
            {
              ar: 'أنشئ المجلد المتداخل عبر New-Item -ItemType Directory -Force -Path services\\agent-worker.',
              en: 'Create nested folders with New-Item -ItemType Directory -Force -Path services\\agent-worker.',
            },
            {
              ar: 'التسلسل: Get-ChildItem -Force ثم New-Item -ItemType Directory -Force services\\agent-worker ثم New-Item services\\agent-worker\\README.md',
              en: 'Sequence: Get-ChildItem -Force, New-Item -ItemType Directory -Force services\\agent-worker, New-Item services\\agent-worker\\README.md',
            },
          ],
        },
      },
      'l1-flashcards': {
        flashcards: [
          {
            id: 'fc-pwd',
            tag: 'navigation',
            front: {
              ar: 'ما الفرق بين Get-Location و Get-ChildItem -Force في PowerShell 7؟',
              en: 'What is the core difference between Get-Location and Get-ChildItem -Force in PowerShell 7?',
            },
            back: {
              ar: 'Get-Location (pwd) يطبع مسارك الحالي بالكامل؛ Get-ChildItem -Force (gci -Force) يسرد الملفات بما فيها المخفية مثل .env.',
              en: 'Get-Location (pwd) prints your current path; Get-ChildItem -Force (gci -Force) lists directory entries including hidden dotfiles like .env.',
            },
          },
          {
            id: 'fc-dots',
            tag: 'paths',
            front: {
              ar: 'إلامَ يشير الرمزان . و .. في مسارات Windows و Linux؟',
              en: 'What do . and .. denote in both Windows and Linux paths?',
            },
            back: {
              ar: 'النقطة (.) = المجلد الحالي، والنقطتان (..) = المجلد الأب المباشر — وتعمل بنفس الطريقة في PowerShell و Bash.',
              en: 'Single dot (.) = current directory; double dot (..) = parent directory — identical in PowerShell and Bash.',
            },
          },
          {
            id: 'fc-mkdirp',
            tag: 'scaffolding',
            front: {
              ar: 'لماذا نمرّر -Force مع New-Item -ItemType Directory؟',
              en: 'Why pass -Force to New-Item -ItemType Directory?',
            },
            back: {
              ar: 'تنشئ المجلدات الأبوية المفقودة تلقائياً ولا تعيد خطأ إذا كان المجلد موجوداً مسبقاً (مثل mkdir -p في Linux).',
              en: 'It creates missing parent folders automatically and stays idempotent if the folder already exists (like Linux mkdir -p).',
            },
          },
        ],
      },
      'l1-misconceptions': {
        misconceptions: [
          {
            mistake: {
              ar: 'استخدام ls -la داخل PowerShell وتوقّع عملها كما في Bash.',
              en: 'Typing Bash flags like ls -la in PowerShell expecting identical behavior.',
            },
            correction: {
              ar: 'في PowerShell الأمر ls هو اسم مستعار لـ Get-ChildItem، لذلك استخدم Get-ChildItem -Force أو ls -Force لإظهار الملفات المخفية.',
              en: 'In PowerShell, ls is an alias for Get-ChildItem—use Get-ChildItem -Force (or ls -Force) to show hidden files.',
            },
          },
          {
            mistake: {
              ar: 'كتابة فواصل \\ ثابتة داخل كود Python بدل pathlib.Path.',
              en: 'Hardcoding Windows backslashes \\ inside Python strings instead of pathlib.Path.',
            },
            correction: {
              ar: 'استخدم دائماً pathlib.Path في Python كي يعمل نفس المسار على Windows وداخل حاويات Linux بدون تعديل.',
              en: 'Always use Python pathlib.Path so file paths run cleanly on both Windows workstations and Linux containers.',
            },
          },
        ],
      },
      'l1-instructor': {
        instructorNoteConfig: {
          pedagogyGoal: {
            ar: 'ترسيخ النموذج الذهني لشجرة المسارات في PowerShell 7 مع فهم التناظر المباشر مع Linux.',
            en: 'Lock in the filesystem mental model in PowerShell 7 while building fluency with Linux server equivalents.',
          },
          pacingTip: {
            ar: 'جرّب Set-Location .. في المستكشف التفاعلي ثم افتح جدول مقارنة Linux ↔ Windows لترسيخ التناظر.',
            en: 'Try Set-Location .. in the explorer and open the Compare Linux ↔ Windows reference drawer to lock in cross-OS parity.',
          },
          commonStumble: {
            ar: 'نسيان -Force في Get-ChildItem يخفي ملفات .env و .gitignore أحياناً في مشاريع Windows.',
            en: 'Omitting -Force on Get-ChildItem hides dotfiles like .env when marked hidden on Windows.',
          },
        },
      },
    },
  },

  'aib-100-files-env-secrets': {
    lesson: {
      title: {
        ar: 'الدرس ٢: إدارة الملفات، متغيرات البيئة ($env:)، وأمان .env في Windows',
        en: 'Lesson 2: File Inspection, PowerShell $env: Variables & .env Hygiene',
      },
      subtitle: {
        ar: 'كيف تقرأ وتكتب ملفات الإعداد بـ Get-Content و Set-Content وتضبط متغيرات البيئة عبر $env:KEY مع حماية الأسرار من Git.',
        en: 'Read and write config files via Get-Content / Set-Content, set session vars via $env:KEY, and keep secrets out of Git.',
      },
      sourceRef: {
        ar: 'AIB-100 • الدرس ٢ (موثّق وفق Twelve-Factor Config وتوثيق PowerShell $env: و Git)',
        en: 'AIB-100 • Lesson 2 (Verified against Twelve-Factor Config, PowerShell about_Environment_Variables & Git)',
      },
      wslBridgeNote: {
        ar: 'تنبيه عبر الأنظمة: المتغير $env:MODEL_PORT = "8080" يعمل داخل جلسة PowerShell الحالية فقط (مثل export MODEL_PORT=8080 في Bash). عند الانتقال إلى WSL2 أو Docker استخدم صيغة Linux أو ملف .env المستبعد.',
        en: 'Cross-OS Note: $env:MODEL_PORT = "8080" scopes to your active PowerShell session (just like bash export MODEL_PORT=8080). When launching Docker or WSL2, pass --env-file .env or export inside Bash.',
      },
    },
    blocks: {
      'l2-why': {
        body: {
          ar: 'في هندسة خدمات الذكاء الاصطناعي على Windows، نمرّر مفاتيح النماذج وإعدادات المنافذ عبر متغيرات البيئة ($env:) وملف .env محلي بدلاً من كتابتها داخل ملفات Python. هذا يفصل الشيفرة القابلة للمشاركة عن أسرار التشغيل ويجعل مشروعك متوافقاً مع خوادم Linux.',
          en: 'On Windows AI workstations, model keys and server ports are injected via PowerShell $env: variables or a local .env file rather than hardcoded in Python—isolating secrets from Git and matching Linux production behavior.',
        },
      },
      'l2-outcome': {
        items: [
          {
            ar: 'فحص ملفات الإعداد والقوالب عبر Get-Content دون تعديلها.',
            en: 'Inspect config files and templates non-destructively using Get-Content.',
          },
          {
            ar: 'التمييز الصارم بين .env.example (يُرفع لـ Git) و .env (يُستبعد عبر .gitignore).',
            en: 'Strictly distinguish .env.example (committed) from .env (excluded via .gitignore).',
          },
          {
            ar: 'ضبط متغيرات البيئة للجلسة عبر $env:KEY = "VALUE" وفحصها عبر Get-ChildItem Env: و Write-Output $env:KEY.',
            en: 'Set session runtime variables via $env:KEY = "VALUE" and verify with Get-ChildItem Env: and Write-Output $env:KEY.',
          },
        ],
      },
      'l2-callout': {
        title: {
          ar: 'تحذير أمني: الفرق بين Set-Content و Add-Content (أو > و >>)',
          en: 'Safety Warning: Set-Content (>) Overwrites vs Add-Content (>>) Appends',
        },
        body: {
          ar: 'الأمر Set-Content (أو >) يستبدل محتوى الملف بالكامل، بينما Add-Content (أو >>) يضيف سطراً جديداً في نهايته دون مسح السطور السابقة. تحقّق دائماً بـ Get-Content بعد الكتابة.',
          en: 'Set-Content (or >) overwrites the entire file, whereas Add-Content (or >>) appends without wiping existing lines. Always verify with Get-Content afterwards.',
        },
      },
      'l2-predict': {
        predictionConfig: {
          prompt: {
            ar: 'افترض أن $env:MODEL_PORT غير مضبوط مسبقاً في PowerShell. ماذا سيطبع الأمر الأخير في هذا التسلسل؟',
            en: 'Assume $env:MODEL_PORT is initially unset in PowerShell. What will the final command print?',
          },
          snippet: `$env:MODEL_PORT = "8080"
Set-Content .env "MODEL_PORT=9000"
Write-Output $env:MODEL_PORT`,
          options: [
            { ar: '9000 (لأن كتابة ملف .env تحدّث $env: تلقائياً)', en: '9000 (because writing .env auto-updates $env:)' },
            { ar: '8080 (لأن حفظ ملف .env على القرص لا يغيّر متغيرات جلسة PowerShell)', en: '8080 (because writing .env on disk does not auto-load into PowerShell $env:)' },
            { ar: 'فارغ (سيتم مسح المتغير)', en: 'Empty (the variable gets cleared)' },
            { ar: 'MODEL_PORT=9000', en: 'MODEL_PORT=9000' },
          ],
          correctIndex: 1,
          hint: {
            ar: 'كتابة ملف .env على القرص لا تغيّر ذاكرة Env: في جلسة PowerShell إلا إذا حمّلها التطبيق أو أسندتها بـ $env:.',
            en: 'Writing a text file on disk never mutates active PowerShell Env: memory unless explicitly loaded.',
          },
          explanation: {
            ar: 'سيطبع 8080 لأن $env:MODEL_PORT = "8080" ضبط قيمة الجلسة، بينما Set-Content .env يحفظ النص على القرص فقط إلى أن يقرأه التطبيق.',
            en: 'It prints 8080 because $env:MODEL_PORT set session memory, while Set-Content .env only persisted text to disk.',
          },
        },
      },
      'l2-terminal': {
        title: {
          ar: 'تمرين عملي (PowerShell 7): تهيئة .env وضبط $env:MODEL_PORT',
          en: 'Hands-on Exercise (PowerShell 7): Configure .env & Set $env:MODEL_PORT',
        },
        body: {
          ar: 'في محاكي PowerShell: 1) اقرأ .env.example عبر Get-Content، 2) أنشئ .env وفيه MODEL_PORT=8080 بـ Set-Content، 3) اضبط $env:MODEL_PORT = "8080".',
          en: 'In the PowerShell sandbox: 1) read .env.example with Get-Content, 2) write MODEL_PORT=8080 into .env with Set-Content, 3) set $env:MODEL_PORT = "8080".',
        },
        terminalConfig: {
          exerciseId: 'ex-aib100-env-config',
          goal: {
            ar: 'وجود MODEL_PORT=8080 داخل .env وضبط $env:MODEL_PORT = "8080" في جلسة PowerShell',
            en: '.env contains MODEL_PORT=8080 and PowerShell $env:MODEL_PORT equals 8080',
          },
          hints: [
            {
              ar: 'ابدأ بفحص القالب: Get-Content .env.example و Get-Content .gitignore',
              en: 'Start by checking templates: Get-Content .env.example and Get-Content .gitignore',
            },
            {
              ar: 'اكتب الإعداد في .env عبر Set-Content ثم اضبط متغير البيئة عبر $env:MODEL_PORT = "8080".',
              en: 'Write .env with Set-Content, then set the session variable via $env:MODEL_PORT = "8080".',
            },
            {
              ar: 'نفّذ: Set-Content .env "MODEL_PORT=8080" ثم $env:MODEL_PORT = "8080"',
              en: 'Run: Set-Content .env "MODEL_PORT=8080" then $env:MODEL_PORT = "8080"',
            },
          ],
        },
      },
      'l2-misconceptions': {
        misconceptions: [
          {
            mistake: {
              ar: 'وضع مفاتيح API حقيقية داخل .env.example أو الكود للاختبار السريع.',
              en: 'Putting real API keys inside .env.example or Python files for quick testing.',
            },
            correction: {
              ar: 'بمجرد رفع المفتاح لـ GitHub يصبح مكشوفاً في السجل؛ استبدله فوراً واحصره في .env المستبعد.',
              en: 'Once pushed to GitHub, a key is exposed in commit history; rotate it and keep secrets in ignored .env.',
            },
          },
          {
            mistake: {
              ar: 'كتابة export MODEL_PORT=8080 داخل PowerShell أو نسيان البادئة $env:.',
              en: 'Typing Bash export MODEL_PORT=8080 in PowerShell or writing $MODEL_PORT without $env:.',
            },
            correction: {
              ar: 'المتغير العادي $MODEL_PORT محلي للسكربت ولا ترثه عمليات Python؛ يجب استخدام $env:MODEL_PORT = "8080" لترثه العمليات الفرعية.',
              en: 'A plain $MODEL_PORT variable is PowerShell-local and NOT inherited by Python child processes—always use $env:MODEL_PORT = "8080".',
            },
          },
        ],
      },
    },
  },

  'aib-100-permissions-pipes-logs': {
    lesson: {
      title: {
        ar: 'الدرس ٣: أذونات NTFS (icacls)، سياسة التنفيذ، الأنابيب (Pipes)، وتحليل السجلات',
        en: 'Lesson 3: Windows ACLs (icacls), Execution Policy, PowerShell Pipes & Log Analysis',
      },
      subtitle: {
        ar: 'احمِ ملفات الأسرار بـ icacls، اضبط صلاحية تشغيل السكربتات (Set-ExecutionPolicy)، وصفّ السجلات عبر Select-String و Measure-Object.',
        en: 'Lock down secrets with icacls, configure script execution safely, and filter logs via PowerShell pipelines with Select-String and Measure-Object.',
      },
      sourceRef: {
        ar: 'AIB-100 • الدرس ٣ (موثّق وفق Microsoft icacls / Select-String / Execution Policies Docs)',
        en: 'AIB-100 • Lesson 3 (Verified against Microsoft icacls, Select-String & Execution Policies docs)',
      },
      wslBridgeNote: {
        ar: 'مقارنة الصلاحيات: يستخدم Windows قوائم التحكم بالوصول (NTFS ACLs عبر icacls) وسياسة تشغيل السكربتات (Set-ExecutionPolicy)، بينما يستخدم Linux أرقام chmod مثل 600 و 755. كلاهما يطبق مبدأ أقل صلاحية (Least Privilege).',
        en: 'Permissions Bridge: Windows secures files with NTFS ACLs (icacls) and script policies (Set-ExecutionPolicy), whereas Linux uses numeric chmod modes (600 / 755). Both enforce Least Privilege.',
      },
    },
    blocks: {
      'l3-why': {
        title: {
          ar: 'لماذا يمنع PowerShell تشغيل سكربت .ps1 أو يكشف ملف أسرار بدون ACL صارم؟',
          en: 'Why Windows Blocks .ps1 Scripts or Exposes Unprotected Secrets',
        },
        body: {
          ar: 'على محطات Windows، يمنع PowerShell افتراضياً تشغيل السكربتات المحلية (Restricted ExecutionPolicy) لحمايتك، كما يرث ملف .env صلاحيات قراءة واسعة إذا لم تُقيّد عبر icacls. وعندما تمتلئ السجلات بآلاف الأسطر، تمنحك أنابيب PowerShell (Get-Content | Select-String | Measure-Object) تصفية فورية للأخطاء.',
          en: 'On Windows hosts, PowerShell blocks unsigned .ps1 scripts by default, while inherited NTFS permissions can expose .env to other local accounts unless locked with icacls. Meanwhile, PowerShell pipelines (Get-Content | Select-String | Measure-Object) isolate ERROR lines in seconds.',
        },
      },
      'l3-outcome': {
        items: [
          {
            ar: 'تقييد صلاحية ملف الأسرار .env للمستخدم الحالي فقط عبر icacls (ما يعادل chmod 600 في Linux).',
            en: 'Restrict .env access strictly to the current user with icacls (Windows equivalent of Linux chmod 600).',
          },
          {
            ar: 'تمكين تشغيل سكربتات المشروع المحلية بأمان عبر Set-ExecutionPolicy RemoteSigned -Scope CurrentUser.',
            en: 'Enable local project scripts safely via Set-ExecutionPolicy RemoteSigned -Scope CurrentUser.',
          },
          {
            ar: 'تصفية السجلات وعدّ النتائج عبر Get-Content -Tail و Select-String (sls) و Measure-Object -Line.',
            en: 'Filter and count log lines using Get-Content -Tail, Select-String (sls), and Measure-Object -Line.',
          },
        ],
      },
      'l3-trace': {
        title: {
          ar: 'تتبّع خط أنابيب تصفية السجلات في PowerShell 7 خطوة بخطوة',
          en: 'Step-by-Step PowerShell 7 Log Pipeline Trace',
        },
        codeTraceConfig: {
          language: 'powershell',
          summary: {
            ar: 'في PowerShell تمرّر الأنابيب | كائنات منظّمة بين الأوامر لتقليص البيانات وعدّ الأخطاء بدون ملفات مؤقتة.',
            en: 'PowerShell pipelines pass structured objects from stage to stage, isolating and counting errors without temporary files.',
          },
          steps: [
            {
              code: 'Get-Content logs\\api.log -Tail 200',
              stateTag: '200 lines',
              explanation: {
                ar: 'يقرأ آخر 200 سطر فقط من نهاية السجل (المكافئ لـ tail -n 200 في Linux).',
                en: 'Reads only the newest 200 lines from the tail of the log (equivalent to Linux tail -n 200).',
              },
            },
            {
              code: '| Select-String "ERROR"',
              stateTag: 'filtered',
              explanation: {
                ar: 'يصفّي الأسطر المطابقة لكلمة ERROR (المكافئ لـ grep ERROR في Linux، واختصاره sls).',
                en: 'Filters lines matching ERROR (equivalent to Linux grep ERROR; alias: sls).',
              },
            },
            {
              code: '| Measure-Object -Line',
              stateTag: 'count: 2',
              explanation: {
                ar: 'يحسب عدد الأسطر المطابقة للمراقبة أو فحوصات CI (المكافئ لـ wc -l).',
                en: 'Counts matching lines for monitoring and CI healthchecks (equivalent to wc -l).',
              },
            },
          ],
        },
        crossOsTip: {
          ar: 'المكافئ في Linux: tail -n 200 logs/api.log | grep ERROR | wc -l',
          en: 'Linux equivalent: tail -n 200 logs/api.log | grep ERROR | wc -l',
        },
      },
      'l3-callout': {
        title: {
          ar: 'قاعدة أمان: لا تمنح صلاحية Everyone:F أو Bypass الدائم كحل سريع',
          en: 'Security Rule: Never Grant Everyone:F or Global Bypass as a Quick Fix',
        },
        body: {
          ar: 'فتح ملفات الأسرار للجميع عبر icacls (أو chmod 777 في Linux) أو تعطيل الحماية الشاملة لـ PowerShell يخلق ثغرة أمنية. التزم دائماً بأقل صلاحية: المالك فقط للأسرار و RemoteSigned للنطاق CurrentUser.',
          en: 'Granting Everyone Full Control (the Windows equivalent of chmod 777) or disabling execution policies globally introduces real security risk. Always enforce Least Privilege: owner-only ACLs for secrets and CurrentUser RemoteSigned for scripts.',
        },
      },
      'l3-predict': {
        predictionConfig: {
          prompt: {
            ar: 'إذا كان ملف logs\\api.log يحتوي سطرين فيهما ERROR وسطرين فيهما INFO وسطر WARN، ماذا يطبع خط أنابيب PowerShell التالي؟',
            en: 'Given logs\\api.log contains 2 ERROR lines, 2 INFO lines, and 1 WARN line, what does this PowerShell pipeline output?',
          },
          snippet: `Get-Content logs\\api.log | Select-String "ERROR" | Measure-Object -Line`,
          options: [
            { ar: '5 (مجموع كل أسطر الملف)', en: '5 (total lines in the file)' },
            { ar: '2 (عدد الأسطر المطابقة لكلمة ERROR فقط)', en: '2 (count of lines matching ERROR)' },
            { ar: 'يطبع نص الأخطاء بالكامل بدون عدد', en: 'Prints the full error text without counting' },
            { ar: 'خطأ لأن Select-String لا يقبل أنبوباً', en: 'Syntax error because Select-String cannot accept piped input' },
          ],
          correctIndex: 1,
          hint: {
            ar: 'Select-String "ERROR" يصفّي التدفق إلى سطرين أولاً، ثم يعدّهما Measure-Object -Line.',
            en: 'Select-String "ERROR" filters the stream down to 2 lines first, then Measure-Object -Line counts them.',
          },
          explanation: {
            ar: 'الناتج هو 2. كل مرحلة في أنبوب PowerShell تعالج مخرجات المرحلة السابقة خطوة بخطوة.',
            en: 'Output is 2. Each stage in a PowerShell pipeline transforms the objects emitted by the previous cmdlet.',
          },
        },
      },
      'l3-terminal': {
        title: {
          ar: 'تمرين عملي (PowerShell 7): تصفية السجلات وتأمين الصلاحيات',
          en: 'Hands-on Exercise (PowerShell 7): Filter Logs & Secure Permissions',
        },
        body: {
          ar: 'نفّذ المطلوب في PowerShell: 1) صفّ الأخطاء بـ Get-Content logs\\api.log | Select-String ERROR، 2) قيّد .env للمالك عبر icacls .env /inheritance:r /grant:r engineer:F، 3) فعّل تشغيل السكربتات عبر Set-ExecutionPolicy RemoteSigned -Scope CurrentUser.',
          en: 'Execute in PowerShell: 1) filter errors via Get-Content logs\\api.log | Select-String ERROR, 2) lock .env via icacls .env /inheritance:r /grant:r engineer:F, 3) enable local scripts via Set-ExecutionPolicy RemoteSigned -Scope CurrentUser.',
        },
        terminalConfig: {
          exerciseId: 'ex-aib100-logs-perms',
          goal: {
            ar: 'تصفية السجل بـ Select-String ERROR، تأمين .env عبر icacls، وتفعيل Set-ExecutionPolicy لسكربت التشغيل',
            en: 'Filter logs with Select-String ERROR, lock .env via icacls, and enable script execution via Set-ExecutionPolicy',
          },
          hints: [
            {
              ar: 'ابدأ بعزل أسطر الخطأ بـ Select-String ثم طبّق أقل صلاحية على .env وفعّل تنفيذ scripts\\start.ps1.',
              en: 'Start by isolating ERROR lines with Select-String, then lock down .env and enable scripts\\start.ps1.',
            },
            {
              ar: 'الأمر icacls .env /inheritance:r /grant:r engineer:F يكافئ chmod 600، و Set-ExecutionPolicy RemoteSigned -Scope CurrentUser يتيح تشغيل السكربتات المحلية.',
              en: 'icacls .env /inheritance:r /grant:r engineer:F equals chmod 600, and Set-ExecutionPolicy RemoteSigned -Scope CurrentUser enables local script execution.',
            },
            {
              ar: 'نفّذ: Get-Content logs\\api.log | Select-String ERROR ثم icacls .env /inheritance:r /grant:r engineer:F ثم Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
              en: 'Run: Get-Content logs\\api.log | Select-String ERROR, icacls .env /inheritance:r /grant:r engineer:F, and Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
            },
          ],
        },
      },
    },
  },

  'aib-100-python-toolchains': {
    lesson: {
      title: {
        ar: 'الدرس ٤: بيئات Python المعزولة على Windows — py و .venv\\Scripts\\Activate.ps1 و uv',
        en: 'Lesson 4: Isolated Python Toolchains on Windows — py, .venv & uv',
      },
      subtitle: {
        ar: 'اعزل مشاريع FastAPI و PyTorch على Windows باستخدام uv أو py -m venv وتفعيل .venv\\Scripts\\Activate.ps1 مع pyproject.toml و uv.lock.',
        en: 'Isolate FastAPI and PyTorch projects on Windows using uv or py -m venv, Activate.ps1, pyproject.toml, and uv.lock.',
      },
      wslBridgeNote: {
        ar: 'فرق مهم في مسار التفعيل: على Windows يُفعَّل .venv عبر .venv\\Scripts\\Activate.ps1، بينما على Linux/WSL2 يُفعَّل عبر source .venv/bin/activate. أما أداة uv run فتتولى ذلك تلقائياً على النظامين!',
        en: 'Key Activation Difference: On Windows activate via .venv\\Scripts\\Activate.ps1; on Linux/WSL2 via source .venv/bin/activate. Better yet, uv run works identically across both OSes!',
      },
    },
    blocks: {
      'l4-why': {
        body: {
          ar: 'تثبيت الحزم مباشرةً في Python العام على Windows يسبب تضارباً فورياً بين مشاريع تحتاج إصدارات مختلفة من pydantic أو PyTorch. الحل الهندسي الدائم هو عزل كل خدمة داخل .venv خاص بها وإدارتها عبر pyproject.toml و uv.lock، مما يضمن أيضاً توافق المشروع عند تشغيله داخل حاوية Linux.',
          en: 'Installing packages globally into Windows Python quickly triggers version conflicts between pydantic or PyTorch services. Isolating every project inside its own .venv managed by pyproject.toml and uv.lock keeps local dev clean and matches Linux CI/Docker builds.',
        },
      },
      'l4-outcome': {
        items: [
          {
            ar: 'فهم سبب تجنّب pip العام على Windows وأهمية عزل كل خدمة داخل .venv.',
            en: 'Explain why global pip installs cause conflicts on Windows and why per-project .venv isolation is mandatory.',
          },
          {
            ar: 'إنشاء وتفعيل بيئة .venv على PowerShell عبر py -m venv .venv و .\\.venv\\Scripts\\Activate.ps1 أو استخدام uv.',
            en: 'Create and activate .venv in PowerShell via py -m venv .venv and .\\.venv\\Scripts\\Activate.ps1, or automate via uv.',
          },
          {
            ar: 'التمييز بين أدوار pyproject.toml و uv.lock واستبعاد .venv/ في .gitignore.',
            en: 'Differentiate pyproject.toml, uv.lock, and gitignored .venv/ folders.',
          },
        ],
      },
      'l4-host-callout': {
        title: {
          ar: 'مرجع تشغيل على جهازك الحقيقي (Windows PowerShell 7)',
          en: 'Host CLI Reference (Run on Real Windows PowerShell 7)',
        },
        body: {
          ar: 'ملاحظة شفافية: أوامر uv و venv التالية تُنفّذ على PowerShell 7 في جهازك الحقيقي: powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex" ثم uv init ai-api; cd ai-api; uv add fastapi uvicorn; uv run uvicorn main:app (أو بالطريقة الكلاسيكية: py -m venv .venv ثم .\\.venv\\Scripts\\Activate.ps1).',
          en: 'Scope note: Run these uv/venv commands in your real Windows PowerShell 7 terminal: powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex" then uv init ai-api; cd ai-api; uv add fastapi uvicorn; uv run uvicorn main:app (classic venv: py -m venv .venv then .\\.venv\\Scripts\\Activate.ps1).',
        },
        crossOsTip: {
          ar: 'على Linux/WSL2: curl -LsSf https://astral.sh/uv/install.sh | sh وتفعيل البيئة عبر source .venv/bin/activate.',
          en: 'On Linux/WSL2: curl -LsSf https://astral.sh/uv/install.sh | sh and activate via source .venv/bin/activate.',
        },
      },
    },
  },

  'aib-100-cpu-gpu-pytorch': {
    lesson: {
      title: {
        ar: 'الدرس ٥: عتاد CPU مقابل GPU وفحص PyTorch و CUDA على Windows و WSL2',
        en: 'Lesson 5: CPU vs GPU Hardware & PyTorch CUDA Verification on Windows & WSL2',
      },
      subtitle: {
        ar: 'افهم كيف يتكامل NVIDIA Game Ready/Studio Driver على Windows مع CUDA و WSL2، وتحقّق من جهاز PyTorch بأمان دون انهيار على أجهزة CPU.',
        en: 'Understand how the Windows NVIDIA Driver powers both native Windows and WSL2 CUDA workloads, and write resilient PyTorch device checks.',
      },
      wslBridgeNote: {
        ar: 'قاعدة WSL2 الذهبية لـ GPU: ثبّت سائق NVIDIA على Windows فقط — ولا تثبّت سائق Linux GPU داخل WSL2! سيقوم Windows بتمرير CUDA تلقائياً إلى Ubuntu داخل WSL2 وحاويات Docker.',
        en: 'Golden WSL2 GPU Rule: Install the NVIDIA Driver on Windows Host ONLY — never install a Linux display driver inside WSL2! Windows automatically forwards CUDA into WSL2 Ubuntu and Docker.',
      },
    },
    blocks: {
      'l5-host-code': {
        language: 'powershell',
        title: {
          ar: 'أمر التحقق القياسي على Windows PowerShell 7',
          en: 'Real Windows PowerShell Host Verification Snippet',
        },
        body: {
          ar: 'على جهاز Windows مزوّد ببطاقة NVIDIA، نفّذ nvidia-smi مباشرةً في PowerShell 7 ثم تحقّق بسطر بايثون واحد من رؤية PyTorch للبطاقة (ويعمل نفس الأمر داخل WSL2 أيضاً).',
          en: 'On a Windows workstation with an NVIDIA GPU, run nvidia-smi right in PowerShell 7 followed by a one-line PyTorch check inside .venv (identical inside WSL2).',
        },
        code: `PS C:\\Users\\engineer\\ai-backend> nvidia-smi
PS C:\\Users\\engineer\\ai-backend> uv run python -c "import torch; d=torch.device('cuda' if torch.cuda.is_available() else 'cpu'); print('device:', d, 'count:', torch.cuda.device_count())"`,
      },
    },
  },

  'aib-100-local-ai-stack-debug': {
    lesson: {
      title: {
        ar: 'الدرس ٦: مكدس AI المحلي على Windows (Docker Desktop/WSL2، Ollama، pgvector، Redis) والتشخيص',
        en: 'Lesson 6: Local AI Stack on Windows (Docker Desktop/WSL2, Ollama, pgvector, Redis) & Debugging',
      },
      subtitle: {
        ar: 'شغّل مكدس الذكاء الاصطناعي عبر Docker Desktop (محرك WSL2) و Ollama، وطبّق حلقة تشخيص الأعطال المنهجية في PowerShell 7.',
        en: 'Orchestrate your local AI stack via Docker Desktop (WSL2 backend) and Ollama, then apply systematic troubleshooting in PowerShell 7.',
      },
      wslBridgeNote: {
        ar: 'أداء الملفات على Windows + Docker: عند تشغيل قواعد بيانات أو تدريب كثيف عبر Docker Desktop مع WSL2، خزّن ملفات المشروع داخل نظام ملفات WSL2 (~/projects) لتفادي بطء I/O عبر /mnt/c.',
        en: 'Windows + Docker Performance Tip: For heavy Postgres volumes or ML datasets with Docker Desktop (WSL2 backend), store project repos inside the WSL2 filesystem (~/projects) rather than /mnt/c for fast I/O.',
      },
    },
    blocks: {
      'l6-outcome': {
        items: [
          {
            ar: 'تمييز أدوار ومنافذ Docker Desktop (WSL2) و Ollama و PostgreSQL+pgvector و Redis.',
            en: 'Distinguish roles and ports of Docker Desktop (WSL2), Ollama, PostgreSQL+pgvector, and Redis.',
          },
          {
            ar: 'فحص العمليات النشطة عبر Get-Process والمنافذ عبر Get-NetTCPConnection وتفسير $LASTEXITCODE (0 مقابل غير الصفر).',
            en: 'Inspect processes via Get-Process, ports via Get-NetTCPConnection, and $LASTEXITCODE (0 vs non-zero).',
          },
          {
            ar: 'تطبيق حلقة التشخيص المنهجية في PowerShell لإصلاح عطل مركّب (صلاحية .env + متغير $env:MODEL_API_KEY مفقود).',
            en: 'Execute a structured PowerShell debugging loop to repair a multi-cause startup failure.',
          },
        ],
      },
      'l6-diagram-debug': {
        title: {
          ar: 'منهجية تشخيص أعطال الخدمات في PowerShell 7 و Windows',
          en: 'Windows & PowerShell 7 AI Service Troubleshooting Loop',
        },
        body: {
          ar: 'تسلسل التشخيص الآمن: Get-Location / Get-ChildItem -Force ← Get-Process / Get-NetTCPConnection ← Get-Content -Tail | Select-String ← icacls / $env:.',
          en: 'Evidence-driven triage moves sequentially: Get-Location / Get-ChildItem -Force → Get-Process → Get-Content -Tail | Select-String → targeted icacls / $env: repair.',
        },
      },
      'l6-terminal': {
        title: {
          ar: 'تحدي مستقل (PowerShell 7): أصلح خدمة الإقلاع المعطّلة',
          en: 'Independent Challenge (PowerShell 7): Repair the Broken Startup',
        },
        body: {
          ar: 'في هذا السيناريو، ملف .env مغلق بدون صلاحية قراءة ومتغير $env:MODEL_API_KEY مفقود. افحص العمليات بـ Get-Process، راجع السجل بـ Get-Content logs\\api.log -Tail 3، أصلح .env عبر icacls، واضبط $env:MODEL_API_KEY = "local-dev-key".',
          en: 'In this broken workspace, .env denies read access and $env:MODEL_API_KEY is unset. Inspect Get-Process, check Get-Content logs\\api.log -Tail 3, restore .env via icacls, and set $env:MODEL_API_KEY = "local-dev-key".',
        },
        terminalConfig: {
          exerciseId: 'ex-aib100-debug-crash',
          goal: {
            ar: 'فحص Get-Process، إصلاح صلاحية .env عبر icacls، وضبط $env:MODEL_API_KEY = "local-dev-key"',
            en: 'Inspect Get-Process, restore .env ACL via icacls, and set $env:MODEL_API_KEY = "local-dev-key"',
          },
          hints: [
            {
              ar: 'تحقق أولاً من العمليات وآخر أسطر السجل عبر Get-Process و Get-Content logs\\api.log -Tail 3.',
              en: 'Inspect active/exited processes and recent logs first with Get-Process and Get-Content logs\\api.log -Tail 3.',
            },
            {
              ar: 'هناك خطآن: صلاحية .env مقفلة وغياب المتغير $env:MODEL_API_KEY.',
              en: 'Two faults exist: locked .env permissions and unset $env:MODEL_API_KEY.',
            },
            {
              ar: 'الإصلاح: icacls .env /inheritance:r /grant:r engineer:F ثم $env:MODEL_API_KEY = "local-dev-key"',
              en: 'Repair: icacls .env /inheritance:r /grant:r engineer:F then $env:MODEL_API_KEY = "local-dev-key"',
            },
          ],
        },
      },
      'l6-quiz-exit': {
        title: {
          ar: 'نقطة التحقق: رموز الخروج ($LASTEXITCODE / Exit Codes)',
          en: 'Checkpoint: Process Exit Codes ($LASTEXITCODE)',
        },
      },
    },
  },
};

export const AIB100_EXERCISE_WINDOWS_VARIANTS: Record<string, ExerciseOsOverride> = {
  'ex-aib100-nav-tree': {
    title: {
      ar: 'التمرين ١ (PowerShell 7): استكشاف بيئة المشروع وتجهيز خدمة Agent',
      en: 'Exercise 1 (PowerShell 7): Workspace Navigation & Service Scaffolding',
    },
    learningObjective: {
      ar: 'التأكد من مجلد العمل عبر Get-Location، إظهار الملفات المخفية بـ Get-ChildItem -Force، وإنشاء بنية خدمة جديدة بـ New-Item.',
      en: 'Verify working directory with Get-Location, reveal hidden dotfiles with Get-ChildItem -Force, and scaffold a service directory using New-Item.',
    },
    instructions: [
      {
        ar: 'شغّل Get-Location و Get-ChildItem -Force لرؤية الملفات المخفية مثل .env.example.',
        en: 'Run Get-Location and Get-ChildItem -Force to inspect hidden dotfiles like .env.example.',
      },
      {
        ar: 'أنشئ المجلد services\\agent-worker باستخدام New-Item -ItemType Directory -Force services\\agent-worker.',
        en: 'Create services\\agent-worker using New-Item -ItemType Directory -Force services\\agent-worker.',
      },
      {
        ar: 'أنشئ ملف README.md داخل services\\agent-worker باستخدام New-Item services\\agent-worker\\README.md.',
        en: 'Create README.md inside services\\agent-worker using New-Item services\\agent-worker\\README.md.',
      },
    ],
    allowedCommands: [
      'Get-Location',
      'Get-ChildItem',
      'Set-Location',
      'New-Item',
      'Get-Content',
      'Clear-Host',
      'help',
    ],
    expectedResult: {
      ar: 'وجود الملف C:\\Users\\engineer\\ai-backend\\services\\agent-worker\\README.md وتشغيل Get-ChildItem -Force للتحقق.',
      en: 'File C:\\Users\\engineer\\ai-backend\\services\\agent-worker\\README.md exists after inspecting dotfiles with Get-ChildItem -Force.',
    },
    hints: [
      {
        ar: 'تحقق من موقعك الحالي أولاً وتأكد من تمرير -Force لإظهار الملفات المخفية.',
        en: 'Confirm your location first and pass -Force to list hidden dotfiles.',
      },
      {
        ar: 'استخدم Get-ChildItem -Force ثم New-Item -ItemType Directory -Force لإنشاء المسار المتداخل.',
        en: 'Run Get-ChildItem -Force, then New-Item -ItemType Directory -Force to create nested directories cleanly.',
      },
      {
        ar: 'التسلسل الكامل: Get-ChildItem -Force ثم New-Item -ItemType Directory -Force services\\agent-worker ثم New-Item services\\agent-worker\\README.md',
        en: 'Exact sequence: Get-ChildItem -Force, New-Item -ItemType Directory -Force services\\agent-worker, New-Item services\\agent-worker\\README.md',
      },
    ],
    completionExplanation: {
      ar: 'أحسنت! التحقق أولاً بـ Get-Location و Get-ChildItem -Force يمنع إنشاء ملفات في مجلد خاطئ أو نسيان ملفات البيئة المخفية.',
      en: 'Well done! Checking Get-Location and Get-ChildItem -Force first prevents scaffolding in the wrong folder or missing hidden dotfiles.',
    },
    quickCommands: [
      'Get-Location',
      'Get-ChildItem -Force',
      'New-Item -ItemType Directory -Force services\\agent-worker',
      'New-Item services\\agent-worker\\README.md',
    ],
  },

  'ex-aib100-env-config': {
    title: {
      ar: 'التمرين ٢ (PowerShell 7): تهيئة $env: وعزل ملف .env',
      en: 'Exercise 2 (PowerShell 7): Configuring $env: Variables & .env Isolation',
    },
    learningObjective: {
      ar: 'قراءة قالب .env.example عبر Get-Content، إنشاء ملف .env محلي عبر Set-Content، وضبط متغير بيئة الجلسة عبر $env:.',
      en: 'Inspect .env.example via Get-Content, create a local .env file with Set-Content, and set a session variable with $env:.',
    },
    instructions: [
      {
        ar: 'اقرأ محتوى .env.example و .gitignore عبر الأمر Get-Content.',
        en: 'Read .env.example and .gitignore using Get-Content.',
      },
      {
        ar: 'أنشئ ملف .env واكتب داخله MODEL_PORT=8080 عبر Set-Content .env "MODEL_PORT=8080".',
        en: 'Create .env containing MODEL_PORT=8080 using Set-Content .env "MODEL_PORT=8080".',
      },
      {
        ar: 'اضبط المتغير في جلسة PowerShell الحالية: $env:MODEL_PORT = "8080".',
        en: 'Set the runtime variable in your PowerShell session: $env:MODEL_PORT = "8080".',
      },
    ],
    allowedCommands: [
      'Get-Content',
      'Set-Content',
      'Add-Content',
      '$env:KEY = "VAL"',
      'Get-ChildItem Env:',
      'Write-Output',
      'Get-Location',
      'help',
    ],
    expectedResult: {
      ar: 'ملف .env يحتوي MODEL_PORT=8080 وقيمة $env:MODEL_PORT تساوي 8080.',
      en: '.env file contains MODEL_PORT=8080 and PowerShell $env:MODEL_PORT equals 8080.',
    },
    hints: [
      {
        ar: 'تذكّر الفرق بين حفظ القيمة في ملف .env على القرص وبين ضبطها في بيئة الجلسة $env:.',
        en: 'Distinguish saving config inside .env on disk vs setting it in active session memory ($env:).',
      },
      {
        ar: 'استخدم Set-Content لإنشاء .env ثم استخدم البادئة $env:MODEL_PORT = "8080".',
        en: 'Use Set-Content to write .env, then assign $env:MODEL_PORT = "8080".',
      },
      {
        ar: 'نفّذ: Set-Content .env "MODEL_PORT=8080" ثم $env:MODEL_PORT = "8080"',
        en: 'Run: Set-Content .env "MODEL_PORT=8080" then $env:MODEL_PORT = "8080"',
      },
    ],
    completionExplanation: {
      ar: 'ممتاز! هكذا ترث خدمات FastAPI على Windows متغيرات البيئة من $env: أو من .env المستبعد في .gitignore دون كشف الأسرار.',
      en: 'Great! That is how FastAPI services on Windows inherit config from $env: or an ignored .env file without hardcoding secrets.',
    },
    quickCommands: [
      'Get-Content .env.example',
      'Get-Content .gitignore',
      'Set-Content .env "MODEL_PORT=8080"',
      '$env:MODEL_PORT = "8080"',
      'Get-ChildItem Env:',
    ],
  },

  'ex-aib100-logs-perms': {
    title: {
      ar: 'التمرين ٣ (PowerShell 7): تأمين .env عبر icacls وتصفية السجلات بـ Select-String',
      en: 'Exercise 3 (PowerShell 7): Securing .env with icacls & Filtering Logs with Select-String',
    },
    learningObjective: {
      ar: 'تصفية أخطاء السجل بـ Select-String، تقييد .env للمالك عبر icacls، وتفعيل تشغيل السكربتات عبر Set-ExecutionPolicy.',
      en: 'Filter ERROR lines with Select-String, lock .env to the owner with icacls, and enable local scripts with Set-ExecutionPolicy.',
    },
    instructions: [
      {
        ar: 'شغّل Get-Content logs\\api.log | Select-String ERROR لاكتشاف الأخطاء في السجل.',
        en: 'Run Get-Content logs\\api.log | Select-String ERROR to isolate error events.',
      },
      {
        ar: 'قيّد صلاحية .env للمالك فقط: icacls .env /inheritance:r /grant:r engineer:F.',
        en: 'Lock down .env to owner access only: icacls .env /inheritance:r /grant:r engineer:F.',
      },
      {
        ar: 'فعّل تشغيل سكربتات المشروع المحلية: Set-ExecutionPolicy RemoteSigned -Scope CurrentUser.',
        en: 'Allow local startup scripts safely: Set-ExecutionPolicy RemoteSigned -Scope CurrentUser.',
      },
    ],
    allowedCommands: [
      'Get-Content',
      'Select-String',
      'Measure-Object',
      'icacls',
      'Set-ExecutionPolicy',
      'Get-ChildItem',
      'help',
    ],
    expectedResult: {
      ar: 'تقييد .env للمالك (مكافئ 600)، تفعيل تنفيذ scripts\\start.ps1، وتصفية السجل عبر Select-String ERROR.',
      en: '.env restricted to owner-only ACL, startup script execution enabled, and logs filtered with Select-String ERROR.',
    },
    hints: [
      {
        ar: 'صفّ السجل بـ Select-String أولاً، ثم طبّق icacls على .env و Set-ExecutionPolicy لتشغيل السكربتات.',
        en: 'Filter logs with Select-String first, then lock down .env with icacls and enable local scripts.',
      },
      {
        ar: 'تذكّر: icacls /inheritance:r يوقف الوراثة المفتوحة، و /grant:r engineer:F يمنح المالك فقط.',
        en: 'icacls /inheritance:r removes inherited broad access while /grant:r engineer:F restricts access to the owner.',
      },
      {
        ar: 'نفّذ: Get-Content logs\\api.log | Select-String ERROR ثم icacls .env /inheritance:r /grant:r engineer:F ثم Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
        en: 'Run: Get-Content logs\\api.log | Select-String ERROR, icacls .env /inheritance:r /grant:r engineer:F, and Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
      },
    ],
    completionExplanation: {
      ar: 'رائع! تقييد NTFS ACL عبر icacls يحمي أسرارك على Windows مثل chmod 600 على Linux، وأنابيب Select-String تسرّع تشخيص السجلات.',
      en: 'Nicely done! Restricting NTFS ACLs with icacls protects secrets on Windows just like Linux chmod 600, while Select-String pipelines triage logs fast.',
    },
    quickCommands: [
      'Get-Content logs\\api.log | Select-String ERROR',
      'icacls .env /inheritance:r /grant:r engineer:F',
      'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
      'Get-Content logs\\api.log | Select-String ERROR | Measure-Object -Line',
    ],
  },

  'ex-aib100-debug-crash': {
    title: {
      ar: 'التمرين ٤ (PowerShell 7): تشخيص فشل إقلاع خدمة FastAPI وإصلاحه',
      en: 'Exercise 4 (PowerShell 7): Troubleshooting a Broken AI Service Startup',
    },
    learningObjective: {
      ar: 'تشخيص سبب تعذّر قراءة .env وفقدان $env:MODEL_API_KEY باستخدام Get-Process و Get-Content -Tail، ثم إصلاح الخلل.',
      en: 'Diagnose why .env fails to load and $env:MODEL_API_KEY is missing using Get-Process and Get-Content -Tail, then fix both.',
    },
    instructions: [
      {
        ar: 'افحص العمليات الجارية عبر Get-Process ثم راجع آخر أسطر السجل: Get-Content logs\\api.log -Tail 3.',
        en: 'Inspect processes with Get-Process and check recent logs with Get-Content logs\\api.log -Tail 3.',
      },
      {
        ar: 'جرّب Get-Content .env لاكتشاف رفض القراءة، ثم أصلح الصلاحية: icacls .env /inheritance:r /grant:r engineer:F.',
        en: 'Try Get-Content .env to observe the Access Denied error, then repair it with icacls .env /inheritance:r /grant:r engineer:F.',
      },
      {
        ar: 'اضبط المتغير المفقود في الجلسة: $env:MODEL_API_KEY = "local-dev-key".',
        en: 'Set the missing runtime variable: $env:MODEL_API_KEY = "local-dev-key".',
      },
    ],
    allowedCommands: [
      'Get-Process',
      'Get-NetTCPConnection',
      'Get-Content',
      'Select-String',
      'Get-ChildItem',
      'icacls',
      '$env:KEY = "VAL"',
      'help',
    ],
    expectedResult: {
      ar: 'استكشاف العمليات والسجل، إصلاح صلاحية .env عبر icacls، وضبط $env:MODEL_API_KEY = "local-dev-key".',
      en: 'Inspected processes/logs, repaired .env ACL via icacls, and set $env:MODEL_API_KEY = "local-dev-key".',
    },
    hints: [
      {
        ar: 'ابدأ بجمع الأدلة من Get-Process وآخر السجلات قبل تعديل أي شيء.',
        en: 'Gather evidence from Get-Process and recent logs before changing anything.',
      },
      {
        ar: 'ستجد سببين مترابطين: صلاحية .env مقفلة وغياب $env:MODEL_API_KEY.',
        en: 'You will find two linked faults: .env denies read access and $env:MODEL_API_KEY is unset.',
      },
      {
        ar: 'نفّذ: Get-Process ثم Get-Content logs\\api.log -Tail 3 ثم icacls .env /inheritance:r /grant:r engineer:F ثم $env:MODEL_API_KEY = "local-dev-key"',
        en: 'Run: Get-Process, Get-Content logs\\api.log -Tail 3, icacls .env /inheritance:r /grant:r engineer:F, and $env:MODEL_API_KEY = "local-dev-key"',
      },
    ],
    completionExplanation: {
      ar: 'ممتاز! هذا هو منهج التشخيص المنهجي في PowerShell 7: العمليات (Get-Process) ← السجلات (Get-Content -Tail / Select-String) ← الصلاحيات (icacls) ← البيئة ($env:).',
      en: 'Excellent! That is systematic PowerShell debugging: processes (Get-Process) → logs (Get-Content -Tail / Select-String) → ACLs (icacls) → env vars ($env:).',
    },
    quickCommands: [
      'Get-Process',
      'Get-Content logs\\api.log -Tail 3',
      'icacls .env /inheritance:r /grant:r engineer:F',
      '$env:MODEL_API_KEY = "local-dev-key"',
    ],
  },
};

export const AIB100_QUESTION_WINDOWS_VARIANTS: Record<string, QuestionOsOverride> = {
  'q-aib100-pwd-vs-ls': {
    prompt: {
      ar: 'تعمل على Windows داخل PowerShell 7 لتجهيز خدمة FastAPI، وتريد التأكد من المسار الكامل للمجلد الذي تقف بداخله حالياً قبل أي تعديل. ما الأمر الصحيح؟',
      en: 'You are in PowerShell 7 on Windows preparing a FastAPI service and want to confirm your exact current working directory before modifying files. Which command should you run?',
    },
    options: [
      { ar: 'Get-ChildItem -Force (يعرض قائمة الملفات في المجلد الحالي)', en: 'Get-ChildItem -Force (lists files inside the current directory)' },
      { ar: 'Get-Location أو pwd (يطبع مسار مجلد العمل الحالي بالكامل)', en: 'Get-Location or pwd (prints the full current working directory path)' },
      { ar: 'Set-Location ~ (ينقلك إلى مجلد المستخدم)', en: 'Set-Location ~ (navigates back to your user home folder)' },
      { ar: 'Get-Content .env (يطبع محتوى ملف البيئة)', en: 'Get-Content .env (prints the .env file content)' },
    ],
    explanation: {
      ar: 'الأمر Get-Location (واختصاره pwd في PowerShell) يطبع المسار المطلق لمجلد العمل الحالي (مثلاً C:\\Users\\engineer\\ai-backend)، مما يمنع تنفيذ أوامر التعديل في مجلد خاطئ.',
      en: 'Get-Location (aliased as pwd in PowerShell) prints your full current working directory (e.g. C:\\Users\\engineer\\ai-backend), preventing edits in the wrong folder.',
    },
  },
  'q-aib100-relative-absolute': {
    prompt: {
      ar: 'اختر كل العبارات الصحيحة حول المسارات المطلقة (Absolute) والمسارات النسبية (Relative) في Windows و PowerShell:',
      en: 'Select ALL accurate statements about Absolute vs. Relative paths in Windows & PowerShell:',
    },
    options: [
      { ar: 'المسار المطلق في Windows يبدأ بحرف القرص مثل C:\\ (أو / في Linux/WSL2)', en: 'An absolute Windows path starts with a drive root like C:\\ (or / in Linux/WSL2)' },
      { ar: 'الرمز .. يشير دائماً إلى المجلد الأب المباشر في Windows و Linux', en: 'The symbol .. always points to the immediate parent directory on both Windows and Linux' },
      { ar: 'المسار configs\\model.yaml يعتمد على مجلد العمل الحالي (Get-Location)', en: 'The path configs\\model.yaml depends on your current working directory (Get-Location)' },
      { ar: 'المسار النسبي يعمل دائماً بنفس الطريقة بغض النظر عن مجلد التشغيل الذي انطلقت منه الخدمة', en: 'A relative path always resolves identically regardless of the service startup working directory' },
    ],
    hints: [
      { ar: 'أي مسار لا يبدأ بحرف القرص C:\\ (أو / في Linux) يُفسَّر نسبةً إلى Get-Location.', en: 'Any path without a root like C:\\ (or / on Linux) resolves relative to Get-Location.' },
      { ar: 'عند تشغيل خدمة في Windows Service أو Docker تنكسر المسارات النسبية إذا تغيّر مجلد البدء.', en: 'In Windows Services or Docker containers, relative paths break when the startup WorkingDirectory changes.' },
      { ar: 'تحقّق: العبارات الثلاث الأولى صحيحة بينما العبارة الرابعة خاطئة.', en: 'Verify: the first three statements accurately describe anchored vs relative resolution; the fourth is false.' },
    ],
    explanation: {
      ar: 'المسارات المطلقة تبدأ من جذر القرص (C:\\) وتعمل من أي مكان، بينما المسارات النسبية مثل configs\\model.yaml تتغيّر دلالتها بتغيّر مجلد العمل الحالي.',
      en: 'Absolute paths start at a drive root (C:\\) and resolve identically anywhere, while relative paths like configs\\model.yaml depend on the current working directory.',
    },
  },
  'q-aib100-project-scaffold-order': {
    prompt: {
      ar: 'رتّب خطوات PowerShell 7 المنطقية لإنشاء بنية مشروع خدمة AI جديدة من الصفر:',
      en: 'Order the logical PowerShell 7 workflow to scaffold a new AI backend service folder from scratch:',
    },
    options: [
      { ar: 'New-Item -ItemType Directory -Force services\\rag-api\\configs', en: 'New-Item -ItemType Directory -Force services\\rag-api\\configs' },
      { ar: 'Set-Location services\\rag-api', en: 'Set-Location services\\rag-api' },
      { ar: 'New-Item .env.example, configs\\settings.yaml', en: 'New-Item .env.example, configs\\settings.yaml' },
      { ar: 'Get-ChildItem -Force (التحقق من الملفات والمجلدات المخفية)', en: 'Get-ChildItem -Force (verify created files & hidden .env.example)' },
    ],
    explanation: {
      ar: 'إنشاء الهيكل أولاً عبر New-Item -ItemType Directory -Force ثم الدخول بـ Set-Location ثم إنشاء الملفات وأخيراً التحقق بـ Get-ChildItem -Force يمنع أخطاء المسارات المفقودة.',
      en: 'Creating directories first with New-Item -ItemType Directory -Force, entering with Set-Location, creating files, and verifying with Get-ChildItem -Force prevents missing-path errors.',
    },
  },
  'q-aib100-env-hygiene': {
    options: [
      { ar: 'إضافة .env إلى ملف .gitignore قبل أي commit', en: 'Add .env to .gitignore before committing code' },
      { ar: 'حفظ أسماء المتغيرات دون القيم السرية داخل .env.example', en: 'Keep variable names without real secrets inside .env.example' },
      { ar: 'حفظ مفتاح OpenAI أو قاعدة البيانات الحقيقي داخل .env.example لتسهيل العمل للفريق', en: 'Commit real API or DB secrets inside .env.example for teammate convenience' },
      { ar: 'استخدام Get-Content .env.example لمعرفة المتغيرات المطلوبة لتشغيل الخدمة', en: 'Use Get-Content .env.example to inspect required runtime variables' },
    ],
  },
  'q-aib100-export-var': {
    prompt: {
      ar: 'تريد تمرير رقم المنفذ MODEL_PORT=8080 لعملية FastAPI ستشغلها من نافذة PowerShell 7 الحالية. أي أمر يضبطه كمتغير بيئة ترثه العمليات الفرعية؟',
      en: 'You want to pass MODEL_PORT=8080 to a FastAPI process launched from PowerShell 7. Which statement exports it so child Python processes inherit it?',
    },
    options: [
      { ar: 'New-Item MODEL_PORT=8080', en: 'New-Item MODEL_PORT=8080' },
      { ar: '$env:MODEL_PORT = "8080"', en: '$env:MODEL_PORT = "8080"' },
      { ar: 'Set-Location MODEL_PORT=8080', en: 'Set-Location MODEL_PORT=8080' },
      { ar: '$MODEL_PORT = "8080" (متغير سكربت عادي بدون env:)', en: '$MODEL_PORT = "8080" (plain local script variable without env:)' },
    ],
    explanation: {
      ar: 'الأمر $env:MODEL_PORT = "8080" يضيف المتغير إلى مزوّد البيئة Env: فتَرِثُه أي عملية Python أو uvicorn (مثل export MODEL_PORT=8080 في Bash).',
      en: '$env:MODEL_PORT = "8080" writes to the Windows process environment block so child Python/uvicorn processes inherit it via os.environ (just like bash export).',
    },
    misconceptionNote: {
      ar: 'كتابة $MODEL_PORT بدون $env: تنشئ متغيراً داخلياً لـ PowerShell فقط ولا يراه بايثون عبر os.environ.',
      en: 'Setting $MODEL_PORT without $env: creates a PowerShell-only variable invisible to Python os.environ.',
    },
  },
  'q-aib100-dotfile-visibility': {
    prompt: {
      ar: 'نفّذت الأمر Get-ChildItem داخل مجلد المشروع على Windows ولم تظهر الملفات المخفية مثل .env. كيف تعرضها في PowerShell 7؟',
      en: 'Running Get-ChildItem inside your Windows project folder hides hidden files like .env. Which command displays them in PowerShell 7?',
    },
    options: [
      { ar: 'Get-ChildItem -Force (أو ls -Force)', en: 'Get-ChildItem -Force (or ls -Force)' },
      { ar: 'Get-Location -All', en: 'Get-Location -All' },
      { ar: 'Get-Content -List', en: 'Get-Content -List' },
      { ar: 'New-Item .env', en: 'New-Item .env' },
    ],
    explanation: {
      ar: 'المعامل -Force في Get-ChildItem يُظهر الملفات المخفية والملفات التي تبدأ بنقطة (المكافئ لـ ls -la في Linux).',
      en: 'Passing -Force to Get-ChildItem reveals hidden files and dotfiles (equivalent to ls -la on Linux).',
    },
  },
  'q-aib100-chmod-secrets': {
    prompt: {
      ar: 'على محطة Windows مشتركة، يرث ملف .env صلاحيات قراءة لمستخدمين آخرين. ما الأمر الصحيح في PowerShell/Windows لتقييد القراءة والكتابة بالمالك فقط (المكافئ لـ chmod 600)؟',
      en: 'On a shared Windows workstation, .env inherits read permissions for other users. Which command restricts read/write strictly to the owner (equivalent to Linux chmod 600)?',
    },
    options: [
      { ar: 'icacls .env /grant Everyone:F', en: 'icacls .env /grant Everyone:F' },
      { ar: 'icacls .env /inheritance:r /grant:r "$env:USERNAME:F"', en: 'icacls .env /inheritance:r /grant:r "$env:USERNAME:F"' },
      { ar: 'Set-ExecutionPolicy Unrestricted', en: 'Set-ExecutionPolicy Unrestricted' },
      { ar: 'Get-ChildItem -Force .env', en: 'Get-ChildItem -Force .env' },
    ],
    hints: [
      { ar: 'الوراثة الافتراضية (Inheritance) هي ما يمنح المستخدمين الآخرين صلاحية القراءة، لذا نوقفها أولاً بـ /inheritance:r.', en: 'Default NTFS inheritance grants other accounts read access, so disable it first with /inheritance:r.' },
      { ar: 'بعد إزالة الوراثة نمنح الصلاحية للمستخدم المالك فقط بـ /grant:r "$env:USERNAME:F".', en: 'After disabling inheritance, grant access strictly to $env:USERNAME with /grant:r.' },
      { ar: 'اختر أمر icacls الذي يجمع /inheritance:r مع /grant:r للمالك فقط (وليس Everyone:F).', en: 'Pick the icacls command combining /inheritance:r with owner-only /grant:r (never Everyone:F).' },
    ],
    explanation: {
      ar: 'icacls .env /inheritance:r /grant:r "$env:USERNAME:F" يزيل الصلاحيات الموروثة ويحصر الوصول بالمالك فقط — تماماً مثل chmod 600 .env في Linux.',
      en: 'icacls .env /inheritance:r /grant:r "$env:USERNAME:F" strips inherited access and locks the file to the owner—matching Linux chmod 600.',
    },
    misconceptionNote: {
      ar: 'منح Everyone:F يشبه chmod 777 ويكشف ملف الأسرار لكل حسابات الجهاز.',
      en: 'Granting Everyone:F is the Windows equivalent of chmod 777 and exposes secrets to every local account.',
    },
  },
  'q-aib100-pipe-grep-logs': {
    prompt: {
      ar: 'لديك ملف سجل طويل logs\\api.log وتريد استخراج أسطر الأخطاء أو عدّها بسرعة عبر أنابيب PowerShell 7. أي أوامر صحيحة؟',
      en: 'You have a large logs\\api.log file and want to isolate or count errors quickly using PowerShell 7 pipelines. Which commands are valid?',
    },
    options: [
      { ar: 'Get-Content logs\\api.log | Select-String ERROR', en: 'Get-Content logs\\api.log | Select-String ERROR' },
      { ar: 'Get-Content logs\\api.log | Select-String ERROR | Measure-Object -Line', en: 'Get-Content logs\\api.log | Select-String ERROR | Measure-Object -Line' },
      { ar: 'Get-Content logs\\api.log -Tail 5 (لعرض آخر 5 أسطر)', en: 'Get-Content logs\\api.log -Tail 5 (inspect the last 5 log lines)' },
      { ar: 'New-Item -ItemType Directory logs\\api.log | Select-String ERROR', en: 'New-Item -ItemType Directory logs\\api.log | Select-String ERROR' },
    ],
    explanation: {
      ar: 'دمج Get-Content (أو -Tail) مع Select-String ثم Measure-Object -Line يعزل الأخطاء ويعدّها فوراً (المكافئ المباشر لـ tail | grep | wc -l في Linux).',
      en: 'Chaining Get-Content (-Tail) into Select-String and Measure-Object -Line isolates and counts log errors immediately (mirroring Linux tail | grep | wc -l).',
    },
  },
  'q-aib100-permissions-match': {
    prompt: {
      ar: 'طابق كل أمر PowerShell / Windows بدوره الهندسي الصحيح في بيئة خدمة الذكاء الاصطناعي:',
      en: 'Match each PowerShell / Windows security or log command with its exact engineering role:',
    },
    matchingPairs: [
      {
        id: 'm-600',
        left: { ar: 'icacls .env /inheritance:r /grant:r engineer:F', en: 'icacls .env /inheritance:r /grant:r engineer:F' },
        right: { ar: 'حصر قراءة وكتابة الأسرار بالمالك فقط (مكافئ chmod 600)', en: 'Lock secrets to owner read/write only (chmod 600 equivalent)' },
      },
      {
        id: 'm-755',
        left: { ar: 'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser', en: 'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser' },
        right: { ar: 'السماح بتشغيل سكربتات .ps1 المحلية بأمان للمستخدم الحالي', en: 'Enable local .ps1 script execution safely for CurrentUser' },
      },
      {
        id: 'm-pipe',
        left: { ar: 'Get-Content api.log -Tail 50 | Select-String ERROR | Measure-Object -Line', en: 'Get-Content api.log -Tail 50 | Select-String ERROR | Measure-Object -Line' },
        right: { ar: 'عدّ أسطر الأخطاء في آخر 50 سطراً من السجل', en: 'Count ERROR events in the last 50 log lines' },
      },
      {
        id: 'm-777',
        left: { ar: 'icacls .env /grant Everyone:F', en: 'icacls .env /grant Everyone:F' },
        right: { ar: 'ممارسة خطرة تمنح كل المستخدمين كامل الصلاحيات (مكافئ chmod 777)', en: 'Unsafe anti-pattern granting Everyone full access (like chmod 777)' },
      },
    ],
    explanation: {
      ar: 'مبدأ أقل صلاحية على Windows يجمع بين icacls لحماية الأسرار و RemoteSigned للسكربتات المحلية وتجنب Everyone:F، مع أنابيب Select-String لتحليل السجلات.',
      en: 'Least privilege on Windows pairs owner-only icacls for secrets with CurrentUser RemoteSigned for scripts (never Everyone:F), while Select-String pipelines triage logs fast.',
    },
  },
  'q-aib100-uv-venv': {
    prompt: {
      ar: 'لديك مشروعان على Windows (خدمة RAG وخدمة تدريب) يحتاجان إصدارين متعارضين من Pydantic و PyTorch. ما الممارسة الهندسية الصحيحة؟',
      en: 'You have two AI services on Windows requiring conflicting Pydantic and PyTorch versions. What is the correct engineering practice?',
    },
    options: [
      { ar: 'تثبيت الحزم مباشرةً في Python العام على Windows بـ pip install', en: 'Install everything globally into system Windows Python via pip install' },
      { ar: 'إنشاء بيئة معزولة (.venv عبر uv sync أو py -m venv .venv وتفعيل .venv\\Scripts\\Activate.ps1) لكل مشروع', en: 'Create a project-local .venv (via uv sync or py -m venv .venv + Activate.ps1) for each service' },
      { ar: 'حذف Python وإعادة تثبيته كلما انتقلت بين المشروعين', en: 'Uninstall and reinstall Python every time you switch projects' },
      { ar: 'رفع مجلد .venv بالكامل إلى GitHub لمشاركته', en: 'Commit the entire .venv directory to GitHub' },
    ],
    explanation: {
      ar: 'عزل كل خدمة AI داخل .venv عبر py -m venv أو uv sync يمنع تعارض الحزم على Windows ويحقق توافقاً كاملاً عند البناء داخل حاويات Linux.',
      en: 'Isolating each AI service inside .venv via py -m venv or uv sync prevents dependency conflicts on Windows and ensures reproducibility inside Linux containers.',
    },
  },
  'q-aib100-exit-codes': {
    prompt: {
      ar: 'انتهى سكربت healthcheck أو اختبار CI وأرجع رمز خروج ($LASTEXITCODE / Exit Code) يساوي 1 بدلاً من 0. ماذا يعني ذلك؟',
      en: 'A healthcheck command or CI step exits with $LASTEXITCODE = 1 instead of 0. What does that indicate?',
    },
    explanation: {
      ar: 'في كل من Windows و Linux، رمز الخروج 0 يعني النجاح فقط، بينما أي رمز غير صفري (مثل 1) يعني فشل العملية، وتعتمد عليه أنظمة CI و Docker لإيقاف البناء.',
      en: 'On both Windows and Linux, exit code 0 means success and any non-zero code (like 1) signals failure—CI pipelines and Docker rely on this universal convention.',
    },
  },
  'q-aib100-diagnose-failure': {
    prompt: {
      ar: 'توقفت خدمة FastAPI بعد التشغيل في PowerShell 7. رتّب خطوات التشخيص الهندسي المنهجي للوصول للسبب الجذري بسرعة:',
      en: 'A FastAPI service fails right after launch in PowerShell 7. Order the systematic engineering diagnostic workflow:',
    },
    options: [
      { ar: 'Get-Location; Get-ChildItem -Force (التحقق من مجلد التشغيل والملفات المخفية)', en: 'Get-Location; Get-ChildItem -Force (verify working dir & dotfiles)' },
      { ar: 'Get-Process (التحقق من العمليات التي تعمل أو توقفت)', en: 'Get-Process (inspect running vs. exited processes)' },
      { ar: 'Get-Content logs\\api.log -Tail 20 | Select-String ERROR (عزل الأخطاء من السجل)', en: 'Get-Content logs\\api.log -Tail 20 | Select-String ERROR (isolate errors in logs)' },
      { ar: 'icacls .env ... ثم $env:MODEL_API_KEY = "..." (إصلاح الصلاحية والمتغير الناقص)', en: 'icacls .env ... then $env:MODEL_API_KEY = "..." (repair ACL/env and retest)' },
    ],
  },
};

export const AIB100_PROJECT_WINDOWS_VARIANT: {
  project: ProjectOsOverride;
  milestones: Record<string, ProjectMilestoneOsOverride>;
} = {
  project: {
    title: {
      ar: 'مشروع AIB-100: تأسيس بيئة خدمة AI خلفية آمنة على Windows (PowerShell 7 + WSL2)',
      en: 'AIB-100 Project: Production-Ready AI Service Workspace on Windows (PowerShell 7 + WSL2)',
    },
    summary: {
      ar: 'تطبيق متكامل لبناء هيكل خدمة استدلال AI على Windows بـ PowerShell 7 مع عزل .env، تأمين ACL عبر icacls، فحص السجلات بـ Select-String، وجاهزية النشر على Linux/WSL2.',
      en: 'End-to-end project to scaffold an AI inference service on Windows with PowerShell 7, .env secret hygiene, least-privilege icacls ACLs, Select-String log triage, and WSL2/Linux parity.',
    },
    scenario: {
      ar: 'انضممت إلى فريق هندسة AI Backend لتجهيز محطة عمل Windows + Docker (WSL2) قبل نشر خدمة FastAPI للاستدلال. الإعداد الحالي يفشل بسبب فوضى المجلدات، غياب .env المعزول، صلاحيات غير مضبوطة، وعدم وجود دليل تشخيص واضح.',
      en: 'You joined an AI Backend team preparing a Windows + Docker (WSL2) workstation for a FastAPI inference service. The current setup fails on boot due to unorganized folders, missing isolated .env config, broken permissions, and no diagnostic runbook.',
    },
    expectedOutcome: {
      ar: 'بيئة مشروع منظّمة وقابلة للتكرار تحتوي بنية مجلدات واضحة، قالب .env.example موثق، صلاحيات آمنة (icacls للمالك و RemoteSigned للسكربتات)، وقدرة مثبتة على تشخيص الأعطال.',
      en: 'A clean, reproducible project workspace featuring standardized folders, a documented .env.example template, least-privilege ACLs + RemoteSigned scripts, and verified log/process troubleshooting.',
    },
    rubric: [
      { ar: 'فصل الإعدادات والأسرار عن الشيفرة المصدرية بوضوح مع وجود .env في .gitignore.', en: 'Clear separation of code, configs, and gitignored secrets (.env).' },
      { ar: 'تسمية المجلدات باللغة الإنجليزية وبصيغة متسقة متوافقة مع Windows و Linux.', en: 'Consistent lowercase directory naming compatible across Windows and Linux.' },
      { ar: 'تطبيق مبدأ أقل صلاحية عبر icacls للمالك و RemoteSigned دون استخدام Everyone:F.', en: 'Least-privilege ACLs via icacls + CurrentUser RemoteSigned with zero Everyone:F.' },
      { ar: 'القدرة على تتبع الأعطال عبر الأدلة (Get-Location → Get-Process → Select-String → icacls/$env:).', en: 'Evidence-driven debugging workflow (Get-Location → Get-Process → Select-String → icacls/$env:).' },
    ],
  },
  milestones: {
    'ms-1': {
      acceptanceCriteria: [
        { ar: 'إنشاء مجلد services\\agent-worker وملف README.md تحت جذر المشروع الموثّق.', en: 'services\\agent-worker\\README.md created under the verified project root.' },
        { ar: 'تأكيد رؤية الملفات المخفية عبر Get-ChildItem -Force قبل المتابعة.', en: 'Hidden dotfiles verified with Get-ChildItem -Force.' },
      ],
    },
    'ms-2': {
      description: {
        ar: 'تهيئة .env.example للمطورين مع استبعاد .env عبر .gitignore وضبط متغيرات التشغيل عبر $env:.',
        en: 'Provide .env.example for onboarding, exclude .env in .gitignore, and configure runtime variables via $env:.',
      },
    },
    'ms-3': {
      description: {
        ar: 'حماية ملف الأسرار عبر icacls للمالك فقط، تفعيل تشغيل scripts\\start.ps1 عبر Set-ExecutionPolicy، واستخراج أخطاء السجل عبر Select-String.',
        en: 'Lock .env to owner-only ACL via icacls, enable local startup scripts via Set-ExecutionPolicy, and filter logs using Select-String.',
      },
      acceptanceCriteria: [
        { ar: 'تقييد .env للمالك فقط عبر icacls /inheritance:r (وليس Everyone:F).', en: '.env locked to owner-only ACL via icacls /inheritance:r (never Everyone:F).' },
        { ar: 'استخدام Select-String عبر أنبوب PowerShell لعزل سطور ERROR من logs\\api.log.', en: 'Piped Select-String filters ERROR lines from logs\\api.log.' },
      ],
      deliverables: [
        { ar: 'إتمام التمرين التفاعلي ٣ (تأمين .env بـ icacls وتصفية السجل).', en: 'Pass interactive Lab Exercise 3 (icacls ACLs & Select-String).' },
        { ar: 'تأكيد تفعيل Set-ExecutionPolicy RemoteSigned -Scope CurrentUser لـ scripts\\start.ps1.', en: 'Verify RemoteSigned policy for local scripts\\start.ps1.' },
      ],
    },
    'ms-4': {
      description: {
        ar: 'فحص العمليات الجارية بـ Get-Process، قراءة السجل بـ Get-Content -Tail، إصلاح عطل صلاحية .env وغياب $env:MODEL_API_KEY، وتوثيق دليل التشغيل.',
        en: 'Inspect processes with Get-Process, trace logs with Get-Content -Tail, fix .env ACL + missing $env:MODEL_API_KEY, and record your runbook.',
      },
    },
  },
};

export function hydrateAib100LessonsWithOsVariants(lessons: Record<string, Lesson>): Record<string, Lesson> {
  const result: Record<string, Lesson> = {};
  for (const [slug, lesson] of Object.entries(lessons)) {
    const bundle = AIB100_LESSON_WINDOWS_VARIANTS[slug];
    if (!bundle) {
      result[slug] = lesson;
      continue;
    }
    result[slug] = {
      ...lesson,
      schemaVersion: 3,
      osAdaptive: true,
      osVariants: {
        ...lesson.osVariants,
        windows: bundle.lesson,
      },
      blocks: lesson.blocks.map((blk) => {
        const winBlk = bundle.blocks[blk.id];
        if (!winBlk) return blk;
        return {
          ...blk,
          osVariants: {
            ...blk.osVariants,
            windows: winBlk,
          },
        };
      }),
    };
  }
  return result;
}

export function hydrateExercisesWithOsVariants(
  exercises: Record<string, TerminalExercise>
): Record<string, TerminalExercise> {
  const result: Record<string, TerminalExercise> = {};
  for (const [id, ex] of Object.entries(exercises)) {
    const winOverride = AIB100_EXERCISE_WINDOWS_VARIANTS[id];
    result[id] = winOverride
      ? {
          ...ex,
          osVariants: {
            ...ex.osVariants,
            windows: winOverride,
          },
        }
      : ex;
  }
  return result;
}

export function hydrateQuestionsWithOsVariants(
  questions: Record<string, QuizQuestion>
): Record<string, QuizQuestion> {
  const result: Record<string, QuizQuestion> = {};
  for (const [id, q] of Object.entries(questions)) {
    const winOverride = AIB100_QUESTION_WINDOWS_VARIANTS[id];
    result[id] = winOverride
      ? {
          ...q,
          osVariants: {
            ...q.osVariants,
            windows: winOverride,
          },
        }
      : q;
  }
  return result;
}

export function hydrateProjectsWithOsVariants(projects: ProjectBrief[]): ProjectBrief[] {
  return projects.map((proj) => {
    if (proj.slug !== 'linux-ai-service-scaffold') return proj;
    return {
      ...proj,
      osVariants: {
        ...proj.osVariants,
        windows: AIB100_PROJECT_WINDOWS_VARIANT.project,
      },
      milestones: proj.milestones.map((ms) => {
        const winMs = AIB100_PROJECT_WINDOWS_VARIANT.milestones[ms.id];
        return winMs
          ? {
              ...ms,
              osVariants: {
                ...ms.osVariants,
                windows: winMs,
              },
            }
          : ms;
      }),
    };
  });
}
