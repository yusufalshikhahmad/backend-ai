import { TerminalExercise } from '../types/academy';
import { INITIAL_CWD } from '../engine/terminalFs';
import { hydrateExercisesWithOsVariants } from './aib100WindowsVariants';

const RAW_TERMINAL_EXERCISES: Record<string, TerminalExercise> = {
  'ex-aib100-nav-tree': {
    id: 'ex-aib100-nav-tree',
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-linux-files-terminal',
    environmentScope: 'simulated',
    title: {
      ar: 'التمرين ١: استكشاف بيئة المشروع وتجهيز خدمة Agent',
      en: 'Exercise 1: Workspace Navigation & Service Scaffolding',
    },
    learningObjective: {
      ar: 'التأكد من مجلد العمل الحالي، إظهار الملفات المخفية، وإنشاء بنية مجلد خدمة جديد بمسار دقيق.',
      en: 'Verify your current working directory, reveal hidden dotfiles, and scaffold a nested service directory.',
    },
    instructions: [
      { ar: 'استخدم pwd و ls -la لرؤية الملفات المخفية مثل .env.example.', en: 'Run pwd and ls -la to inspect hidden dotfiles like .env.example.' },
      { ar: 'أنشئ المجلد services/agent-worker باستخدام mkdir -p.', en: 'Create services/agent-worker using mkdir -p.' },
      { ar: 'أنشئ ملف README.md داخل services/agent-worker.', en: 'Create README.md inside services/agent-worker.' },
    ],
    allowedCommands: ['pwd', 'ls', 'cd', 'mkdir', 'touch', 'cat', 'help', 'clear'],
    expectedResult: {
      ar: 'وجود الملف /home/engineer/ai-backend/services/agent-worker/README.md وتشغيل ls -la للتحقق.',
      en: 'File /home/engineer/ai-backend/services/agent-worker/README.md exists after inspecting dotfiles with ls -la.',
    },
    hints: [
      { ar: 'تحقق من موقعك الحالي أولاً وتأكد من إظهار الملفات التي تبدأ بنقطة.', en: 'Confirm your current location and make sure hidden dotfiles are listed.' },
      { ar: 'استخدم ls -la ثم mkdir -p لإنشاء المسار المتداخل دفعة واحدة.', en: 'Run ls -la, then use mkdir -p to create nested parent folders cleanly.' },
      { ar: 'التسلسل الكامل: ls -la ثم mkdir -p services/agent-worker ثم touch services/agent-worker/README.md', en: 'Exact sequence: ls -la, mkdir -p services/agent-worker, touch services/agent-worker/README.md' },
    ],
    completionExplanation: {
      ar: 'أحسنت! التحقق أولاً بـ pwd و ls -la يمنع إنشاء ملفات داخل مسار خاطئ أو نسيان ملفات البيئة المخفية.',
      en: 'Well done! Inspecting with pwd and ls -la first prevents scaffolding in the wrong folder or missing hidden dotfiles.',
    },
    initialCwd: INITIAL_CWD,
    initialEnv: {},
    validationRules: {
      requiredFiles: ['/home/engineer/ai-backend/services/agent-worker/README.md'],
      requiredCommandGroups: [
        ['ls -la', 'ls -al', 'get-childitem -force', 'gci -force', 'ls -force', 'dir -force'],
      ],
    },
  },
  'ex-aib100-env-config': {
    id: 'ex-aib100-env-config',
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-files-env-secrets',
    environmentScope: 'simulated',
    title: {
      ar: 'التمرين ٢: تهيئة متغيرات البيئة وعزل ملف .env',
      en: 'Exercise 2: Configuring Environment Variables & .env Isolation',
    },
    learningObjective: {
      ar: 'قراءة قالب .env.example، إنشاء ملف .env محلي، وضبط متغير بيئة داخل الجلسة.',
      en: 'Inspect .env.example, create a local .env file safely, and export a runtime variable in the shell session.',
    },
    instructions: [
      { ar: 'اقرأ محتوى .env.example و .gitignore عبر الأمر cat.', en: 'Read .env.example and .gitignore using cat.' },
      { ar: 'أنشئ ملف .env واكتب داخله MODEL_PORT=8080 عبر echo "MODEL_PORT=8080" > .env.', en: 'Create .env containing MODEL_PORT=8080 using echo "MODEL_PORT=8080" > .env.' },
      { ar: 'صدّر المتغير في الجلسة الحالية: export MODEL_PORT=8080.', en: 'Export the runtime variable in your shell: export MODEL_PORT=8080.' },
    ],
    allowedCommands: ['cat', 'echo', 'export', 'env', 'ls', 'pwd', 'help', 'clear'],
    expectedResult: {
      ar: 'ملف .env يحتوي MODEL_PORT=8080 وقيمة MODEL_PORT في البيئة تساوي 8080.',
      en: '.env file contains MODEL_PORT=8080 and exported session variable MODEL_PORT equals 8080.',
    },
    hints: [
      { ar: 'تذكّر الفرق بين حفظ القيمة في ملف .env على القرص وبين تصديرها للجلسة.', en: 'Distinguish saving config inside .env on disk vs exporting it into the active shell environment.' },
      { ar: 'استخدم > لإعادة التوجيه إلى .env، ثم export دون مسافات حول علامة المساواة.', en: 'Use > to write .env, then export with zero spaces around =.' },
      { ar: 'نفّذ: echo "MODEL_PORT=8080" > .env ثم export MODEL_PORT=8080', en: 'Run: echo "MODEL_PORT=8080" > .env and export MODEL_PORT=8080' },
    ],
    completionExplanation: {
      ar: 'ممتاز! هكذا تحصل خدمات FastAPI على إعداداتها من البيئة أو من .env المستبعد في .gitignore دون كشف الأسرار في الكود.',
      en: 'Great! That is how FastAPI services receive config from runtime env vars or an ignored .env file without hardcoding secrets.',
    },
    initialCwd: INITIAL_CWD,
    initialEnv: {},
    validationRules: {
      requiredFiles: ['/home/engineer/ai-backend/.env'],
      fileContentChecks: [{ path: '/home/engineer/ai-backend/.env', includes: 'MODEL_PORT=8080' }],
      requiredEnv: { MODEL_PORT: '8080' },
    },
  },
  'ex-aib100-logs-perms': {
    id: 'ex-aib100-logs-perms',
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-permissions-pipes-logs',
    environmentScope: 'simulated',
    title: {
      ar: 'التمرين ٣: ضبط الصلاحيات وتصفية سجلات الأعطال بـ grep',
      en: 'Exercise 3: Fixing Permissions & Filtering Logs with Pipes',
    },
    learningObjective: {
      ar: 'تقييد صلاحية ملف الأسرار .env إلى 600، جعل سكربت التشغيل قابلاً للتنفيذ (+x)، وتصفية أخطاء السجل.',
      en: 'Restrict .env secrets to mode 600, make scripts/start.sh executable (+x), and filter ERROR lines with grep.',
    },
    instructions: [
      { ar: 'شغّل cat logs/api.log | grep ERROR لاكتشاف الأخطاء في السجل.', en: 'Run cat logs/api.log | grep ERROR to isolate error events.' },
      { ar: 'اضبط صلاحية ملف .env إلى القراءة والكتابة للمالك فقط: chmod 600 .env.', en: 'Lock down .env to owner read/write only: chmod 600 .env.' },
      { ar: 'امنح سكربت التشغيل صلاحية التنفيذ: chmod +x scripts/start.sh.', en: 'Grant execute permission to the startup script: chmod +x scripts/start.sh.' },
    ],
    allowedCommands: ['ls', 'cat', 'grep', 'chmod', 'tail', 'wc', 'pwd', 'help', 'clear'],
    expectedResult: {
      ar: 'صلاحية .env = 600، صلاحية scripts/start.sh = 755، وتم تصفية السجلات بـ grep ERROR.',
      en: '.env mode is 600, scripts/start.sh mode is 755, and logs filtered via grep ERROR.',
    },
    hints: [
      { ar: 'تحتاج عزل أسطر ERROR بالأنبوب أولاً ثم تطبيق أقل صلاحية للملفات.', en: 'First filter ERROR lines with a pipe, then apply least-privilege file modes.' },
      { ar: 'استخدم 600 لملف الأسرار .env و +x لسكربت التشغيل scripts/start.sh.', en: 'Use 600 for secret file .env and +x for executable scripts/start.sh.' },
      { ar: 'نفّذ: cat logs/api.log | grep ERROR ثم chmod 600 .env ثم chmod +x scripts/start.sh', en: 'Run: cat logs/api.log | grep ERROR, chmod 600 .env, and chmod +x scripts/start.sh' },
    ],
    completionExplanation: {
      ar: 'رائع! استخدام chmod 600 يحمي المفاتيح من بقية المستخدمين على الخادم، والأنابيب (Pipes) تسرّع تشخيص السجلات الضخمة.',
      en: 'Nicely done! Mode 600 protects secrets from other system users, while pipes let you isolate critical log lines fast.',
    },
    initialCwd: INITIAL_CWD,
    initialEnv: {},
    initialFiles: [
      {
        path: '/home/engineer/ai-backend/.env',
        mode: '644',
        content: 'APP_ENV=production\nMODEL_API_KEY=demo-redacted-token',
      },
    ],
    validationRules: {
      requiredModes: [
        { path: '/home/engineer/ai-backend/.env', mode: '600' },
        { path: '/home/engineer/ai-backend/scripts/start.sh', mode: '755' },
      ],
      requiredCommandGroups: [['grep error', 'select-string', 'sls']],
    },
  },
  'ex-aib100-debug-crash': {
    id: 'ex-aib100-debug-crash',
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-local-ai-stack-debug',
    environmentScope: 'simulated',
    title: {
      ar: 'التمرين ٤: تشخيص فشل إقلاع خدمة FastAPI وإصلاحه',
      en: 'Exercise 4: Troubleshooting a Broken AI Service Startup',
    },
    learningObjective: {
      ar: 'تشخيص سبب تعذّر قراءة .env وفقدان متغير MODEL_API_KEY باستخدام ps و ls -la و grep، ثم إصلاح الخلل.',
      en: 'Diagnose why .env fails to load and MODEL_API_KEY is missing using ps, ls -la, and grep, then fix both.',
    },
    instructions: [
      { ar: 'افحص العمليات الجارية عبر ps ثم راجع آخر أسطر السجل: tail -n 3 logs/api.log.', en: 'Inspect processes with ps and check recent logs with tail -n 3 logs/api.log.' },
      { ar: 'جرّب cat .env لتكتشف أن الصلاحية 000 تمنع القراءة، ثم أصلحها إلى chmod 600 .env.', en: 'Try cat .env to observe the mode 000 Permission denied error, then fix it with chmod 600 .env.' },
      { ar: 'تحقق من المتغيرات واضبط export MODEL_API_KEY=local-dev-key لتهيئة التشغيل.', en: 'Set the missing runtime variable: export MODEL_API_KEY=local-dev-key.' },
    ],
    allowedCommands: ['ps', 'tail', 'head', 'grep', 'cat', 'ls', 'chmod', 'export', 'env', 'pwd', 'help', 'clear'],
    expectedResult: {
      ar: 'استكشاف السجل والعمليات، إصلاح صلاحية .env إلى 600، وضبط MODEL_API_KEY.',
      en: 'Inspected processes/logs, repaired .env permissions to 600, and exported MODEL_API_KEY.',
    },
    hints: [
      { ar: 'ابدأ بجمع الأدلة من حالة العمليات وآخر السجلات قبل تعديل أي شيء.', en: 'Gather evidence from process state and recent logs before changing anything.' },
      { ar: 'ستجد سببين مترابطين: صلاحية .env مقفلة بـ 000 وغياب MODEL_API_KEY.', en: 'You will find two linked faults: .env locked at mode 000 and missing MODEL_API_KEY.' },
      { ar: 'نفّذ: ps ثم tail -n 3 logs/api.log ثم chmod 600 .env ثم export MODEL_API_KEY=local-dev-key', en: 'Run: ps, tail -n 3 logs/api.log, chmod 600 .env, and export MODEL_API_KEY=local-dev-key' },
    ],
    completionExplanation: {
      ar: 'ممتاز! هذا هو منهج التشخيص المنهجي على Linux: العمليات (ps) ← السجلات (logs) ← الصلاحيات (ls -la/chmod) ← البيئة (env/export).',
      en: 'Excellent! That is systematic Linux debugging: processes (ps) → logs (tail/grep) → permissions (ls -la/chmod) → env vars.',
    },
    initialCwd: INITIAL_CWD,
    initialEnv: {},
    initialFiles: [
      {
        path: '/home/engineer/ai-backend/.env',
        mode: '000',
        content: 'APP_ENV=staging\nMODEL_PORT=8000',
      },
    ],
    validationRules: {
      requiredModes: [{ path: '/home/engineer/ai-backend/.env', mode: '600' }],
      requiredEnv: { MODEL_API_KEY: 'local-dev-key' },
      requiredCommandGroups: [['ps', 'get-process', 'gps']],
    },
  },
};

export const TERMINAL_EXERCISES: Record<string, TerminalExercise> =
  hydrateExercisesWithOsVariants(RAW_TERMINAL_EXERCISES);

export const AIB100_LAB_EXERCISES_ORDER: string[] = [
  'ex-aib100-nav-tree',
  'ex-aib100-env-config',
  'ex-aib100-logs-perms',
  'ex-aib100-debug-crash',
];
