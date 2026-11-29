import { LocalizedText, ShellMode } from '../types/academy';

export interface CommandPair {
  id: string;
  category: 'navigation' | 'files' | 'env' | 'permissions' | 'logs' | 'python' | 'infra';
  concept: LocalizedText;
  linux: string;
  windowsPowerShell: string;
  windowsNote: LocalizedText;
  lessonSlug: string;
  keywords: string[];
}

export const COMMAND_TRANSLATION_PAIRS: readonly CommandPair[] = [
  {
    id: 'cmd-pwd',
    category: 'navigation',
    concept: { ar: 'معرفة مجلد العمل الحالي', en: 'Print current working directory' },
    linux: 'pwd',
    windowsPowerShell: 'Get-Location',
    windowsNote: {
      ar: 'يدعم PowerShell الاسم المختصر pwd كـ alias لـ Get-Location، وتظهر المسارات بصيغة C:\\Users\\engineer\\...',
      en: 'PowerShell supports pwd as an alias for Get-Location, returning Windows paths like C:\\Users\\engineer\\...',
    },
    lessonSlug: 'aib-100-linux-files-terminal',
    keywords: ['pwd', 'get-location', 'gl', 'cwd', 'path', 'مسار'],
  },
  {
    id: 'cmd-ls-hidden',
    category: 'navigation',
    concept: { ar: 'عرض جميع الملفات بما فيها المخفية (.env)', en: 'List all files including hidden dotfiles (.env)' },
    linux: 'ls -la',
    windowsPowerShell: 'Get-ChildItem -Force',
    windowsNote: {
      ar: 'في PowerShell يمكنك أيضاً استخدام ls -Force؛ بدون -Force تُخفى الملفات المخفية.',
      en: 'In PowerShell you can also use ls -Force; without -Force hidden files are omitted.',
    },
    lessonSlug: 'aib-100-linux-files-terminal',
    keywords: ['ls', 'ls -la', 'get-childitem', 'gci', 'dir', 'force', 'hidden', 'ملفات مخفية'],
  },
  {
    id: 'cmd-cd',
    category: 'navigation',
    concept: { ar: 'الانتقال لمجلد آخر أو الصعود للمجلد الأب', en: 'Change directory or move to parent folder' },
    linux: 'cd services/rag-api && cd ..',
    windowsPowerShell: 'Set-Location services\\rag-api; Set-Location ..',
    windowsNote: {
      ar: 'يقبل PowerShell كلاً من \\ و / في المسارات، ويعمل الأمر cd كـ alias لـ Set-Location.',
      en: 'PowerShell accepts both \\ and / separators, and cd works as an alias for Set-Location.',
    },
    lessonSlug: 'aib-100-linux-files-terminal',
    keywords: ['cd', 'set-location', 'sl', 'parent', 'انتقال'],
  },
  {
    id: 'cmd-mkdir',
    category: 'files',
    concept: { ar: 'إنشاء مجلدات متداخلة دفعة واحدة', en: 'Create nested directories recursively' },
    linux: 'mkdir -p services/agent-worker',
    windowsPowerShell: 'New-Item -ItemType Directory -Force services\\agent-worker',
    windowsNote: {
      ar: 'الراية -Force في PowerShell تُنشئ المجلدات الأبوية المفقودة ولا تفشل إذا كان المجلد موجوداً مسبقاً (مكافئ -p).',
      en: '-Force in PowerShell creates missing parent folders and is idempotent if they already exist (like -p).',
    },
    lessonSlug: 'aib-100-linux-files-terminal',
    keywords: ['mkdir', 'mkdir -p', 'new-item', 'directory', 'folder', 'مجلد'],
  },
  {
    id: 'cmd-touch',
    category: 'files',
    concept: { ar: 'إنشاء ملف جديد فارغ', en: 'Create a new empty file' },
    linux: 'touch services/agent-worker/README.md',
    windowsPowerShell: 'New-Item services\\agent-worker\\README.md',
    windowsNote: {
      ar: 'لا يوجد أمر touch افتراضياً في PowerShell؛ نستخدم New-Item أو ni لإنشاء الملفات.',
      en: 'touch does not exist by default in PowerShell; use New-Item (or ni) instead.',
    },
    lessonSlug: 'aib-100-linux-files-terminal',
    keywords: ['touch', 'new-item', 'ni', 'create file', 'إنشاء ملف'],
  },
  {
    id: 'cmd-cat',
    category: 'files',
    concept: { ar: 'قراءة محتوى ملف نصي', en: 'Read text file contents' },
    linux: 'cat .env.example',
    windowsPowerShell: 'Get-Content .env.example',
    windowsNote: {
      ar: 'يعمل cat كـ alias لـ Get-Content في PowerShell؛ وللكتابة بترميز UTF-8 نظيف نستخدم Set-Content.',
      en: 'cat is an alias for Get-Content in PowerShell; use Set-Content for clean UTF-8 file writes.',
    },
    lessonSlug: 'aib-100-files-env-secrets',
    keywords: ['cat', 'get-content', 'gc', 'type', 'set-content', 'قراءة ملف'],
  },
  {
    id: 'cmd-export',
    category: 'env',
    concept: { ar: 'ضبط متغير بيئة داخل الجلسة الحالية', en: 'Set an environment variable for the current session' },
    linux: 'export MODEL_PORT=8080',
    windowsPowerShell: '$env:MODEL_PORT = "8080"',
    windowsNote: {
      ar: 'في PowerShell لا يوجد export؛ نضبط المتغير عبر نطاق $env: ونقرأه بـ Write-Output $env:MODEL_PORT.',
      en: 'PowerShell uses the $env: provider instead of export, and prints via Write-Output $env:MODEL_PORT.',
    },
    lessonSlug: 'aib-100-files-env-secrets',
    keywords: ['export', '$env:', 'env', 'environment', 'variable', 'متغير بيئة'],
  },
  {
    id: 'cmd-env-list',
    category: 'env',
    concept: { ar: 'عرض جميع متغيرات البيئة النشطة', en: 'List all active environment variables' },
    linux: 'env',
    windowsPowerShell: 'Get-ChildItem Env:',
    windowsNote: {
      ar: 'في PowerShell تُعامل متغيرات البيئة كمحرك أقراص افتراضي Env: يمكن استعراضه بـ Get-ChildItem Env:.',
      en: 'PowerShell exposes environment variables as the Env: drive, inspectable with Get-ChildItem Env:.',
    },
    lessonSlug: 'aib-100-files-env-secrets',
    keywords: ['env', 'get-childitem env:', 'environment', 'متغيرات'],
  },
  {
    id: 'cmd-chmod-600',
    category: 'permissions',
    concept: { ar: 'تقييد صلاحية ملف الأسرار .env للمالك فقط', en: 'Restrict .env secret permissions to current owner only' },
    linux: 'chmod 600 .env',
    windowsPowerShell: 'icacls .env /inheritance:r /grant:r "$($env:USERNAME):(R,W)"',
    windowsNote: {
      ar: 'يعتمد Windows على قوائم التحكم بالوصول (NTFS ACLs) عبر icacls بدلاً من بتّات rwx الرقمية في Linux.',
      en: 'Windows uses NTFS Access Control Lists via icacls instead of POSIX numeric mode bits.',
    },
    lessonSlug: 'aib-100-permissions-pipes-logs',
    keywords: ['chmod', '600', 'icacls', 'acl', 'permissions', 'صلاحيات', 'أذونات'],
  },
  {
    id: 'cmd-chmod-exec',
    category: 'permissions',
    concept: { ar: 'السماح بتشغيل سكربت المشروع', en: 'Allow executing local startup scripts' },
    linux: 'chmod +x scripts/start.sh',
    windowsPowerShell: 'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
    windowsNote: {
      ar: 'على Windows تُحكم سكربتات .ps1 بسياسة ExecutionPolicy للمستخدم الحالي، بينما داخل Docker/WSL2 تبقى chmod +x إلزامية.',
      en: 'On Windows, .ps1 scripts are governed by ExecutionPolicy; inside WSL2/Docker Linux containers chmod +x still applies.',
    },
    lessonSlug: 'aib-100-permissions-pipes-logs',
    keywords: ['chmod +x', 'executionpolicy', 'set-executionpolicy', 'script', 'سكربت'],
  },
  {
    id: 'cmd-grep',
    category: 'logs',
    concept: { ar: 'تصفية أسطر الأخطاء في السجلات عبر الأنبوب', en: 'Filter ERROR lines in logs via pipeline' },
    linux: 'cat logs/api.log | grep ERROR',
    windowsPowerShell: 'Get-Content logs\\api.log | Select-String "ERROR"',
    windowsNote: {
      ar: 'يمرر PowerShell كائنات مهيكلة عبر | وليس نصاً خاماً فقط؛ Select-String (أو sls) هو المكافئ الدقيق لـ grep.',
      en: 'PowerShell pipes structured objects rather than raw text; Select-String (alias sls) is the native grep equivalent.',
    },
    lessonSlug: 'aib-100-permissions-pipes-logs',
    keywords: ['grep', 'select-string', 'sls', 'pipe', 'filter', 'logs', 'سجلات'],
  },
  {
    id: 'cmd-tail',
    category: 'logs',
    concept: { ar: 'قراءة آخر N سطر من ملف السجل', en: 'Read the last N lines of a log file' },
    linux: 'tail -n 20 logs/api.log',
    windowsPowerShell: 'Get-Content logs\\api.log -Tail 20',
    windowsNote: {
      ar: 'يدعم Get-Content المعامل -Tail لقراءة النهاية و -Wait للمتابعة الحية (مكافئ tail -f).',
      en: 'Get-Content supports -Tail for trailing lines and -Wait for live streaming (equivalent to tail -f).',
    },
    lessonSlug: 'aib-100-permissions-pipes-logs',
    keywords: ['tail', 'get-content -tail', 'logs', 'آخر أسطر'],
  },
  {
    id: 'cmd-venv',
    category: 'python',
    concept: { ar: 'إنشاء وتفعيل بيئة Python الافتراضية', en: 'Create and activate a Python virtual environment' },
    linux: 'python3 -m venv .venv && source .venv/bin/activate',
    windowsPowerShell: 'py -m venv .venv; .\\.venv\\Scripts\\Activate.ps1',
    windowsNote: {
      ar: 'على Windows يوضع المفسّر داخل .venv\\Scripts\\ وليس .venv/bin/، ويفضّل استخدام uv sync لتوحيد التجربة بين النظامين.',
      en: 'On Windows, executables live in .venv\\Scripts\\ instead of .venv/bin/; using uv unifies both platforms cleanly.',
    },
    lessonSlug: 'aib-100-python-toolchains',
    keywords: ['venv', 'activate', 'python', 'py', 'uv', 'بيئة افتراضية'],
  },
  {
    id: 'cmd-uv-install',
    category: 'python',
    concept: { ar: 'تثبيت أداة uv الحديثة لإدارة حزم Python', en: 'Install Astral uv for deterministic Python projects' },
    linux: 'curl -LsSf https://astral.sh/uv/install.sh | sh',
    windowsPowerShell: 'powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"',
    windowsNote: {
      ar: 'بعد تثبيت uv تصبح أوامر uv init و uv add و uv sync و uv run متطابقة تماماً بين Windows و Linux.',
      en: 'Once uv is installed, uv init / uv add / uv sync / uv run are identical across Windows and Linux.',
    },
    lessonSlug: 'aib-100-python-toolchains',
    keywords: ['uv', 'pip', 'install', 'pyproject', 'تثبيت'],
  },
  {
    id: 'cmd-ps',
    category: 'infra',
    concept: { ar: 'فحص العمليات النشطة والمنافذ', en: 'Inspect running processes and local ports' },
    linux: 'ps aux  |  ss -tulpn',
    windowsPowerShell: 'Get-Process  |  Get-NetTCPConnection -LocalPort 8000',
    windowsNote: {
      ar: 'في PowerShell نستخدم Get-Process (أو ps) لفحص العمليات، و Get-NetTCPConnection لاكتشاف تعارض المنافذ على 8000.',
      en: 'In PowerShell, use Get-Process for active processes and Get-NetTCPConnection to diagnose port 8000 conflicts.',
    },
    lessonSlug: 'aib-100-local-ai-stack-debug',
    keywords: ['ps', 'get-process', 'ss', 'port', 'netstat', 'عمليات', 'منافذ'],
  },
  {
    id: 'cmd-wsl-docker',
    category: 'infra',
    concept: { ar: 'تشغيل حاويات Docker ومكدس AI على الإنتاج', en: 'Run Docker containers and local AI stack' },
    linux: 'docker compose up -d && docker ps',
    windowsPowerShell: 'wsl --install -d Ubuntu  # Docker Desktop uses WSL2 backend',
    windowsNote: {
      ar: 'يعمل Docker Desktop على Windows فوق محرك WSL2 (نواة Linux حقيقية داخل Windows)؛ تظل أوامر docker نفسها متطابقة في PowerShell و Bash.',
      en: 'Docker Desktop on Windows runs containers on the WSL2 Linux kernel; docker CLI commands themselves are identical.',
    },
    lessonSlug: 'aib-100-local-ai-stack-debug',
    keywords: ['docker', 'wsl', 'wsl2', 'ollama', 'container', 'حاويات'],
  },
];

