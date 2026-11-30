import type { Language, LocalizedText, OsTrack, WindowsShellPreference } from '../../types/academy';

export type ProviderFamily =
  | 'gemini'
  | 'openai_compatible'
  | 'local_openai'
  | 'anthropic'
  | 'custom_openai';

export type AssistantMode =
  | 'explain_concept'
  | 'socratic_hint'
  | 'debug_error'
  | 'translate_os'
  | 'review_code'
  | 'quiz_me'
  | 'project_coach'
  | 'general_engineering';

export type ProviderErrorCode =
  | 'MISSING_KEY'
  | 'INVALID_KEY'
  | 'RATE_LIMITED'
  | 'QUOTA_EXCEEDED'
  | 'MODEL_NOT_FOUND'
  | 'CORS_BLOCKED'
  | 'NETWORK_ERROR'
  | 'INVALID_BASE_URL'
  | 'ANTHROPIC_OPT_IN_REQUIRED'
  | 'ABORTED'
  | 'PROVIDER_ERROR';

export interface ProviderProfile {
  id: string;
  family: ProviderFamily;
  presetId: string;
  label: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
  supportsStreaming: boolean;
  corsCompatibility: 'native_browser' | 'local_cors_config' | 'restricted_browser';
  anthropicBrowserOptIn?: boolean;
}

export interface ProviderPreset {
  presetId: string;
  family: ProviderFamily;
  label: string;
  description: LocalizedText;
  defaultBaseUrl: string;
  defaultModel: string;
  suggestedModels: string[];
  requiresKey: boolean;
  corsCompatibility: ProviderProfile['corsCompatibility'];
  keyPlaceholder: string;
  docsUrl: string;
}

export interface ChatCitation {
  citationId: string;
  title: LocalizedText;
  route: string;
  courseCode?: string;
  sourceType: 'lesson_block' | 'command_pair' | 'project' | 'course';
}

export interface ChatMessage {
  id: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: number;
  mode?: AssistantMode;
  providerLabel?: string;
  model?: string;
  errorCode?: ProviderErrorCode;
  citations?: ChatCitation[];
  groundingStatus?: 'curriculum_grounded' | 'general_knowledge';
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  mode: AssistantMode;
  contextLabel?: string;
  messages: ChatMessage[];
}

export interface AssistantPageContext {
  route: string;
  courseCode?: string;
  lessonSlug?: string;
  lessonTitle?: LocalizedText;
  labSlug?: string;
  projectSlug?: string;
  osTrack: OsTrack;
  windowsMode: WindowsShellPreference;
  lang: Language;
  spoilerLockActive?: boolean;
}

