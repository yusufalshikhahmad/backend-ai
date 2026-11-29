import { QuizQuestion } from '../types/academy';
import { hydrateQuestionsWithOsVariants } from './aib100WindowsVariants';

const RAW_AIB100_QUESTIONS: Record<string, QuizQuestion> = {
  'q-aib100-pwd-vs-ls': {
    id: 'q-aib100-pwd-vs-ls',
    lessonId: 'aib-100-linux-files-terminal',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'foundational',
    skillTags: ['linux-navigation', 'working-directory'],
    sourceRef: 'AIB-100 • Lesson 1 • POSIX Shell & Filesystem',
    references: [
      {
        title: { ar: 'توثيق GNU Coreutils: pwd', en: 'GNU Coreutils Manual: pwd' },
        url: 'https://www.gnu.org/software/coreutils/manual/html_node/pwd-invocation.html',
        publisher: 'GNU Project',
      },
    ],
    prompt: {
      ar: 'تعمل على خادم Linux لنشر خدمة FastAPI، وتريد التأكد من المسار الكامل للمجلد الذي تقف بداخله حالياً قبل تشغيل أي أمر حذف أو تعديل. ما الأمر الصحيح؟',
      en: 'You are working on a Linux server deploying a FastAPI service and want to confirm your exact current working directory path before modifying files. Which command should you run?',
    },
    options: [
      { ar: 'ls -la (يعرض قائمة الملفات في المجلد الحالي)', en: 'ls -la (lists files inside the current directory)' },
      { ar: 'pwd (يطبع مسار مجلد العمل الحالي بالكامل)', en: 'pwd (prints the full current working directory path)' },
      { ar: 'cd ~ (ينقلك إلى مجلد المنزل)', en: 'cd ~ (navigates back to the home directory)' },
      { ar: 'cat .env (يطبع محتوى ملف البيئة)', en: 'cat .env (prints the .env file content)' },
    ],
    correctIndices: [1],
    hints: [
      {
        ar: 'فكّر في الفرق بين عرض "محتويات" المجلد، وبين معرفة "أين أنا الآن" في شجرة الملفات.',
        en: 'Distinguish between listing the contents of a folder versus knowing your current location in the tree.',
      },
      {
        ar: 'المطلوب أمر يطبع المسار المطلق الحالي دون تغيير مكانك أو قراءة ملف.',
        en: 'You need a read-only command that prints the full absolute path without changing directories.',
      },
      {
        ar: 'اسم الأمر هو اختصار لـ Print Working Directory.',
        en: 'The command stands for Print Working Directory.',
      },
    ],
    explanation: {
      ar: 'الأمر pwd يطبع المسار المطلق لمجلد العمل الحالي (مثلاً /home/engineer/ai-backend)، مما يمنع تنفيذ أوامر التعديل أو النشر في مجلد خاطئ.',
      en: 'pwd prints the absolute path of your current working directory (e.g. /home/engineer/ai-backend), preventing destructive or deployment mistakes in the wrong folder.',
    },
    misconceptionNote: {
      ar: 'الخلط الشائع هو استخدام ls لمعرفة الموقع؛ ls يعرض محتويات المجلد لكنه لا يعرض المسار الجذري الكامل للمجلد الحالي.',
      en: 'A common misconception is using ls to check location; ls shows directory contents, not the full parent path.',
    },
  },
  'q-aib100-relative-absolute': {
    id: 'q-aib100-relative-absolute',
    lessonId: 'aib-100-linux-files-terminal',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'multiple_select',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['paths', 'linux-filesystem'],
    sourceRef: 'AIB-100 • Lesson 1 • Path Resolution',
    references: [
      {
        title: { ar: 'دليل Ubuntu: سطر أوامر Linux', en: 'Ubuntu Docs: Linux Command Line & Paths' },
        url: 'https://ubuntu.com/tutorials/command-line-for-beginners',
        publisher: 'Canonical / Ubuntu',
      },
    ],
    prompt: {
      ar: 'اختر كل العبارات الصحيحة حول المسارات المطلقة (Absolute) والمسارات النسبية (Relative) في Linux:',
      en: 'Select ALL accurate statements about Absolute vs. Relative paths in Linux:',
    },
    options: [
      { ar: 'المسار المطلق يبدأ دائماً بشرطة مائلة أمامية / (الجذر)', en: 'An absolute path always starts with a leading forward slash / (root)' },
      { ar: 'الرمز .. يشير دائماً إلى المجلد الأب المباشر', en: 'The symbol .. always points to the immediate parent directory' },
      { ar: 'المسار configs/model.yaml يعتمد على مجلد العمل الحالي', en: 'The path configs/model.yaml depends on your current working directory' },
      { ar: 'استخدام مسار نسبي داخل خدمة systemd يعمل دائماً بغض النظر عن مجلد التشغيل', en: 'A relative path in a systemd service always resolves identically regardless of WorkingDirectory' },
    ],
    correctIndices: [0, 1, 2],
    hints: [
      {
        ar: 'تذكّر: أي مسار لا يبدأ بـ / يتم تفسيره نسبةً إلى ناتج pwd.',
        en: 'Remember: any path not starting with / is resolved relative to pwd.',
      },
      {
        ar: 'في خدمات الإنتاج مثل systemd أو Docker، تنكسر المسارات النسبية إذا تغيّر مجلد البدء.',
        en: 'In production services like systemd or Docker, relative paths break when WorkingDirectory changes.',
      },
      {
        ar: 'تحقق من كل عبارة: هل الجذر / والمجلد الأب .. والمسار النسبي configs/... صحيحة بينما عبارة systemd خاطئة؟',
        en: 'Verify each option against pwd anchoring: absolute (/), parent (..), and relative paths depend on CWD.',
      },
    ],
    explanation: {
      ar: 'المسارات المطلقة تبدأ من الجذر / وتعمل من أي مكان، بينما المسارات النسبية (مثل configs/model.yaml أو ../) تتغير دلالتها بتغير مجلد العمل الحالي.',
      en: 'Absolute paths start at / and resolve identically anywhere, whereas relative paths (like configs/model.yaml or ../) depend on the current working directory.',
    },
    misconceptionNote: {
      ar: 'الاعتماد على مسارات نسبية غير مضبوطة في سكربتات التشغيل هو سبب شائع لفشل تحميل نماذج AI أو ملفات .env في الخوادم.',
      en: 'Relying on unanchored relative paths in launch scripts is a frequent cause of missing .env or model weight errors on servers.',
    },
  },
  'q-aib100-project-scaffold-order': {
    id: 'q-aib100-project-scaffold-order',
    lessonId: 'aib-100-linux-files-terminal',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'ordering',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['cli-workflow', 'project-setup'],
    sourceRef: 'AIB-100 • Lesson 1 Lab • Directory Scaffolding',
    references: [
      {
        title: { ar: 'GNU Coreutils: mkdir & ls', en: 'GNU Coreutils Manual: mkdir invocation' },
        url: 'https://www.gnu.org/software/coreutils/manual/html_node/mkdir-invocation.html',
        publisher: 'GNU Project',
      },
    ],
    prompt: {
      ar: 'رتّب الخطوات المنطقية لإنشاء بنية مشروع خدمة AI جديدة من الصفر داخل الطرفية:',
      en: 'Order the logical terminal workflow to scaffold a new AI backend service folder from scratch:',
    },
    options: [
      { ar: 'mkdir -p services/rag-api/configs', en: 'mkdir -p services/rag-api/configs' },
      { ar: 'cd services/rag-api', en: 'cd services/rag-api' },
      { ar: 'touch .env.example configs/settings.yaml', en: 'touch .env.example configs/settings.yaml' },
      { ar: 'ls -la (التحقق من إنشاء الملفات والمجلدات)', en: 'ls -la (verify created files & hidden .env.example)' },
    ],
    correctIndices: [0, 1, 2, 3],
    hints: [
      {
        ar: 'لا يمكنك الدخول إلى مجلد أو إنشاء ملف داخله قبل إنشاء المجلد أولاً.',
        en: 'You cannot enter or create files inside a directory before creating the directory itself.',
      },
      {
        ar: 'ادخل إلى مجلد الخدمة الجديد بعد إنشائه قبل لمس الملفات داخله.',
        en: 'Move into the new service directory right after creating it, before creating files inside.',
      },
      {
        ar: 'استخدم ls -la في النهاية للتحقق من وجود الملفات المخفية التي تبدأ بنقطة.',
        en: 'Place ls -la at the end to confirm hidden dotfiles like .env.example exist.',
      },
    ],
    explanation: {
      ar: 'إنشاء الهيكل بـ mkdir -p أولاً ثم الانتقال إليه بـ cd ثم إنشاء الملفات بـ touch وأخيراً التحقق بـ ls -la يضمن عدم ظهور أخطاء "No such file or directory".',
      en: 'Creating directories first with mkdir -p, entering with cd, creating files with touch, and verifying with ls -la avoids "No such file or directory" errors.',
    },
    misconceptionNote: {
      ar: 'تشغيل ls بدون الخيار -a يخفي ملفات الإعداد المهمة مثل .env و .gitignore لأنها تبدأ بنقطة.',
      en: 'Running ls without -a hides crucial dotfiles such as .env and .gitignore.',
    },
  },
  'q-aib100-env-hygiene': {
    id: 'q-aib100-env-hygiene',
    lessonId: 'aib-100-files-env-secrets',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'multiple_select',
    assessmentMode: 'objective',
    difficulty: 'foundational',
    skillTags: ['secrets-hygiene', 'dotenv', 'git-safety'],
    sourceRef: 'AIB-100 • Lesson 2 • Secrets Isolation',
    references: [
      {
        title: { ar: 'توثيق Git: .gitignore', en: 'Git Documentation: gitignore' },
        url: 'https://git-scm.com/docs/gitignore',
        publisher: 'Git Project',
      },
    ],
    prompt: {
      ar: 'اختر كل الممارسات الصحيحة عند التعامل مع ملفات .env و .env.example في مستودع مشروع ذكاء اصطناعي:',
      en: 'Select ALL safe practices when managing .env and .env.example in an AI backend repository:',
    },
    options: [
      { ar: 'إضافة .env إلى ملف .gitignore قبل أي commit', en: 'Add .env to .gitignore before committing code' },
      { ar: 'حفظ أسماء المتغيرات دون القيم السرية داخل .env.example', en: 'Keep variable names without real secrets inside .env.example' },
      { ar: 'حفظ مفتاح OpenAI أو قاعدة البيانات الحقيقي داخل .env.example لتسهيل العمل للفريق', en: 'Commit real API or DB secrets inside .env.example for teammate convenience' },
      { ar: 'استخدام cat .env.example لمعرفة المتغيرات المطلوبة لتشغيل الخدمة', en: 'Use cat .env.example to inspect required runtime variables' },
    ],
    correctIndices: [0, 1, 3],
    hints: [
      {
        ar: 'ملف .env.example يُرفع إلى GitHub ويراه الآخرون، بينما .env يبقى محلياً على جهازك فقط.',
        en: '.env.example is committed to GitHub and shared publicly, while .env stays strictly local.',
      },
      {
        ar: 'إذا دخل مفتاح سري في سجل Git فسيظل موجوداً في التاريخ حتى بعد حذفه لاحقاً.',
        en: 'If a real secret enters Git history, deleting it in a later commit does not erase it.',
      },
      {
        ar: 'اختر الخيارات الثلاثة التي تعزل الأسرار عن المستودع وتبقي القالب مرجعياً فقط.',
        en: 'Select the 3 options that isolate secrets from Git while keeping .env.example strictly as a template.',
      },
    ],
    explanation: {
      ar: 'عزل الأسرار في .env واستبعاده عبر .gitignore مع توفير قالب توضيحي في .env.example يمنع تسريب المفاتيح ويضمن وضوح الإعدادات المطلوبة.',
      en: 'Isolating secrets in an ignored .env while documenting variable names in .env.example prevents credential leaks and keeps onboarding reproducible.',
    },
    misconceptionNote: {
      ar: 'حذف السر في commit لاحق لا يزيله من تاريخ Git؛ لذلك يجب منع دخوله المستودع من البداية عبر .gitignore.',
      en: 'Deleting a secret in a later commit does not scrub it from Git history—preventing it via .gitignore from the start is essential.',
    },
  },
  'q-aib100-export-var': {
    id: 'q-aib100-export-var',
    lessonId: 'aib-100-files-env-secrets',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['env-vars', 'shell-session'],
    sourceRef: 'AIB-100 • Lesson 2 • Shell Environment',
    references: [
      {
        title: { ar: 'دليل GNU Bash: المتغيرات و export', en: 'GNU Bash Manual: Bourne Shell Builtins (export)' },
        url: 'https://www.gnu.org/software/bash/manual/html_node/Bourne-Shell-Builtins.html',
        publisher: 'GNU Project',
      },
    ],
    prompt: {
      ar: 'تريد تمرير رقم المنفذ MODEL_PORT=8080 لعملية FastAPI ستشغلها من نفس نافذة الطرفية الحالية. أي أمر يجعل المتغير متاحاً للعمليات الفرعية وقابلاً للتحقق عبر echo $MODEL_PORT؟',
      en: 'You want to pass MODEL_PORT=8080 to a FastAPI process launched from the current shell session. Which command exports it cleanly to child processes?',
    },
    options: [
      { ar: 'touch MODEL_PORT=8080', en: 'touch MODEL_PORT=8080' },
      { ar: 'export MODEL_PORT=8080', en: 'export MODEL_PORT=8080' },
      { ar: 'cd MODEL_PORT=8080', en: 'cd MODEL_PORT=8080' },
      { ar: 'mkdir MODEL_PORT=8080', en: 'mkdir MODEL_PORT=8080' },
    ],
    correctIndices: [1],
    hints: [
      {
        ar: 'تريد تصدير متغير إلى بيئة الجلسة (Environment)، وليس إنشاء ملف أو مجلد.',
        en: 'You want to export a variable into the shell environment, not create a file or folder.',
      },
      {
        ar: 'الأوامر touch و mkdir و cd تتعامل مع نظام الملفات لا مع متغيرات الذاكرة.',
        en: 'touch, mkdir, and cd operate on filesystem paths, not shell environment memory.',
      },
      {
        ar: 'اسم الأمر هو الكلمة الإنجليزية التي تعني "تصدير": export.',
        en: 'Look for the built-in shell keyword that literally means export.',
      },
    ],
    explanation: {
      ar: 'الأمر export MODEL_PORT=8080 يضيف المتغير إلى بيئة الجلسة ويورثه لأي برنامج Python أو uvicorn تشغّله منها، ويمكنك التحقق بـ echo $MODEL_PORT أو env.',
      en: 'export MODEL_PORT=8080 registers the variable in the session environment so child Python/uvicorn processes inherit it via os.environ.',
    },
    misconceptionNote: {
      ar: 'استخدام touch ينشئ ملفاً فارغاً بهذا الاسم ولا يضبط أي متغير بيئة داخل الـ shell.',
      en: 'touch creates an empty file with that literal filename rather than setting an environment variable.',
    },
  },
  'q-aib100-env-setup-order': {
    id: 'q-aib100-env-setup-order',
    lessonId: 'aib-100-files-env-secrets',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'ordering',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['env-workflow', 'verification'],
    sourceRef: 'AIB-100 • Lesson 2 Lab • Safe Env Provisioning',
    references: [
      {
        title: { ar: 'قاعدة العوامل الاثني عشر: الإعدادات', en: 'The Twelve-Factor App: Config in Environment' },
        url: 'https://12factor.net/config',
        publisher: 'Twelve-Factor',
      },
    ],
    prompt: {
      ar: 'رتّب خطوات إعداد ملف البيئة المحلي والتحقق منه بأمان قبل تشغيل الخدمة:',
      en: 'Order the safe workflow to prepare and verify local environment settings before starting the service:',
    },
    options: [
      { ar: 'cat .env.example (مراجعة المتغيرات المطلوبة)', en: 'cat .env.example (review required variable keys)' },
      { ar: 'cat .gitignore (التأكد من وجود .env ضمن المستبعدات)', en: 'cat .gitignore (confirm .env is ignored)' },
      { ar: 'echo "MODEL_PORT=8080" > .env (إنشاء الإعداد المحلي)', en: 'echo "MODEL_PORT=8080" > .env (write local setting)' },
      { ar: 'export MODEL_PORT=8080 && echo $MODEL_PORT (ضبط والتحقق)', en: 'export MODEL_PORT=8080 && echo $MODEL_PORT (export & verify)' },
    ],
    correctIndices: [0, 1, 2, 3],
    hints: [
      {
        ar: 'اقرأ القالب وتحقق من قواعد الحماية (.gitignore) قبل إنشاء ملف الأسرار.',
        en: 'Read the template and verify .gitignore protection before creating the secrets file.',
      },
      {
        ar: 'كتابة .env على القرص تسبق تصدير المتغير والتحقق منه في الجلسة.',
        en: 'Writing .env on disk comes after verifying .gitignore and before exporting/checking the session variable.',
      },
      {
        ar: 'الخطوة الأخيرة تتحقق من القيمة الفعلية داخل البيئة عبر echo $MODEL_PORT.',
        en: 'The final step verifies the active value in the session environment with echo $MODEL_PORT.',
      },
    ],
    explanation: {
      ar: 'قراءة القالب ثم التأكد من .gitignore قبل كتابة .env وتصدير المتغير تحميك من الأخطاء المنسية ومن تسريب الأسرار.',
      en: 'Inspecting the template and confirming .gitignore before writing .env and exporting variables prevents both missing config and secret leaks.',
    },
    misconceptionNote: {
      ar: 'تجاهل فحص .gitignore قبل إنشاء .env قد يؤدي لرفعه عن طريق الخطأ عند تنفيذ git add .',
      en: 'Skipping the .gitignore check can cause .env to be accidentally staged by git add .',
    },
  },
  'q-aib100-dotfile-visibility': {
    id: 'q-aib100-dotfile-visibility',
    lessonId: 'aib-100-files-env-secrets',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'foundational',
    skillTags: ['dotfiles', 'ls-flags'],
    sourceRef: 'AIB-100 • Lesson 2 • Dotfile Visibility',
    references: [
      {
        title: { ar: 'GNU Coreutils: ls', en: 'GNU Coreutils Manual: ls invocation' },
        url: 'https://www.gnu.org/software/coreutils/manual/html_node/ls-invocation.html',
        publisher: 'GNU Project',
      },
    ],
    prompt: {
      ar: 'نفّذت الأمر ls داخل مجلد المشروع فلم يظهر ملف .env ولا .gitignore رغم وجودهما فعلياً. كيف تعرضهما مع صلاحياتهما؟',
      en: 'Running ls inside the project folder does not show .env or .gitignore even though they exist. How do you display them along with their permissions?',
    },
    options: [
      { ar: 'ls -la', en: 'ls -la' },
      { ar: 'pwd -a', en: 'pwd -a' },
      { ar: 'cat -l', en: 'cat -l' },
      { ar: 'touch .env', en: 'touch .env' },
    ],
    correctIndices: [0],
    hints: [
      {
        ar: 'في Linux، تُخفى الملفات التي تبدأ بنقطة عن العرض الافتراضي.',
        en: 'In Linux, filenames starting with a leading dot are hidden from default listing.',
      },
      {
        ar: 'تحتاج خيارين مع ls: الأول لإظهار الملفات المخفية (-a) والثاني لعرض التفاصيل والصلاحيات (-l).',
        en: 'You need two flags on ls: -a for hidden dotfiles and -l for long permission details.',
      },
      {
        ar: 'ادمج الخيارين في راية واحدة مع الأمر ls.',
        en: 'Combine -l and -a on the ls command.',
      },
    ],
    explanation: {
      ar: 'الخيار -a (all) يعرض الملفات التي تبدأ بنقطة مثل .env و .gitignore، والخيار -l (long) يعرض الصلاحيات والحجم.',
      en: 'The -a flag includes dotfiles starting with a period (.env, .gitignore), while -l prints the permission mode string.',
    },
    misconceptionNote: {
      ar: 'تشغيل touch .env ينشئ ملفاً إذا لم يكن موجوداً ولا يعرض قائمة الملفات أو صلاحياتها.',
      en: 'Running touch .env creates an empty file if missing—it does not list directory contents or permissions.',
    },
  },
  'q-aib100-chmod-secrets': {
    id: 'q-aib100-chmod-secrets',
    lessonId: 'aib-100-permissions-pipes-logs',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['permissions', 'chmod', 'security'],
    sourceRef: 'AIB-100 • Lesson 3 • Least-Privilege Permissions',
    references: [
      {
        title: { ar: 'GNU Coreutils: chmod', en: 'GNU Coreutils Manual: chmod invocation' },
        url: 'https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html',
        publisher: 'GNU Project',
      },
    ],
    prompt: {
      ar: 'ظهر في مخرجات ls -la أن ملف .env يملك الصلاحية 644 (-rw-r--r--) على خادم مشترك، مما يسمح لمستخدمين آخرين بقراءته. ما الأمر الصحيح لحصر القراءة والكتابة بالمالك فقط؟',
      en: 'ls -la shows your .env file has mode 644 (-rw-r--r--) on a shared server, allowing other local users to read it. Which command restricts read/write strictly to the owner?',
    },
    options: [
      { ar: 'chmod 777 .env', en: 'chmod 777 .env' },
      { ar: 'chmod 600 .env', en: 'chmod 600 .env' },
      { ar: 'chmod +x .env', en: 'chmod +x .env' },
      { ar: 'ls -la .env', en: 'ls -la .env' },
    ],
    correctIndices: [1],
    hints: [
      {
        ar: 'الرقم الأول يخص المالك (6 = قراءة 4 + كتابة 2)، والرقمان التاليان للمجموعة والآخرين.',
        en: 'The first digit is Owner (6 = read 4 + write 2); the next two digits are Group and Others.',
      },
      {
        ar: 'لإلغاء أي وصول للمجموعة والآخرين نضع 00 في الخانتين الأخيرتين.',
        en: 'To deny access to Group and Others, set the last two digits to 00.',
      },
      {
        ar: 'اجمع 6 للمالك مع 0 للمجموعة و 0 للآخرين لتحديد الصلاحية الرقمية.',
        en: 'Combine 6 (owner rw-) + 0 (group) + 0 (others) in chmod.',
      },
    ],
    explanation: {
      ar: 'chmod 600 .env يضبط الصلاحية على -rw-------، أي أن المالك وحده يقرأ ويكتب الملف، بينما لا يُسمح لأي مستخدم آخر بقراءته أو تنفيذه.',
      en: 'chmod 600 .env sets mode -rw------- so only the file owner can read or write it, blocking group and other local users.',
    },
    misconceptionNote: {
      ar: 'استخدام chmod 777 لحل مشاكل الصلاحيات خطأ أمني خطير لأنه يفتح الملف للقراءة والكتابة والتنفيذ لجميع المستخدمين.',
      en: 'Using chmod 777 to "fix" permission errors is a serious security flaw—it grants full read/write/execute access to everyone.',
    },
  },
  'q-aib100-pipe-grep-logs': {
    id: 'q-aib100-pipe-grep-logs',
    lessonId: 'aib-100-permissions-pipes-logs',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'multiple_select',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['pipes', 'grep', 'log-analysis'],
    sourceRef: 'AIB-100 • Lesson 3 • Pipelines & Streams',
    references: [
      {
        title: { ar: 'دليل GNU Grep', en: 'GNU Grep Manual' },
        url: 'https://www.gnu.org/software/grep/manual/grep.html',
        publisher: 'GNU Project',
      },
    ],
    prompt: {
      ar: 'لديك ملف سجل طويل logs/api.log وتريد استخراج أسطر الأخطاء أو عدّها بسرعة باستخدام الأنابيب (Pipes). أي أوامر صحيحة؟',
      en: 'You have a large logs/api.log file and want to isolate or count errors quickly using pipes. Which commands are valid?',
    },
    options: [
      { ar: 'cat logs/api.log | grep ERROR', en: 'cat logs/api.log | grep ERROR' },
      { ar: 'cat logs/api.log | grep ERROR | wc -l', en: 'cat logs/api.log | grep ERROR | wc -l' },
      { ar: 'tail -n 5 logs/api.log (لعرض آخر 5 أسطر)', en: 'tail -n 5 logs/api.log (inspect the last 5 log lines)' },
      { ar: 'mkdir logs/api.log | grep ERROR', en: 'mkdir logs/api.log | grep ERROR' },
    ],
    correctIndices: [0, 1, 2],
    hints: [
      {
        ar: 'الأنبوب | يمرّر المخرجات النصية للأمر الأول كمدخلات للأمر التالي.',
        en: 'The pipe | passes stdout from the left command into stdin of the right command.',
      },
      {
        ar: 'تحقق من الأوامر التي تقرأ النصوص أو تعدّها مقابل الأمر الذي ينشئ مجلدات.',
        en: 'Check which commands read/filter/count text lines versus creating directories.',
      },
      {
        ar: 'mkdir ينشئ مجلداً ولا يقرأ ملف السجل، بينما cat و tail و grep و wc -l تعمل على النصوص.',
        en: 'mkdir creates directories rather than emitting log lines; cat, tail, grep, and wc -l inspect text streams.',
      },
    ],
    explanation: {
      ar: 'دمج cat أو tail مع grep ثم wc -l يتيح تصفية السجلات وحساب عدد الأخطاء فوراً دون فتح محرر نصوص ثقيل على الخادم.',
      en: 'Chaining cat or tail into grep and wc -l lets you filter log events and count errors immediately without loading huge files into an editor.',
    },
    misconceptionNote: {
      ar: 'الأنابيب تعمل على تدفق النصوص (stdout → stdin)، لذا يجب أن ينتج الأمر الأيسر نصاً ذا معنى للأمر الأيمن.',
      en: 'Pipes connect stdout → stdin text streams, so the left-hand command must emit text lines for the filter.',
    },
  },
  'q-aib100-permissions-match': {
    id: 'q-aib100-permissions-match',
    lessonId: 'aib-100-permissions-pipes-logs',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'matching',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['permissions', 'pipes', 'security'],
    sourceRef: 'AIB-100 • Lesson 3 • Modes & Pipelines Matching',
    references: [
      {
        title: { ar: 'GNU Coreutils: أوضاع الملفات', en: 'GNU Coreutils: Numeric Modes' },
        url: 'https://www.gnu.org/software/coreutils/manual/html_node/Numeric-Modes.html',
        publisher: 'GNU Project',
      },
    ],
    prompt: {
      ar: 'طابق كل أمر أو صلاحية في Linux بدوره الهندسي الصحيح في بيئة خدمة الذكاء الاصطناعي:',
      en: 'Match each Linux permission mode or pipeline command with its exact engineering role:',
    },
    matchingPairs: [
      {
        id: 'm-600',
        left: { ar: 'chmod 600 .env', en: 'chmod 600 .env' },
        right: { ar: 'حصر قراءة وكتابة الأسرار بالمالك فقط (-rw-------)', en: 'Lock secrets to owner read/write only (-rw-------)' },
      },
      {
        id: 'm-755',
        left: { ar: 'chmod +x scripts/start.sh', en: 'chmod +x scripts/start.sh' },
        right: { ar: 'تفعيل قابلية التشغيل للسكربت (755)', en: 'Enable script execution permission (755)' },
      },
      {
        id: 'm-pipe',
        left: { ar: 'tail -n 50 api.log | grep ERROR | wc -l', en: 'tail -n 50 api.log | grep ERROR | wc -l' },
        right: { ar: 'عدّ أسطر الأخطاء في آخر 50 سطراً من السجل', en: 'Count ERROR events in the last 50 log lines' },
      },
      {
        id: 'm-777',
        left: { ar: 'chmod 777', en: 'chmod 777' },
        right: { ar: 'ممارسة خطرة تمنح كل المستخدمين كامل الصلاحيات', en: 'Unsafe anti-pattern granting world rwx access' },
      },
    ],
    hints: [
      {
        ar: 'تذكّر: 6 تعني قراءة+كتابة، و +x تعني إضافة بت التنفيذ، والأنبوب | يمرر السطور للعدّ.',
        en: 'Remember: 6 = read+write, +x adds execute bit, and | streams filtered lines to wc -l.',
      },
      {
        ar: 'الرقم 777 يمنح 4+2+1 لكل من المالك والمجموعة والبقية.',
        en: 'Mode 777 grants 4+2+1 to Owner, Group, and Everyone.',
      },
      {
        ar: 'اربط .env بأقل صلاحية (600) وسكربت start.sh بـ +x ومراقبة السجل بـ grep | wc -l.',
        en: 'Pair .env with 600, start.sh with +x, and log counting with grep | wc -l.',
      },
    ],
    explanation: {
      ar: 'مبدأ أقل صلاحية يجمع بين 600 لحماية الأسرار و 755 لتشغيل السكربتات مع تجنب 777 دائماً، بينما تختصر الأنابيب فحص السجلات.',
      en: 'Least privilege pairs mode 600 for secrets with 755 for scripts (never 777), while pipes turn raw logs into fast counts.',
    },
    misconceptionNote: {
      ar: 'منح +x لملف .env أو استخدام 777 عند تعثر التشغيل يخلق ثغرات أمنية على الخوادم المشتركة.',
      en: 'Granting +x on .env or applying 777 during debugging introduces real security exposure on shared hosts.',
    },
  },
  'q-aib100-uv-venv': {
    id: 'q-aib100-uv-venv',
    lessonId: 'aib-100-python-toolchains',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['python-env', 'uv', 'venv', 'reproducibility'],
    sourceRef: 'AIB-100 • Lesson 4 • Isolated Python Toolchains',
    references: [
      {
        title: { ar: 'توثيق Python الرسمي: venv', en: 'Python Docs: Creation of virtual environments (venv)' },
        url: 'https://docs.python.org/3/library/venv.html',
        publisher: 'Python Software Foundation',
      },
      {
        title: { ar: 'توثيق uv الرسمي', en: 'Astral uv Documentation' },
        url: 'https://docs.astral.sh/uv/',
        publisher: 'Astral',
      },
    ],
    prompt: {
      ar: 'على خادم Ubuntu حديث، حاول مهندس تثبيت FastAPI مباشرةً في Python الخاص بالنظام فظهر خطأ externally-managed-environment (PEP 668). ما الممارسة الهندسية الصحيحة؟',
      en: 'On a modern Ubuntu server, installing FastAPI into system Python fails with externally-managed-environment (PEP 668). What is the correct engineering practice?',
    },
    options: [
      { ar: 'تشغيل pip install --break-system-packages بصلاحية sudo', en: 'Run sudo pip install --break-system-packages' },
      { ar: 'إنشاء بيئة معزولة (.venv عبر uv sync أو python3 -m venv .venv) وتثبيت حزم المشروع داخلها', en: 'Create a project-local isolated .venv (via uv sync or python3 -m venv .venv) and install dependencies there' },
      { ar: 'حذف مجلد /usr/bin/python3 وإعادة التثبيت يدوياً', en: 'Delete /usr/bin/python3 and reinstall manually' },
      { ar: 'تغيير صلاحية النظام إلى chmod 777 /usr/lib/python3', en: 'Run chmod 777 on /usr/lib/python3' },
    ],
    correctIndices: [1],
    hints: [
      {
        ar: 'تهدف قاعدة PEP 668 إلى حماية أدوات نظام التشغيل (مثل apt) من تضارب الحزم مع مشاريعك.',
        en: 'PEP 668 protects OS tools (like apt) from breaking when project Python dependencies change.',
      },
      {
        ar: 'الحل ليس كسر حماية النظام بل عزل حزم كل مشروع داخل مجلده الخاص.',
        en: 'The solution is never to bypass OS protection, but to isolate dependencies per project.',
      },
      {
        ar: 'ابحث عن الخيار الذي ينشئ بيئة افتراضية محلية .venv عبر venv أو uv.',
        en: 'Choose the option that uses a project-local .venv with venv or uv.',
      },
    ],
    explanation: {
      ar: 'عزل كل خدمة AI داخل .venv عبر python3 -m venv أو uv sync يمنع تعارض إصدارات PyTorch/FastAPI بين المشاريع ويحافظ على استقرار نظام التشغيل.',
      en: 'Isolating each AI service inside .venv via python3 -m venv or uv sync prevents PyTorch/FastAPI version conflicts and keeps OS Python intact.',
    },
    misconceptionNote: {
      ar: 'استخدام --break-system-packages أو sudo pip قد يعطّل مدير الحزم apt في Linux ويجعل البيئة غير قابلة للتكرار.',
      en: 'Using --break-system-packages or sudo pip can corrupt Linux system utilities and breaks reproducible builds.',
    },
  },
  'q-aib100-pyproject-match': {
    id: 'q-aib100-pyproject-match',
    lessonId: 'aib-100-python-toolchains',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'matching',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['pyproject', 'uv-lock', 'python-packaging'],
    sourceRef: 'AIB-100 • Lesson 4 • Modern Python Packaging',
    references: [
      {
        title: { ar: 'دليل تعبئة Python: pyproject.toml', en: 'Python Packaging User Guide: pyproject.toml' },
        url: 'https://packaging.python.org/en/latest/guides/writing-pyproject-toml/',
        publisher: 'PyPA',
      },
    ],
    prompt: {
      ar: 'اربط كل ملف أو أمر في بيئة Python الحديثة بدوره الدقيق في ضمان القابلية للتكرار:',
      en: 'Match each modern Python project artifact or command with its role in reproducibility:',
    },
    matchingPairs: [
      {
        id: 'py-toml',
        left: { ar: 'pyproject.toml', en: 'pyproject.toml' },
        right: { ar: 'يعرّف اسم المشروع وإصدار Python والاعتماديات الأساسية', en: 'Declares project metadata, Python constraint, and direct dependencies' },
      },
      {
        id: 'py-lock',
        left: { ar: 'uv.lock', en: 'uv.lock' },
        right: { ar: 'يثبّت الإصدارات والتجزئات (Hashes) الدقيقة لكل حزمة وفرعها', en: 'Pins exact resolved versions and cryptographic hashes across machines' },
      },
      {
        id: 'py-venv',
        left: { ar: '.venv/', en: '.venv/' },
        right: { ar: 'مجلد معزول محلياً لتثبيت الحزم — يُستبعد في .gitignore', en: 'Local isolated site-packages folder — always excluded in .gitignore' },
      },
      {
        id: 'py-sync',
        left: { ar: 'uv sync --frozen', en: 'uv sync --frozen' },
        right: { ar: 'يبني البيئة في CI/الإنتاج مطابقاً لملف القفل دون تعديله', en: 'Reproduces the environment in CI/prod strictly from the lockfile' },
      },
    ],
    hints: [
      {
        ar: 'فرّق بين ملف التوصيف المباشر (toml)، وملف التثبيت الحتمي (lock)، ومجلد التثبيت الفعلي (.venv).',
        en: 'Distinguish declared metadata (toml), pinned resolution graph (lock), and installed local folder (.venv).',
      },
      {
        ar: 'مجلد .venv ثقيل ومرتبط بالجهاز المحلي لذا لا يُرفع لـ Git أبداً.',
        en: '.venv holds platform binaries and is never committed to Git.',
      },
      {
        ar: 'راية --frozen تضمن فشل البناء في CI إذا كان القفل غير متطابق بدلاً من التحديث العشوائي.',
        en: 'The --frozen flag ensures CI installs exact locked dependencies without silently mutating the lockfile.',
      },
    ],
    explanation: {
      ar: 'الجمع بين pyproject.toml و uv.lock داخل Git مع استبعاد .venv/ يضمن أن يعمل الكود بنفس الإصدارات على حاسوبك وفي CI وخادم الإنتاج.',
      en: 'Committing pyproject.toml + uv.lock while gitignoring .venv/ guarantees identical Python dependencies across laptop, CI, and production.',
    },
    misconceptionNote: {
      ar: 'رفع مجلد .venv إلى Git يضخم المستودع بملفات ثنائية مرتبطة بنظام واحد وقد يكسر التشغيل على Linux.',
      en: 'Committing .venv to Git bloats repositories with OS-specific binaries that fail across different architectures.',
    },
  },
  'q-aib100-gpu-pytorch-device': {
    id: 'q-aib100-gpu-pytorch-device',
    lessonId: 'aib-100-cpu-gpu-pytorch',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['pytorch', 'cuda', 'gpu-debugging'],
    sourceRef: 'AIB-100 • Lesson 5 • PyTorch Device & CUDA Stack',
    references: [
      {
        title: { ar: 'توثيق PyTorch: دلالات CUDA', en: 'PyTorch Docs: CUDA Semantics' },
        url: 'https://pytorch.org/docs/stable/notes/cuda.html',
        publisher: 'PyTorch / Linux Foundation',
      },
    ],
    prompt: {
      ar: 'تكتب خدمة استدلال بـ PyTorch يجب أن تعمل محلياً على جهاز CPU فقط، وتستفيد من GPU تلقائياً على خادم الإنتاج. ما النمط الهندسي الصحيح لاختيار الجهاز؟',
      en: 'You are writing a PyTorch inference service that must boot cleanly on a CPU-only laptop and automatically accelerate on a GPU server in production. Which device pattern is safe?',
    },
    options: [
      { ar: 'model.to("cuda") مباشرةً في كل الحالات', en: 'Hardcode model.to("cuda") everywhere' },
      { ar: 'device = torch.device("cuda" if torch.cuda.is_available() else "cpu") ثم نقل النموذج والمدخلات لنفس device', en: 'device = torch.device("cuda" if torch.cuda.is_available() else "cpu") and move both model and inputs to device' },
      { ar: 'إبقاء النموذج على cuda وتمرير المدخلات على cpu', en: 'Keep model on cuda while passing input tensors on cpu' },
      { ar: 'تعطيل فحص السائق nvidia-smi تماماً من خادم الإنتاج', en: 'Ignore nvidia-smi and assume CUDA is always present' },
    ],
    correctIndices: [1],
    hints: [
      {
        ar: 'استدعاء .to("cuda") على جهاز لا يحتوي GPU أو سائق NVIDIA سيفجّر استثناءً عند الإقلاع.',
        en: 'Calling .to("cuda") on a host without GPU/driver raises an unhandled exception at startup.',
      },
      {
        ar: 'كما أن وضع النموذج على GPU والمدخلات على CPU يسبب خطأ عدم تطابق الجهاز.',
        en: 'Mixing a model on GPU with input tensors on CPU triggers a device-mismatch runtime error.',
      },
      {
        ar: 'استخدم الدالة torch.cuda.is_available() لاختيار الجهاز ثم وحّد device للنموذج والموترات.',
        en: 'Select the device dynamically with torch.cuda.is_available() and place both model and tensors on it.',
      },
    ],
    explanation: {
      ar: 'التحقق عبر torch.cuda.is_available() مع توحيد .to(device) للنموذج وموترات الدخل يمنع تعطل الخدمة على أجهزة CPU ويمنع خطأ تضارب الأجهزة.',
      en: 'Dynamic selection via torch.cuda.is_available() and moving both model and inputs with .to(device) prevents CPU crashes and device-mismatch errors.',
    },
    misconceptionNote: {
      ar: 'نقل النموذج وحده إلى GPU دون نقل موتر الإدخال يسبب خطأ "Expected all tensors to be on the same device".',
      en: 'Moving only the model without moving input tensors raises "Expected all tensors to be on the same device".',
    },
  },
  'q-aib100-stack-roles-match': {
    id: 'q-aib100-stack-roles-match',
    lessonId: 'aib-100-local-ai-stack-debug',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'matching',
    assessmentMode: 'objective',
    difficulty: 'architectural',
    skillTags: ['docker', 'ollama', 'pgvector', 'redis', 'local-stack'],
    sourceRef: 'AIB-100 • Lesson 6 • Local AI Backend Stack',
    references: [
      {
        title: { ar: 'توثيق Docker الرسمي', en: 'Docker Documentation: Overview' },
        url: 'https://docs.docker.com/get-started/',
        publisher: 'Docker',
      },
      {
        title: { ar: 'مستودع pgvector الرسمي', en: 'pgvector Documentation' },
        url: 'https://github.com/pgvector/pgvector',
        publisher: 'pgvector',
      },
    ],
    prompt: {
      ar: 'طابق كل مكوّن في مكدس هندسة الذكاء الاصطناعي المحلي بمسؤوليته الحقيقية ومنفذه الافتراضي:',
      en: 'Match each component of a local AI engineering stack with its concrete backend responsibility:',
    },
    matchingPairs: [
      {
        id: 'st-docker',
        left: { ar: 'Docker + Volumes (-v)', en: 'Docker + Volumes (-v)' },
        right: { ar: 'تغليف الخدمة في حاوية معزولة مع حفظ البيانات دائماً على القرص', en: 'Containerize runtime dependencies while persisting stateful files on disk' },
      },
      {
        id: 'st-ollama',
        left: { ar: 'Ollama (:11434)', en: 'Ollama (:11434)' },
        right: { ar: 'تشغيل النماذج اللغوية محلياً عبر HTTP API دون تكلفة سحابية', en: 'Serve local LLM inference over HTTP API for offline/dev testing' },
      },
      {
        id: 'st-pg',
        left: { ar: 'PostgreSQL + pgvector (:5432)', en: 'PostgreSQL + pgvector (:5432)' },
        right: { ar: 'تخزين البيانات العلائقية ومتجهات Embeddings للبحث الدلالي في RAG', en: 'Persist relational records alongside vector embeddings for RAG similarity search' },
      },
      {
        id: 'st-redis',
        left: { ar: 'Redis (:6379)', en: 'Redis (:6379)' },
        right: { ar: 'ذاكرة سريعة للتخزين المؤقت وتحديد المعدل وطوابير المهام الخلفية', en: 'In-memory cache, rate-limiting store, and async worker queue broker' },
      },
    ],
    hints: [
      {
        ar: 'فرّق بين خادم استدلال النماذج، وقاعدة البيانات الدائمة للمتجهات، والذاكرة المؤقتة السريعة، وأداة الحاويات.',
        en: 'Separate model inference server, persistent vector database, in-memory cache/queue, and container runtime.',
      },
      {
        ar: 'Ollama يفتح المنفذ 11434، و Postgres مع إضافة pgvector يستخدم 5432، و Redis يستخدم 6379.',
        en: 'Ollama listens on :11434, Postgres+pgvector on :5432, and Redis on :6379.',
      },
      {
        ar: 'Docker Volumes تحفظ بيانات Postgres/Ollama عند إيقاف الحاويات.',
        en: 'Docker Volumes ensure stateful Postgres/Ollama files survive container restarts.',
      },
    ],
    explanation: {
      ar: 'مكدس الإنتاج المحلي للذكاء الاصطناعي يوزع الأدوار بوضوح: Docker للعزل والاستمرارية، Ollama للاستدلال المحلي، PostgreSQL+pgvector للحفظ والمتجهات، و Redis للسرعة والطوابير.',
      en: 'A practical local AI stack separates concerns cleanly: Docker for reproducible isolation, Ollama for local inference, Postgres+pgvector for durable relational/vector data, and Redis for caching/queues.',
    },
    misconceptionNote: {
      ar: 'الاعتماد على Redis كقاعدة بيانات وحيدة دائمة أو وضع الملفات داخل حاوية Docker بدون Volume يسبب فقدان البيانات عند إعادة التشغيل.',
      en: 'Using ephemeral Docker containers without Volumes or treating an in-memory cache as sole durable DB causes data loss on restart.',
    },
  },
  'q-aib100-exit-codes': {
    id: 'q-aib100-exit-codes',
    lessonId: 'aib-100-local-ai-stack-debug',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'foundational',
    skillTags: ['processes', 'exit-codes', 'ci-cd'],
    sourceRef: 'AIB-100 • Lesson 6 • Processes & Exit Codes',
    references: [
      {
        title: { ar: 'دليل GNU Bash: حالة الخروج', en: 'GNU Bash Manual: Exit Status' },
        url: 'https://www.gnu.org/software/bash/manual/html_node/Exit-Status.html',
        publisher: 'GNU Project',
      },
    ],
    prompt: {
      ar: 'فشل سكربت healthcheck أو اختبار CI في Linux وأرجع رمز خروج (Exit Code) يساوي 1 بدلاً من 0. ماذا يعني ذلك؟',
      en: 'A Linux healthcheck script or CI step terminates with exit code 1 instead of 0. What does that indicate?',
    },
    options: [
      { ar: 'العملية نجحت تماماً، والرقم 1 يعني أن خدمة واحدة تعمل', en: 'The process succeeded; 1 means one service is healthy' },
      { ar: 'انتهت العملية بفشل أو خطأ، لأن النجاح القياسي في Linux هو 0 فقط', en: 'The process failed with an error; standard success in Linux is always exit code 0' },
      { ar: 'العملية ما زالت تعمل في الخلفية ولن تتوقف', en: 'The process is still running in the background' },
      { ar: 'الملف غير موجود لكنه سينشأ تلقائياً', en: 'The file is missing and will auto-create' },
    ],
    correctIndices: [1],
    hints: [
      {
        ar: 'في أنظمة Unix/Linux و GitHub Actions، ما القيمة الوحيدة التي تعني النجاح الكامل؟',
        en: 'In Unix/Linux and GitHub Actions, what single exit code represents clean success?',
      },
      {
        ar: 'لا تخلط بين القيم المنطقية في البرمجة (1 = True) وبين اصطلاح نظام التشغيل.',
        en: 'Do not confuse boolean True (1) with POSIX shell exit conventions.',
      },
      {
        ar: 'أي قيمة غير صفرية (1، 2، 127...) تشير إلى فشل العملية.',
        en: '0 is success; any non-zero status code (1, 2, 127...) signals failure.',
      },
    ],
    explanation: {
      ar: 'في Linux، رمز الخروج 0 يعني النجاح فقط، بينما أي رمز غير صفري (مثل 1) يعني فشل العملية، وهو ما تعتمد عليه أنظمة CI و Docker و systemd لإعادة التشغيل أو إيقاف البناء.',
      en: 'In Linux, exit code 0 means success and any non-zero exit code (such as 1) signals failure—CI pipelines, Docker, and systemd rely on this convention.',
    },
    misconceptionNote: {
      ar: 'الخلط مع القيم المنطقية (1 = True) يسبب لبساً؛ في رموز خروج Linux الصفر هو النجاح وغير الصفر هو الفشل.',
      en: 'Confusing exit codes with boolean 1=True is a common trap; in POSIX exit codes, 0 is success and non-zero is failure.',
    },
  },
  'q-aib100-diagnose-failure': {
    id: 'q-aib100-diagnose-failure',
    lessonId: 'aib-100-local-ai-stack-debug',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'ordering',
    assessmentMode: 'objective',
    difficulty: 'architectural',
    skillTags: ['troubleshooting', 'debugging-workflow'],
    sourceRef: 'AIB-100 • Lesson 6 Lab • Systematic Triage',
    references: [
      {
        title: { ar: 'دليل Docker: فحص السجلات والحاويات', en: 'Docker Docs: View container logs' },
        url: 'https://docs.docker.com/engine/logging/',
        publisher: 'Docker',
      },
    ],
    prompt: {
      ar: 'توقفت خدمة FastAPI بعد النشر على خادم Linux. رتّب خطوات التشخيص الهندسي المنهجي للوصول للسبب الجذري بسرعة:',
      en: 'A FastAPI service fails right after deployment on Linux. Order the systematic engineering diagnostic workflow:',
    },
    options: [
      { ar: 'pwd && ls -la (التحقق من مجلد التشغيل والملفات المخفية وصلاحياتها)', en: 'pwd && ls -la (verify working directory, dotfiles, and permissions)' },
      { ar: 'ps (التحقق من العمليات التي تعمل أو توقفت برمز خطأ)', en: 'ps (inspect running vs. exited processes)' },
      { ar: 'tail -n 20 logs/api.log | grep ERROR (عزل رسائل الخطأ من السجل)', en: 'tail -n 20 logs/api.log | grep ERROR (isolate error lines in logs)' },
      { ar: 'chmod 600 .env && export MODEL_API_KEY=... (إصلاح الصلاحية أو المتغير الناقص)', en: 'chmod 600 .env && export MODEL_API_KEY=... (repair permission/env and retest)' },
    ],
    correctIndices: [0, 1, 2, 3],
    hints: [
      {
        ar: 'تأكد أولاً من موقعك وبنية الملفات قبل فحص العمليات أو تعديل الإعدادات.',
        en: 'Verify location and files first before inspecting process status or editing configs.',
      },
      {
        ar: 'اقرأ السجلات بعد تحديد العملية المتعطلة لاكتشاف رسالة الخطأ الفعلية.',
        en: 'Read logs right after checking process state to read the actual error evidence.',
      },
      {
        ar: 'الإصلاح (chmod و export) يأتي آخر خطوة بعد قراءة الدليل من السجل.',
        en: 'Applying the targeted fix (chmod/export) comes last after reading log evidence.',
      },
    ],
    explanation: {
      ar: 'التشخيص القائم على الأدلة (المكان والملفات ← حالة العمليات ← السجلات ← الإصلاح المستهدف) يمنع التخمين العشوائي أو تغيير صلاحيات خطرة مثل chmod 777.',
      en: 'Evidence-driven debugging (location/files → process state → logs → targeted repair) avoids guesswork and dangerous shortcuts like chmod 777.',
    },
    misconceptionNote: {
      ar: 'إعادة تشغيل الخادم أو تعديل الصلاحيات عشوائياً قبل قراءة السجل يضيع الوقت وقد يخفي السبب الحقيقي.',
      en: 'Blindly restarting services or loosening permissions before reading logs wastes time and masks root causes.',
    },
  },
  'q-aib100-teachback-env': {
    id: 'q-aib100-teachback-env',
    lessonId: 'aib-100-local-ai-stack-debug',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    type: 'short_answer',
    assessmentMode: 'self_rubric',
    difficulty: 'architectural',
    skillTags: ['teach-back', 'production-readiness', 'linux-basics'],
    sourceRef: 'AIB-100 • Lesson 6 Capstone Check • Production Readiness',
    references: [
      {
        title: { ar: 'قاعدة العوامل الاثني عشر: تساوي البيئات', en: 'The Twelve-Factor App: Dev/Prod Parity' },
        url: 'https://12factor.net/dev-prod-parity',
        publisher: 'Twelve-Factor',
      },
    ],
    prompt: {
      ar: 'اشرح لزميل مبتدئ: لماذا تفشل خدمة AI أحياناً على الخادم رغم أنها عملت على حاسوب المطور، مع ربط الإجابة بالمسارات أو .env أو بيئة Python/Docker؟ (تقييم ذاتي بالمعيار)',
      en: 'Explain to a junior teammate: why does an AI service sometimes fail on a Linux server even when it ran on a laptop, referencing paths, .env, permissions, or Python/Docker? (Self-assessment rubric)',
    },
    rubricChecklist: [
      { ar: 'ذكرت اختلاف مجلد العمل الحالي (pwd) أو المسارات النسبية مقارنة بجهاز المطور.', en: 'Mentioned working directory (pwd) or relative path mismatches vs. local laptop.' },
      { ar: 'أوضحت أن .env مستبعد من Git ويجب تهيئته أو تمرير متغيراته للبيئة أو الحاوية.', en: 'Explained that .env is gitignored and env vars must be provisioned on the server/container.' },
      { ar: 'أشرت إلى دور صلاحيات Linux أو عزل حزم Python (venv/uv) أو توفر GPU/الخدمات الداعمة.', en: 'Referenced Linux permissions (chmod 600/+x), isolated Python (.venv/uv), or GPU/service readiness.' },
    ],
    hints: [
      {
        ar: 'تذكّر العناصر البيئية التي تتغير عند الانتقال من حاسوبك إلى الخادم.',
        en: 'Think about all runtime contracts that differ between a laptop and a Linux host.',
      },
      {
        ar: 'اذكر المسارات، ملفات الأسرار المستبعدة، صلاحيات الملفات، أو اختلاف الحزم والعتاد.',
        en: 'Cover working directories, gitignored .env files, file modes, or isolated Python/GPU differences.',
      },
      {
        ar: 'اربط كل سبب بأداة تشخيص عملية مثل pwd أو ls -la أو ps أو tail logs/api.log.',
        en: 'Connect each cause to an inspection command like pwd, ls -la, ps, or tail.',
      },
    ],
    explanation: {
      ar: 'انتقال الكود إلى خادم Linux يغير مجلد العمل، ويزيل الملفات المستبعدة مثل .env، ويخضع لسياسات صلاحيات صارمة وإصدارات حزم/عتاد محددة؛ لذا يتحقق مهندس AI الخلفي من pwd و env و ls -la و .venv قبل الإطلاق.',
      en: 'Deploying to Linux changes working directory, omits gitignored .env secrets, enforces strict file modes, and requires isolated dependencies/hardware checks—so backend engineers verify pwd, env, ls -la, and .venv before launch.',
    },
    misconceptionNote: {
      ar: 'الظن بأن "الكود وحده يكفي" غير صحيح؛ بيئة التشغيل (المسارات والمتغيرات والصلاحيات والاعتماديات) جزء أساسي من هندسة الخدمة.',
      en: 'Assuming "if the Python code runs locally, it will run anywhere" ignores runtime environment contracts (paths, env vars, permissions, and isolated deps).',
    },
  },
};

export const AIB100_QUESTIONS: Record<string, QuizQuestion> =
  hydrateQuestionsWithOsVariants(RAW_AIB100_QUESTIONS);
