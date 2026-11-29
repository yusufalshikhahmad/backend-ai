import { LocalizedText, OsTrack } from '../types/academy';

export interface DiagnosticQuestion {
  id: string;
  skillId: string;
  prompt: LocalizedText;
  windowsPrompt?: LocalizedText;
  options: LocalizedText[];
  windowsOptions?: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export const AIB100_DIAGNOSTIC_PASS_THRESHOLD = 5;

/**
 * 6 zero-hint applied engineering questions for testing out of AIB-100.
 * Passing >= 5/6 unlocks AIB-101 immediately with status Tested Out (practiced).
 */
export const AIB100_DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'diag-1-paths',
    skillId: 'os.filesystem_paths',
    prompt: {
      ar: 'أنت داخل /home/engineer/ai-backend/services/rag-api وتريد الوصول إلى configs/model.yaml في جذر المشروع دون الاعتماد على المجلد الحالي في Docker. ما المسار الأضمن؟',
      en: 'Inside /home/engineer/ai-backend/services/rag-api, what is the safest way to reference configs/model.yaml regardless of current working directory?',
    },
    windowsPrompt: {
      ar: 'أنت داخل C:\\Users\\engineer\\ai-backend\\services\\rag-api وتريد قراءة configs\\model.yaml بأمان في سكربت يعمل على Windows و Linux Docker. ما النهج الأضمن؟',
      en: 'Inside C:\\Users\\engineer\\ai-backend\\services\\rag-api, what is the safest way to locate configs\\model.yaml across Windows and Linux Docker?',
    },
    options: [
      { ar: 'استخدام مسار نسبي ثابت ../configs/model.yaml', en: 'Hardcode relative path ../configs/model.yaml' },
      { ar: 'بناء المسار من متغير جذر المشروع (APP_ROOT) أو مسار مطلق عبر pathlib', en: 'Resolve from an APP_ROOT anchor / absolute path via pathlib' },
      { ar: 'نسخ الملف داخل كل خدمة فرعية', en: 'Duplicate model.yaml inside every service folder' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'الاعتماد على مسار نسبي ينكسر فور تغيير Working Directory؛ تثبيت جذر المشروع عبر APP_ROOT أو pathlib يحمي الإنتاج.',
      en: 'Relative paths break when cwd changes; anchoring from APP_ROOT or pathlib keeps paths deterministic.',
    },
  },
  {
    id: 'diag-2-secrets',
    skillId: 'secrets.env_hygiene',
    prompt: {
      ar: 'ما المجموعة الصحيحة لحماية مفاتيح OpenAI/DB داخل مستودع Git لمشروع AI خلفي؟',
      en: 'Which combination properly protects OpenAI/DB secrets in an AI backend Git repository?',
    },
    options: [
      { ar: 'رفع .env إلى Git مع تشفير Base64 فقط', en: 'Commit .env to Git encoded in Base64' },
      { ar: 'إضافة .env إلى .gitignore، رفع .env.example بقيم وهمية، وقصر صلاحيات .env على المالك فقط', en: 'Add .env to .gitignore, commit .env.example placeholders, and restrict .env permissions to owner-only' },
      { ar: 'طباعة المفاتيح في logs/api.log للتحقق عند الإقلاع', en: 'Log keys to logs/api.log during startup verification' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'Base64 ليس تشفيراً، وتسجيل الأسرار في السجلات يسرّبها؛ المعيار هو .gitignore + .env.example + صلاحيات 600 / ACL.',
      en: 'Base64 is trivial to decode and logs leak secrets; standard hygiene is .gitignore + .env.example + owner-only permissions.',
    },
  },
  {
    id: 'diag-3-logs-pipes',
    skillId: 'permissions.pipes_logs',
    prompt: {
      ar: 'تحتاج عزل آخر سطور الخطأ ERROR من ملف logs/api.log وحساب عددها بسرعة في الطرفية. أي تركيبة تحقق ذلك؟',
      en: 'You need to filter ERROR lines from logs/api.log and count them quickly in the terminal. Which pipeline works?',
    },
    options: [
      { ar: 'grep ERROR logs/api.log | wc -l', en: 'grep ERROR logs/api.log | wc -l' },
      { ar: 'chmod +x logs/api.log && ls logs/api.log', en: 'chmod +x logs/api.log && ls logs/api.log' },
      { ar: 'mkdir logs/api.log | pwd', en: 'mkdir logs/api.log | pwd' },
    ],
    windowsOptions: [
      { ar: '(Select-String ERROR logs\\api.log | Measure-Object).Count', en: '(Select-String ERROR logs\\api.log | Measure-Object).Count' },
      { ar: 'icacls logs\\api.log && Get-Location', en: 'icacls logs\\api.log && Get-Location' },
      { ar: 'New-Item logs\\api.log | Get-Location', en: 'New-Item logs\\api.log | Get-Location' },
    ],
    correctIndex: 0,
    explanation: {
      ar: 'تمرير مخرجات grep/Select-String عبر الأنبوب إلى wc -l / Measure-Object يحسب الأخطاء فوراً دون تحميل ملف ضخم في المحرر.',
      en: 'Piping grep/Select-String into wc -l / Measure-Object counts error events instantly.',
    },
  },
  {
    id: 'diag-4-python-env',
    skillId: 'python.venv_uv',
    prompt: {
      ar: 'لماذا نستخدم ملف قفل (uv.lock) مع بيئة افتراضية معزولة بدل pip install العالمي على الجهاز؟',
      en: 'Why do we use a lockfile (uv.lock) + isolated venv instead of global pip install?',
    },
    options: [
      { ar: 'لأن Python لا يعمل إطلاقاً بدون uv', en: 'Because Python refuses to run without uv' },
      { ar: 'لضمان تطابق الإصدارات الفرعية (Transitive Dependencies) بين جهاز المطور وحاوية الإنتاج', en: 'To guarantee identical transitive dependency versions across developer machines and production containers' },
      { ar: 'لتعطيل فحص أنواع البيانات في FastAPI', en: 'To disable FastAPI type validation' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'ملف القفل يثبّت شجرة التبعيات كاملة ويمنع مشكلة "يعمل على جهازي ويتعطل في الإنتاج".',
      en: 'Lockfiles pin the full transitive dependency graph, preventing works-on-my-machine failures.',
    },
  },
  {
    id: 'diag-5-vram',
    skillId: 'gpu.cuda_vram',
    prompt: {
      ar: 'نموذج 70B بدقة FP16 يحتاج نحو 140GB للأوزان وحدها. ما الذي يحدث عند تحميله مباشرة على بطاقة RTX 4090 (24GB VRAM)؟',
      en: 'A 70B model in FP16 requires ~140 GB for weights alone. What happens if you load it directly on a single 24 GB RTX 4090?',
    },
    options: [
      { ar: 'يعمل بسرعة مضاعفة بفضل تفعيل CUDA', en: 'It runs 2x faster via CUDA acceleration' },
      { ar: 'يفشل فوراً بخطأ CUDA Out of Memory (OOM) ما لم يُكمَّم/يُوزَّع على عدة بطاقات', en: 'It fails immediately with CUDA Out of Memory (OOM) unless quantized/sharded across multiple GPUs' },
      { ar: 'يضغط PyTorch الأوزان تلقائياً إلى 4GB دون أي إعداد', en: 'PyTorch silently compresses weights to 4 GB with zero config' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'حجم الأوزان + KV-Cache يجب أن يسع ذاكرة VRAM المتاحة وإلا يقع خطأ CUDA OOM فوراً.',
      en: 'Model weights plus KV-Cache must fit inside available VRAM or CUDA immediately raises OOM.',
    },
  },
  {
    id: 'diag-6-docker-503',
    skillId: 'docker.infra_debug',
    prompt: {
      ar: 'أعدت إنشاء حاوية PostgreSQL (pgvector) باستخدام docker rm ثم docker run بدون Named Volume. ما مصير الفهارس المتجهية المخزنة؟',
      en: 'You removed and recreated a PostgreSQL (pgvector) container without a Named Volume. What happens to the stored vector index?',
    },
    options: [
      { ar: 'تُحفظ تلقائياً داخل صورة Docker الأساسية', en: 'It persists automatically inside the base Docker image' },
      { ar: 'تُفقد البيانات بالكامل لأن الطبقة القابلة للكتابة تزول مع حذف الحاوية', en: 'All data is permanently lost because the container writable layer is destroyed on removal' },
      { ar: 'تنتقل تلقائياً إلى Redis cache', en: 'It automatically migrates to Redis cache' },
    ],
    correctIndex: 1,
    explanation: {
      ar: 'حاويات Docker سريعة الزوال (Ephemeral)؛ قواعد البيانات تحتاج دائماً Named Volume أو Bind Mount لحفظ البيانات.',
      en: 'Docker containers are ephemeral; stateful databases always require a Named Volume or persistent storage.',
    },
  },
];

export function evaluateDiagnosticAnswers(
  selectedIndices: Record<string, number>,
  questions: DiagnosticQuestion[] = AIB100_DIAGNOSTIC_QUESTIONS
): {
  score: number;
  total: number;
  passed: boolean;
  weakSkillIds: string[];
  perQuestion: Array<{ id: string; correct: boolean; skillId: string }>;
} {
  let score = 0;
  const weakSkillIds: string[] = [];
  const perQuestion: Array<{ id: string; correct: boolean; skillId: string }> = [];

  for (const q of questions) {
    const chosen = selectedIndices[q.id];
    const correct = chosen === q.correctIndex;
    if (correct) {
      score += 1;
    } else {
      weakSkillIds.push(q.skillId);
    }
    perQuestion.push({ id: q.id, correct, skillId: q.skillId });
  }

  return {
    score,
    total: questions.length,
    passed: score >= AIB100_DIAGNOSTIC_PASS_THRESHOLD,
    weakSkillIds,
    perQuestion,
  };
}

export function getDiagnosticPrompt(q: DiagnosticQuestion, osTrack: OsTrack): LocalizedText {
  if (osTrack === 'windows' && q.windowsPrompt) return q.windowsPrompt;
  return q.prompt;
}

export function getDiagnosticOptions(q: DiagnosticQuestion, osTrack: OsTrack): LocalizedText[] {
  if (osTrack === 'windows' && q.windowsOptions) return q.windowsOptions;
  return q.options;
}
