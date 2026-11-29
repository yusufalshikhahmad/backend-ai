import { LocalizedText, ShellMode } from '../types/academy';
import {
  createInitialEnv,
  createInitialFs,
  executeTerminalCommand,
  getNode,
  VNode,
} from './terminalFs';

export interface IncidentFsState {
  fs: VNode;
  cwd: string;
  env: Record<string, string>;
  history: string[];
}

export interface IncidentArtifactFile {
  path: string;
  windowsPath: string;
  label: LocalizedText;
  content: string;
}

export interface IncidentHypothesis {
  id: string;
  label: LocalizedText;
  isCorrect: boolean;
  feedback: LocalizedText;
}

export interface IncidentScenario {
  id: string;
  courseCode: string;
  timestampLabel: string;
  title: LocalizedText;
  alertBanner: LocalizedText;
  brief: LocalizedText;
  files: IncidentArtifactFile[];
  hypotheses: IncidentHypothesis[];
  initialCwd: string;
  initialEnv: Record<string, string>;
  allowedCommands: string[];
  windowsAllowedCommands: string[];
  quickCommandsLinux: string[];
  quickCommandsWindows: string[];
  fixChecklist: {
    ar: string[];
    en: string[];
  };
  evaluateFix: (state: IncidentFsState) => { fixed: boolean; checks: Array<{ label: LocalizedText; passed: boolean }> };
}

export const RAG_API_503_INCIDENT: IncidentScenario = {
  id: 'inc-aib100-rag-503',
  courseCode: 'AIB-100',
  timestampLabel: '02:14 UTC',
  title: {
    ar: 'عطل إنتاج حي: خدمة RAG API تُرجع 503 Service Unavailable',
    en: 'Production Incident: RAG API Returning 503 Service Unavailable',
  },
  alertBanner: {
    ar: 'تنبيه P1 · 02:14 فجراً — ارتفعت أخطاء POST /ask إلى 100% (HTTP 503) بعد آخر نشر',
    en: 'P1 Alert · 02:14 UTC — POST /ask returning 100% HTTP 503 immediately after deployment',
  },
  brief: {
    ar: 'أنت مهندس المناوبة (On-Call). افحص السجلات وملف .env، حدّد السبب الجذري بدقة، ثم طبّق الإصلاح الآمن عبر الطرفية (دون كشف أي أسرار) واكتب ملخص ما بعد الحادث (Postmortem).',
    en: 'You are on-call. Inspect the logs and .env config, identify the exact root cause, apply the safe terminal fix (without leaking secrets), and record a concise postmortem.',
  },
  files: [
    {
      path: 'logs/api.log',
      windowsPath: 'logs\\api.log',
      label: { ar: 'سجل الخدمة (logs/api.log)', en: 'Service Logs (logs/api.log)' },
      content: [
        '2026-11-29T02:13:52Z INFO  uvicorn: Started server process [412]',
        '2026-11-29T02:13:55Z WARN  config: .env file mode is 0644 (world-readable warning)',
        '2026-11-29T02:14:01Z ERROR rag_gateway: Missing required env var OLLAMA_BASE_URL (defaulting to empty)',
        '2026-11-29T02:14:02Z ERROR rag_gateway: POST /ask -> 503 Service Unavailable (upstream URL empty)',
        '2026-11-29T02:14:09Z ERROR rag_gateway: POST /ask -> 503 Service Unavailable (upstream URL empty)',
      ].join('\n'),
    },
    {
      path: '.env',
      windowsPath: '.env',
      label: { ar: 'ملف البيئة (.env)', en: 'Environment Config (.env)' },
      content: [
        'APP_ENV=production',
        'VECTOR_DB_URL=postgresql://rag:secret@localhost:5432/ragdb',
        '# OLLAMA_BASE_URL missing after deploy!',
      ].join('\n'),
    },
    {
      path: 'docker-compose.yml',
      windowsPath: 'docker-compose.yml',
      label: { ar: 'ملف docker-compose.yml', en: 'docker-compose.yml' },
      content: [
        'services:',
        '  ollama:',
        '    image: ollama/ollama:latest',
        '    ports: ["11434:11434"]',
        '  pgvector:',
        '    image: pgvector/pgvector:pg16',
        '    ports: ["5432:5432"]',
      ].join('\n'),
    },
  ],
  hypotheses: [
    {
      id: 'pgvector-down',
      label: {
        ar: 'قاعدة البيانات pgvector متوقفة على المنفذ 5432',
        en: 'pgvector database is down on port 5432',
      },
      isCorrect: false,
      feedback: {
        ar: 'راجع logs/api.log بدقة: لا يوجد خطأ psycopg أو port 5432؛ الخطأ يشير لمتغير بيئة مفقود لـ Ollama.',
        en: 'Re-read logs/api.log carefully: there is no psycopg/5432 error; the log reports a missing Ollama URL variable.',
      },
    },
    {
      id: 'missing-ollama-url-and-perms',
      label: {
        ar: 'متغير OLLAMA_BASE_URL مفقود من .env (مما يسبب 503) مع صلاحيات .env مفتوحة (644)',
        en: 'OLLAMA_BASE_URL is missing from .env (causing 503) and .env permissions are overly open (644)',
      },
      isCorrect: true,
      feedback: {
        ar: 'تشخيص دقيق! السجلات تؤكد فقدان OLLAMA_BASE_URL كسبب مباشر لـ 503، بالإضافة لتحذير أمني بأن .env قابل للقراءة للجميع.',
        en: 'Spot-on root cause! The logs confirm missing OLLAMA_BASE_URL triggered the 503, alongside an open .env permission warning.',
      },
    },
    {
      id: 'gpu-oom',
      label: {
        ar: 'نفاد ذاكرة البطاقة الرسومية (CUDA Out of Memory)',
        en: 'GPU memory exhausted (CUDA Out of Memory)',
      },
      isCorrect: false,
      feedback: {
        ar: 'لا يوجد أي أثر لـ CUDA OOM في السجل — الطلب فشل قبل الوصول للنموذج بسبب رابط upstream فارغ.',
        en: 'There is no CUDA OOM trace in the logs — requests failed before reaching inference because the upstream URL was empty.',
      },
    },
  ],
  initialCwd: '/home/engineer/ai-backend',
  initialEnv: {
    APP_ENV: 'production',
    USER: 'engineer',
    HOME: '/home/engineer',
  },
  allowedCommands: ['ls', 'cat', 'grep', 'echo', 'export', 'chmod', 'pwd', 'help', 'clear'],
  windowsAllowedCommands: [
    'Get-ChildItem',
    'Get-Content',
    'Select-String',
    'Add-Content',
    'icacls',
    '$env:',
    'Get-Location',
    'help',
    'Clear-Host',
  ],
  quickCommandsLinux: [
    'grep ERROR logs/api.log',
    'echo "OLLAMA_BASE_URL=http://localhost:11434" >> .env',
    'chmod 600 .env',
  ],
  quickCommandsWindows: [
    'Select-String ERROR logs\\api.log',
    'Add-Content .env "OLLAMA_BASE_URL=http://localhost:11434"',
    'icacls .env /inheritance:r',
  ],
  fixChecklist: {
    ar: [
      'أضف OLLAMA_BASE_URL=http://localhost:11434 إلى ملف .env (دون مسح باقي الإعدادات)',
      'قفل صلاحيات .env إلى المالك فقط (chmod 600 .env أو icacls .env /inheritance:r)',
      'اختر السبب الجذري الصحيح واكتب ملخص Postmortem من جملتين على الأقل',
    ],
    en: [
      'Append OLLAMA_BASE_URL=http://localhost:11434 to .env (preserving existing keys)',
      'Lock down .env permissions to owner-only (chmod 600 .env or icacls .env /inheritance:r)',
      'Select the verified root cause and write a concise Postmortem summary',
    ],
  },
  evaluateFix: (state) => {
    const envNode = getNode(state.fs, '/home/engineer/ai-backend/.env');
    const envContent = envNode && envNode.type === 'file' ? envNode.content : '';
    const hasOllamaUrl =
      envContent.includes('OLLAMA_BASE_URL=http://localhost:11434') &&
      envContent.includes('VECTOR_DB_URL=');
    const permsLocked = envNode?.type === 'file' && envNode.mode === '600';
    const inspectedLogs = state.history.some(
      (cmd: string) =>
        cmd.toLowerCase().includes('api.log') &&
        (cmd.toLowerCase().includes('grep') ||
          cmd.toLowerCase().includes('cat') ||
          cmd.toLowerCase().includes('select-string') ||
          cmd.toLowerCase().includes('get-content'))
    );

    const checks = [
      {
        label: { ar: 'فحص سجل العطل logs/api.log عبر الطرفية', en: 'Inspect logs/api.log via terminal' },
        passed: inspectedLogs,
      },
      {
        label: { ar: 'استعادة OLLAMA_BASE_URL داخل .env دون مسح VECTOR_DB_URL', en: 'Restore OLLAMA_BASE_URL in .env while preserving VECTOR_DB_URL' },
        passed: hasOllamaUrl,
      },
      {
        label: { ar: 'تأمين صلاحيات .env (600 / owner-only ACL)', en: 'Harden .env permissions (600 / owner-only ACL)' },
        passed: permsLocked,
      },
    ];

    return {
      fixed: hasOllamaUrl && permsLocked,
      checks,
    };
  },
};