export interface ChatRequestOptions {
  profile: ProviderProfile;
  apiKey?: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export interface ChatStreamChunk {
  delta: string;
  done?: boolean;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
}

export interface ConnectionTestResult {
  ok: boolean;
  latencyMs: number;
  resolvedModel?: string;
  errorCode?: ProviderErrorCode;
  userMessage: LocalizedText;
}

export interface ChatProviderAdapter {
  readonly family: ProviderFamily;
  testConnection(
    profile: ProviderProfile,
    apiKey?: string,
    signal?: AbortSignal
  ): Promise<ConnectionTestResult>;
  sendMessage(
    options: ChatRequestOptions,
    onChunk: (chunk: ChatStreamChunk) => void
  ): Promise<{ fullText: string; usage?: ChatStreamChunk['usage'] }>;
}

export interface AssistantModeMeta {
  id: AssistantMode;
  label: LocalizedText;
  description: LocalizedText;
  starterPrompt: LocalizedText;
}

export const ASSISTANT_MODES: readonly AssistantModeMeta[] = [
  {
    id: 'explain_concept',
    label: { ar: 'اشرح المفهوم', en: 'Explain Concept' },
    description: {
      ar: 'شرح هندسي دقيق مبني على التشبيه والتطبيق العملي حسب نظام تشغيلك.',
      en: 'Clear engineering explanation grounded in intuition and your active OS.',
    },
    starterPrompt: {
      ar: 'اشرح لي لماذا نفصل بين .env و .env.example وكيف نؤمّن الصلاحيات في بيئة عملي الحالية.',
      en: 'Explain why we separate .env from .env.example and how to harden permissions on my active OS.',
    },
  },
  {
    id: 'socratic_hint',
    label: { ar: 'تلميح سقراطي', en: 'Socratic Hint' },
    description: {
      ar: 'يقودك للخطوة التالية بسؤال توجيهي دون حرق الحل النهائي.',
      en: 'Guides you to the next step with a question without spoiling the final answer.',
    },
    starterPrompt: {
      ar: 'أعطني تلميحاً سقراطياً دون كشف الحل لكيفية تشخيص خطأ 503 في خدمة FastAPI + RAG.',
      en: 'Give me a Socratic hint (no full solution) on diagnosing a 503 outage in a FastAPI + RAG service.',
    },
  },
  {
    id: 'debug_error',
    label: { ar: 'شخّص خطئي', en: 'Debug Error' },
    description: {
      ar: 'تحليل سجل الأخطاء (Traceback / Terminal) واقتراح خطوات تحقق محددة.',
      en: 'Analyze tracebacks or shell errors and propose concrete verification steps.',
    },
    starterPrompt: {
      ar: 'لدي خطأ ZeroDivisionError عند حساب Cosine Similarity لمتجه صفري؛ ما السبب الجذري وكيف أختبر الإصلاح؟',
      en: 'I hit a ZeroDivisionError computing cosine similarity on a zero vector; what is the root cause and clean test?',
    },
  },
  {
    id: 'translate_os',
    label: { ar: 'ترجمة Linux ↔ Windows', en: 'Linux ↔ Windows' },
    description: {
      ar: 'مقارنة أوامر Bash و PowerShell 7 مع توضيح متى ننتقل إلى WSL2.',
      en: 'Compare Bash and PowerShell 7 commands and clarify when WSL2 is required.',
    },
    starterPrompt: {
      ar: 'قارن بين chmod 600 .env في Linux ومقابله في Windows PowerShell 7 ومتى أحتاج WSL2.',
      en: 'Compare chmod 600 .env on Linux with Windows PowerShell 7 and explain when to use WSL2.',
    },
  },
  {
    id: 'review_code',
    label: { ar: 'راجع كودي', en: 'Review Code' },
    description: {
      ar: 'مراجعة هندسية لأنواع البيانات، معالجة الأخطاء، الأداء والأمان.',
      en: 'Engineering review for types, error handling, async safety, and security.',
    },
    starterPrompt: {
      ar: 'راجع دالة Python التالية من ناحية الأداء، أمان المسارات عبر الأنظمة، وحالات الحافة:',
      en: 'Review this Python function for edge cases, cross-OS path safety, and production reliability:',
    },
  },
  {
    id: 'quiz_me',
    label: { ar: 'اختبرني', en: 'Quiz Me' },
    description: {
      ar: 'سؤال تطبيقي واحد مع تشخيص للمفاهيم الخاطئة قبل إظهار التفسير.',
      en: 'One applied question at a time with misconception feedback.',
    },
    starterPrompt: {
      ar: 'اختبرني بسؤال تطبيقي واحد حول الفرق بين البحث المتجهي (Dense) والبحث الهجين (BM25 + RRF).',
      en: 'Quiz me with one applied question comparing dense vector search vs hybrid BM25 + RRF.',
    },
  },
  {
    id: 'project_coach',
    label: { ar: 'مدرب المشروع', en: 'Project Coach' },
    description: {
      ar: 'مراجعة معمارية المشروع ومعايير التسليم النظيف على GitHub.',
      en: 'Architecture guidance, milestone planning, and clean GitHub deliverables.',
    },
    starterPrompt: {
      ar: 'كيف أنظم هيكل مستودع مشروع AIB-100 ليجتاز فحص النظافة الهندسية وملفات الأسرار؟',
      en: 'How should I structure my AIB-100 repository to pass hygiene and secret-leak checks?',
    },
  },
  {
    id: 'general_engineering',
    label: { ar: 'سؤال هندسي عام', en: 'General Engineering' },
    description: {
      ar: 'أسئلة هندسة الذكاء الاصطناعي والأنظمة الخلفية خارج الدرس الحالي مع تمييز واضح للمصدر.',
      en: 'General AI/backend engineering questions with clear distinction from academy sources.',
    },
    starterPrompt: {
      ar: 'ما الفرق العملي بين vLLM PagedAttention و ONNX Runtime عند تقديم النماذج في الإنتاج؟',
      en: 'What is the practical difference between vLLM PagedAttention and ONNX Runtime in production serving?',
    },
  },
];

export const PROVIDER_PRESETS: readonly ProviderPreset[] = [
  {
    presetId: 'gemini',
    family: 'gemini',
    label: 'Google Gemini',
    description: {
      ar: 'اتصال مباشر من المتصفح بواجهة Gemini API باستخدام مفتاحك الشخصي (CORS مدعوم أصالةً).',
      en: 'Direct browser connection to Google Gemini API using your own key (native CORS).',
    },
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-4-hydrogen',
    suggestedModels: ['gemini-4-hydrogen', 'gemini-2.5-flash', 'gemini-4-neon', 'gemini-2.5-pro'],
    requiresKey: true,
    corsCompatibility: 'native_browser',
    keyPlaceholder: 'AIzaSy...',
    docsUrl: 'https://aistudio.google.com/apikey',
  },
  {
    presetId: 'openai',
    family: 'openai_compatible',
    label: 'OpenAI',
    description: {
      ar: 'اتصال مباشر بواجهة OpenAI Chat Completions عبر مفتاحك الشخصي.',
      en: 'Direct connection to OpenAI Chat Completions with your own API key.',
    },
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    suggestedModels: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o'],
    requiresKey: true,
    corsCompatibility: 'native_browser',
    keyPlaceholder: 'sk-...',
    docsUrl: 'https://platform.openai.com/api-keys',
  },
  {
    presetId: 'openrouter',
    family: 'openai_compatible',
    label: 'OpenRouter',
    description: {
      ar: 'بوابة OpenAI-compatible للوصول إلى عشرات النماذج بمفتاح واحد مع دعم CORS للمتصفح.',
      en: 'OpenAI-compatible gateway to many models with a single key and browser CORS support.',
    },
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openai/gpt-4o-mini',
    suggestedModels: [
      'openai/gpt-4o-mini',
      'anthropic/claude-3.5-haiku',
      'meta-llama/llama-3.3-70b-instruct',
    ],
    requiresKey: true,
    corsCompatibility: 'native_browser',
    keyPlaceholder: 'sk-or-v1-...',
    docsUrl: 'https://openrouter.ai/keys',
  },
  {
    presetId: 'groq',
    family: 'openai_compatible',
    label: 'Groq',
    description: {
      ar: 'استدلال فائق السرعة متوافق مع OpenAI لنماذج Llama و Qwen.',
      en: 'Low-latency OpenAI-compatible inference for Llama and Qwen models.',
    },
    defaultBaseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.3-70b-versatile',
    suggestedModels: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'],
    requiresKey: true,
    corsCompatibility: 'native_browser',
    keyPlaceholder: 'gsk_...',
    docsUrl: 'https://console.groq.com/keys',
  },
  {
    presetId: 'ollama_local',
    family: 'local_openai',
    label: 'Ollama (Local)',
    description: {
      ar: 'تشغيل نماذج محلية على جهازك مجاناً وبدون مفتاح (يتطلب السماح بـ OLLAMA_ORIGINS للاتصال من المتصفح).',
      en: 'Run local models on your machine with no API key (requires OLLAMA_ORIGINS for browser access).',
    },
    defaultBaseUrl: 'http://localhost:11434/v1',
    defaultModel: 'qwen2.5:7b',
    suggestedModels: ['qwen2.5:7b', 'llama3.1:8b', 'gemma3:4b', 'mistral:7b'],
    requiresKey: false,
    corsCompatibility: 'local_cors_config',
    keyPlaceholder: 'Optional local token',
    docsUrl: 'https://ollama.com/docs',
  },
  {
    presetId: 'lmstudio_local',
    family: 'local_openai',
    label: 'LM Studio / vLLM (Local)',
    description: {
      ar: 'خادم محلي متوافق مع OpenAI على المنفذ 1234 أو 8000 (فعّل CORS من إعدادات الخادم المحلي).',
      en: 'Local OpenAI-compatible server on port 1234 or 8000 (enable CORS in local server settings).',
    },
    defaultBaseUrl: 'http://localhost:1234/v1',
    defaultModel: 'local-model',
    suggestedModels: ['local-model', 'Qwen/Qwen2.5-7B-Instruct'],
    requiresKey: false,
    corsCompatibility: 'local_cors_config',
    keyPlaceholder: 'Optional local token',
    docsUrl: 'https://lmstudio.ai/docs',
  },
  {
    presetId: 'anthropic',
    family: 'anthropic',
    label: 'Anthropic Claude',
    description: {
      ar: 'اتصال مباشر من المتصفح يتطلب موافقة صريحة (بعض مفاتيح الشركات قد تقيّد CORS المباشر ولن نمرر مفتاحك عبر خادمنا أبداً).',
      en: 'Direct browser access requires explicit opt-in (some org keys restrict browser CORS; we never proxy keys through our server).',
    },
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-3-5-haiku-latest',
    suggestedModels: ['claude-3-5-haiku-latest', 'claude-3-7-sonnet-latest'],
    requiresKey: true,
    corsCompatibility: 'restricted_browser',
    keyPlaceholder: 'sk-ant-...',
    docsUrl: 'https://console.anthropic.com/settings/keys',
  },
  {
    presetId: 'custom_openai',
    family: 'custom_openai',
    label: 'Custom OpenAI-Compatible',
    description: {
      ar: 'أي نقطة نهاية HTTPS متوافقة مع OpenAI (أو localhost). مفتاحك ورسائلك تُرسل مباشرةً للخادم الذي تدخله.',
      en: 'Any HTTPS OpenAI-compatible endpoint (or localhost). Your key and prompts go directly to the host you specify.',
    },
    defaultBaseUrl: 'https://api.together.xyz/v1',
    defaultModel: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    suggestedModels: ['meta-llama/Llama-3.3-70B-Instruct-Turbo'],
    requiresKey: true,
    corsCompatibility: 'native_browser',
    keyPlaceholder: 'sk-...',
    docsUrl: 'https://platform.openai.com/docs/api-reference/chat',
  },
];