export function searchCommandPairs(query: string): CommandPair[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...COMMAND_TRANSLATION_PAIRS];
  return COMMAND_TRANSLATION_PAIRS.filter(
    (pair) =>
      pair.linux.toLowerCase().includes(q) ||
      pair.windowsPowerShell.toLowerCase().includes(q) ||
      pair.concept.ar.toLowerCase().includes(q) ||
      pair.concept.en.toLowerCase().includes(q) ||
      pair.keywords.some((k) => k.toLowerCase().includes(q))
  );
}

export function getCommandPairsForLesson(lessonSlug: string): CommandPair[] {
  const matched = COMMAND_TRANSLATION_PAIRS.filter((p) => p.lessonSlug === lessonSlug);
  return matched.length > 0 ? matched : COMMAND_TRANSLATION_PAIRS.slice(0, 6);
}

/**
 * Pedagogical cross-OS guidance when a learner enters a Linux command in PowerShell mode
 * or a PowerShell cmdlet in Linux Bash mode.
 */
export function getCrossOsCommandHint(rawCommand: string, shellMode: ShellMode): string | null {
  const firstToken = rawCommand.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  if (!firstToken) return null;

  if (shellMode === 'powershell') {
    const linuxToPs: Record<string, string> = {
      export: 'Tip (Windows PowerShell): Use $env:KEY = "VALUE" instead of Linux `export KEY=VALUE`.',
      chmod: 'Tip (Windows PowerShell): Use `icacls .env /inheritance:r /grant:r "$($env:USERNAME):(R,W)"` for secrets or `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` for scripts.',
      grep: 'Tip (Windows PowerShell): Use `Select-String "ERROR"` (alias `sls`) instead of Linux `grep`.',
      touch: 'Tip (Windows PowerShell): Use `New-Item <path>` instead of Linux `touch`.',
      tail: 'Tip (Windows PowerShell): Use `Get-Content <file> -Tail 3` instead of Linux `tail -n 3`.',
      head: 'Tip (Windows PowerShell): Use `Get-Content <file> -Head 5` instead of Linux `head -n 5`.',
      wc: 'Tip (Windows PowerShell): Pipe into `Measure-Object -Line` instead of Linux `wc -l`.',
      env: 'Tip (Windows PowerShell): Use `Get-ChildItem Env:` to list all environment variables.',
    };
    return linuxToPs[firstToken] ?? null;
  }

  const psToLinux: Record<string, string> = {
    'get-location': 'Tip (Linux Bash): Use `pwd` instead of PowerShell `Get-Location`.',
    'get-childitem': 'Tip (Linux Bash): Use `ls -la` (or `env` for Env:) instead of PowerShell `Get-ChildItem`.',
    'set-location': 'Tip (Linux Bash): Use `cd <dir>` instead of PowerShell `Set-Location`.',
    'new-item': 'Tip (Linux Bash): Use `mkdir -p <dir>` or `touch <file>` instead of PowerShell `New-Item`.',
    'get-content': 'Tip (Linux Bash): Use `cat <file>` (or `tail -n N <file>`) instead of PowerShell `Get-Content`.',
    'select-string': 'Tip (Linux Bash): Use `grep <pattern>` instead of PowerShell `Select-String`.',
    icacls: 'Tip (Linux Bash): Use `chmod 600 .env` instead of Windows `icacls`.',
    'get-process': 'Tip (Linux Bash): Use `ps` instead of PowerShell `Get-Process`.',
    'set-executionpolicy': 'Tip (Linux Bash): Use `chmod +x scripts/start.sh` to make shell scripts executable.',
  };
  if (firstToken.startsWith('$env:')) {
    return 'Tip (Linux Bash): Use `export KEY=VALUE` instead of PowerShell `$env:KEY = "VALUE"`.';
  }
  return psToLinux[firstToken] ?? null;
}