export function createIncidentFs(scenario: IncidentScenario = RAG_API_503_INCIDENT): IncidentFsState {
  const fs = createInitialFs(
    scenario.files.map((f) => ({
      path: `${scenario.initialCwd}/${f.path}`,
      content: f.content,
      mode: '644',
    }))
  );
  return {
    fs,
    cwd: scenario.initialCwd,
    env: createInitialEnv(scenario.initialEnv),
    history: [],
  };
}

export function readIncidentFile(
  state: IncidentFsState,
  relPath: string,
  scenario: IncidentScenario = RAG_API_503_INCIDENT
): { content: string; mode: string } {
  const node = getNode(state.fs, `${scenario.initialCwd}/${relPath}`);
  if (node && node.type === 'file') {
    return { content: node.content, mode: node.mode ?? '644' };
  }
  return { content: '', mode: '644' };
}

export function runIncidentCommand(
  state: IncidentFsState,
  rawCmd: string,
  shellMode: ShellMode
): { nextState: IncidentFsState; output: string; isError: boolean; clearScreen?: boolean } {
  const res = executeTerminalCommand(state.fs, state.cwd, rawCmd, state.env, shellMode);
  const nextState: IncidentFsState = {
    fs: res.nextFs,
    cwd: res.nextCwd,
    env: res.nextEnv,
    history: rawCmd.trim() ? [...state.history, rawCmd.trim()] : state.history,
  };
  return {
    nextState,
    output: res.output,
    isError: res.isError,
    clearScreen: res.clearScreen,
  };
}

export function validatePostmortemText(text: string): { valid: boolean; reason?: LocalizedText } {
  const trimmed = text.trim();
  if (trimmed.length < 24) {
    return {
      valid: false,
      reason: {
        ar: 'اكتب ملخص ما بعد الحادث بوضوح (24 حرفاً على الأقل يوضح السبب والإصلاح والوقاية).',
        en: 'Write a clear postmortem summary (at least 24 characters covering cause, fix, and prevention).',
      },
    };
  }
  return { valid: true };
}
