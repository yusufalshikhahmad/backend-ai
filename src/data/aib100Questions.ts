import { QuizQuestion } from '../types/academy';

export const AIB100_QUESTIONS: Record<string, QuizQuestion> = {
  'q-aib100-pwd-vs-ls': {
    id: 'q-aib100-pwd-vs-ls',
    lessonId: 'aib-100-linux-files-terminal',
    courseCode: 'AIB-100',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'foundational',
    skillTags: ['linux-navigation', 'working-directory'],
    sourceRef: 'AIB-100 • Lesson 1 (Draft aligned with docs/02 & docs/03 — pending PDF)',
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
        ar: 'اسم الأمر هو اختصار لـ Print Working Directory.',
        en: 'The command name stands for Print Working Directory.',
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
    type: 'multiple_select',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['paths', 'linux-filesystem'],
    sourceRef: 'AIB-100 • Lesson 1 (Draft aligned with docs/02 & docs/03 — pending PDF)',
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
        ar: 'في خدمات الإنتاج مثل systemd أو Docker، لماذا تنكسر المسارات النسبية أحياناً؟',
        en: 'In production services like systemd or Docker, why do relative paths sometimes break?',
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
    type: 'ordering',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['cli-workflow', 'project-setup'],
    sourceRef: 'AIB-100 • Lesson 1 Lab (Draft aligned with docs/02 — pending PDF)',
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
        ar: 'استخدم ls -la في النهاية للتحقق بما في ذلك الملفات المخفية التي تبدأ بنقطة.',
        en: 'Use ls -la at the end to verify hidden dotfiles like .env.example.',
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
    type: 'multiple_select',
    assessmentMode: 'objective',
    difficulty: 'foundational',
    skillTags: ['secrets-hygiene', 'dotenv', 'git-safety'],
    sourceRef: 'AIB-100 • Lesson 2 (Draft aligned with docs/02 & docs/16 — pending PDF)',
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
        ar: 'ماذا يحدث إذا رفعت مفاتيح API حقيقية في سجل Git؟',
        en: 'What happens if real API secrets are committed into Git history?',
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
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['env-vars', 'shell-session'],
    sourceRef: 'AIB-100 • Lesson 2 (Draft aligned with docs/02 — pending PDF)',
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
        ar: 'اسم الأمر هو الكلمة الإنجليزية التي تعني "تصدير".',
        en: 'The command literally starts with the keyword export.',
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
    type: 'ordering',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['env-workflow', 'verification'],
    sourceRef: 'AIB-100 • Lesson 2 Lab (Draft aligned with docs/02 — pending PDF)',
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
        ar: 'الخطوة الأخيرة تتحقق من القيمة الفعلية داخل البيئة.',
        en: 'The final step verifies the active value in the session environment.',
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
  'q-aib100-chmod-secrets': {
    id: 'q-aib100-chmod-secrets',
    lessonId: 'aib-100-permissions-pipes-logs',
    courseCode: 'AIB-100',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['permissions', 'chmod', 'security'],
    sourceRef: 'AIB-100 • Lesson 3 (Draft aligned with docs/02 — pending PDF)',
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
    type: 'multiple_select',
    assessmentMode: 'objective',
    difficulty: 'applied',
    skillTags: ['pipes', 'grep', 'log-analysis'],
    sourceRef: 'AIB-100 • Lesson 3 (Draft aligned with docs/02 — pending PDF)',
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
        ar: 'تذكّر أن mkdir ينشئ مجلداً ولا يطبع محتوى ملف السجل.',
        en: 'Remember mkdir creates a directory—it does not output log file lines.',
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
  'q-aib100-exit-codes': {
    id: 'q-aib100-exit-codes',
    lessonId: 'aib-100-processes-troubleshooting',
    courseCode: 'AIB-100',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'foundational',
    skillTags: ['processes', 'exit-codes', 'ci-cd'],
    sourceRef: 'AIB-100 • Lesson 4 (Draft aligned with docs/02 — pending PDF)',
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
        ar: 'أي قيمة غير صفرية (1، 2، 127...) تشير إلى حالة فشل.',
        en: 'Any non-zero status code (1, 2, 127...) signals failure.',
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
    lessonId: 'aib-100-processes-troubleshooting',
    courseCode: 'AIB-100',
    type: 'ordering',
    assessmentMode: 'objective',
    difficulty: 'architectural',
    skillTags: ['troubleshooting', 'debugging-workflow'],
    sourceRef: 'AIB-100 • Lesson 4 Lab (Draft aligned with docs/02 — pending PDF)',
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
        ar: 'تأكد أولاً من موقعك وبنية الملفات، ثم افحص حالة العمليات والسجلات قبل تعديل الإعدادات.',
        en: 'Verify location/files first, then inspect process status and logs before changing permissions or env.',
      },
      {
        ar: 'الإصلاح يأتي آخر خطوة بعد قراءة الدليل من السجل.',
        en: 'Applying the fix comes last, driven by the evidence you found in logs.',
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
    lessonId: 'aib-100-processes-troubleshooting',
    courseCode: 'AIB-100',
    type: 'short_answer',
    assessmentMode: 'self_rubric',
    difficulty: 'architectural',
    skillTags: ['teach-back', 'production-readiness', 'linux-basics'],
    sourceRef: 'AIB-100 • Lesson 4 Capstone Check (Draft aligned with docs/02 — pending PDF)',
    prompt: {
      ar: 'اشرح لزميل مبتدئ: لماذا تفشل خدمة AI أحياناً على الخادم رغم أنها عملت على حاسوب المطور، مع ربط الإجابة بالمسارات أو .env أو الصلاحيات؟ (تقييم ذاتي بالمعيار)',
      en: 'Explain to a junior teammate: why does an AI service sometimes fail on a Linux server even when it ran on a laptop, referencing paths, .env, or permissions? (Self-assessment rubric)',
    },
    rubricChecklist: [
      { ar: 'ذكرت اختلاف مجلد العمل الحالي (pwd) أو المسارات النسبية مقارنة بجهاز المطور.', en: 'Mentioned working directory (pwd) or relative path mismatches vs. local laptop.' },
      { ar: 'أوضحت أن .env مستبعد من Git ويجب تهيئته أو تصدير متغيراته على الخادم.', en: 'Explained that .env is gitignored and env vars must be provisioned on the server.' },
      { ar: 'أشرت إلى دور صلاحيات Linux (مثل chmod 600 للأسرار أو +x لسكربت التشغيل).', en: 'Referenced Linux permissions (e.g., chmod 600 for secrets or +x for startup scripts).' },
    ],
    hints: [
      {
        ar: 'تذكّر العناصر الثلاثة التي تختلف بين حاسوبك والخادم: المسار، ملفات البيئة المخفية، وصلاحيات المستخدم.',
        en: 'Think of the three things that differ between laptop and server: CWD/paths, gitignored .env, and file modes.',
      },
      {
        ar: 'اذكر مثالاً عملياً مثل خطأ Permission denied أو No such file or directory.',
        en: 'Include a concrete failure mode such as Permission denied or No such file or directory.',
      },
    ],
    explanation: {
      ar: 'انتقال الكود إلى خادم Linux يغير مجلد العمل، ويزيل الملفات المستبعدة مثل .env، ويخضع لسياسات صلاحيات صارمة؛ لذا يتحقق مهندس AI الخلفي من pwd و env و ls -la قبل الإطلاق.',
      en: 'Deploying to Linux changes working directory, omits gitignored .env secrets, and enforces strict file permissions—so backend engineers verify pwd, env, and ls -la before launch.',
    },
    misconceptionNote: {
      ar: 'الظن بأن "الكود وحده يكفي" غير صحيح؛ بيئة التشغيل (المسارات والمتغيرات والصلاحيات) جزء أساسي من هندسة الخدمة.',
      en: 'Assuming "if the Python code runs locally, it will run anywhere" ignores runtime environment contracts (paths, env vars, and permissions).',
    },
  },
  'q-aib100-dotfile-visibility': {
    id: 'q-aib100-dotfile-visibility',
    lessonId: 'aib-100-files-env-secrets',
    courseCode: 'AIB-100',
    type: 'single_choice',
    assessmentMode: 'objective',
    difficulty: 'foundational',
    skillTags: ['dotfiles', 'ls-flags'],
    sourceRef: 'AIB-100 • Lesson 2 (Draft aligned with docs/02 — pending PDF)',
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
        ar: 'تحتاج خيارين مع ls: الأول لإظهار الملفات المخفية (-a) والثاني لعرض التفاصيل والصلاحيات (-l).',
        en: 'You need two flags on ls: -a for hidden dotfiles and -l for long permission details.',
      },
      {
        ar: 'يمكن دمجهما في راية واحدة مع الأمر ls.',
        en: 'Combine both flags on the ls command.',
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
};
