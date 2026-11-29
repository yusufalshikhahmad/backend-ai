import { Lesson, QuizQuestion, ProjectBrief } from '../types/academy';
import { AIB100_QUESTIONS } from './aib100Questions';
import { AIB100_LESSONS } from './aib100Lessons';
import { hydrateProjectsWithOsVariants } from './aib100WindowsVariants';

export const QUIZ_QUESTIONS: Record<string, QuizQuestion> = {
  ...AIB100_QUESTIONS,
  'q-aib302-rag-grounding': {
    id: 'q-aib302-rag-grounding',
    lessonId: 'aib-302-rag-foundations',
    courseCode: 'AIB-302',
    qualityStatus: 'draft',
    type: 'short_answer',
    assessmentMode: 'self_rubric',
    difficulty: 'architectural',
    skillTags: ['rag-architecture', 'chunking', 'grounding'],
    sourceRef: 'AIB-302 • Module 1 (Draft)',
    references: [
      {
        title: { ar: 'توثيق pgvector للبحث المتجهي', en: 'pgvector Vector Similarity Search Docs' },
        url: 'https://github.com/pgvector/pgvector',
        publisher: 'pgvector',
      },
    ],
    prompt: {
      ar: 'لماذا نستخدم التقطيع المتداخل (Chunk Overlap) في أنظمة RAG بدلاً من تقطيع المستندات عند حد صارم بدون تداخل؟ اكتب إجابة مختصرة ثم قارنها بمعيار التقييم.',
      en: 'Why do RAG pipelines use Chunk Overlap instead of hard, non-overlapping splits? Write a short explanation and evaluate against the rubric.',
    },
    rubricChecklist: [
      { ar: 'ذكرت أن التقطيع الصارم قد يقطع جملة أو فكرة مترابطة في المنتصف.', en: 'Mentioned that hard boundaries can split a sentence or coherent concept in half.' },
      { ar: 'أوضحت أن التداخل يحفظ السياق عبر حدود المقاطع لتحسين دقة الاسترجاع.', en: 'Explained that overlap preserves context across boundaries to improve retrieval relevance.' },
      { ar: 'أشرت إلى الموازنة: زيادة التداخل ترفع حجم التخزين والتكلفة.', en: 'Noted the tradeoff: excessive overlap increases index size and token/storage cost.' },
    ],
    hints: [
      {
        ar: 'تخيّل سؤالاً يعتمد جوابه على نهاية الفقرة الأولى وبداية الفقرة الثانية.',
        en: 'Imagine a query whose answer spans the end of chunk 1 and the start of chunk 2.',
      },
      {
        ar: 'فكّر في أثر فقدان الجملة المقطوعة على جودة المتجهات (Embeddings).',
        en: 'Consider how split sentences degrade embedding semantic accuracy.',
      },
      {
        ar: 'اذكر الموازنة: التداخل يحسن السياق لكن زيادته المفرطة ترفع التخزين وتكلفة التوكنز.',
        en: 'Include the tradeoff: overlap preserves boundary context, while too much inflates storage and token budgets.',
      },
    ],
    explanation: {
      ar: 'التداخل (عادة 10%–20% من حجم المقطع) يمنع فقدان السياق عند حدود المقاطع، لكن المبالغة فيه تضاعف حجم المتجهات المخزنة وتكرر السياق داخل نافذة LLM.',
      en: 'Overlap (typically 10%–20% of chunk size) prevents boundary context loss, while excessive overlap bloats vector storage and duplicates prompt tokens.',
    },
    misconceptionNote: {
      ar: 'الظن بأن التداخل الأكبر أفضل دائماً غير صحيح؛ التكرار الزائد يستهلك نافذة السياق وقد يضعف تنوع النتائج المسترجعة (Top-K).',
      en: 'Assuming more overlap is always better is wrong; heavy duplication wastes context budget and reduces Top-K retrieval diversity.',
    },
  },
};

export const LESSONS: Record<string, Lesson> = {
  ...AIB100_LESSONS,
  'aib-302-rag-foundations': {
    schemaVersion: 2,
    id: 'aib-302-l1',
    slug: 'aib-302-rag-foundations',
    courseCode: 'AIB-302',
    courseSlug: 'llm-applications-rag',
    qualityStatus: 'draft',
    tier: 'core',
    environmentScope: 'simulated',
    title: {
      ar: 'معمارية RAG: التقطيع، الاسترجاع، والإسناد المرجعي',
      en: 'RAG Architecture: Chunking, Retrieval & Grounded Citations',
    },
    subtitle: {
      ar: 'كيف تربط النماذج اللغوية بوثائقك الخاصة وتقلل الهلوسة عبر الاسترجاع الدلالي واللفظي',
      en: 'Ground LLM responses in your private corpus and reduce hallucinations with measurable retrieval',
    },
    estimatedMinutes: 20,
    verifiedSource: false,
    sourceRef: {
      ar: 'AIB-302 — مسودة تصميمية (معاينة أولية قبيل مرحلة توسيع الفصل الثالث)',
      en: 'AIB-302 — Design draft preview',
    },
    references: [
      {
        title: { ar: 'توثيق pgvector الرسمي', en: 'pgvector Official Documentation' },
        url: 'https://github.com/pgvector/pgvector',
        publisher: 'pgvector',
      },
    ],
    nextLabSlug: 'rag-playground',
    blocks: [
      {
        id: 'r1-outcome',
        type: 'outcome',
        tier: 'core',
        title: { ar: 'مخرجات التعلم المستهدفة', en: 'Learning Outcomes' },
        items: [
          { ar: 'فهم المراحل الثلاث لخط أنابيب RAG: الفهرسة، الاسترجاع، والتوليد المسند.', en: 'Understand the 3 RAG stages: indexing, retrieval, and grounded generation.' },
          { ar: 'تقدير أثر حجم المقطع (Chunk Size) والتداخل (Overlap) على جودة الإجابة.', en: 'Evaluate how chunk size and overlap affect retrieval quality and token cost.' },
        ],
      },
      {
        id: 'r2-diagram',
        type: 'diagram',
        tier: 'core',
        diagramId: 'rag-flow',
        title: { ar: 'مخطط خط أنابيب RAG التوضيحي', en: 'Illustrative RAG Pipeline Diagram' },
        body: {
          ar: 'تتحول الوثائق إلى مقاطع ثم متجهات في الفهرس. عند سؤال المستخدم، نسترجع أعلى K مقاطع صلة ونمررها للنموذج مع إجباره على الإسناد.',
          en: 'Documents are chunked and indexed. On query, top-K relevant passages are retrieved and passed as grounded context with citations.',
        },
      },
      {
        id: 'r3-quiz',
        type: 'quiz',
        tier: 'core',
        title: { ar: 'نقطة التحقق (تقييم ذاتي بالمعيار)', en: 'Checkpoint (Rubric Self-Check)' },
        quizQuestionId: 'q-aib302-rag-grounding',
      },
    ],
  },
};

const RAW_PROJECTS: ProjectBrief[] = [
  {
    id: 'proj-aib100-env-audit',
    slug: 'linux-ai-service-scaffold',
    courseCode: 'AIB-100',
    qualityStatus: 'approved',
    title: {
      ar: 'مشروع AIB-100: تأسيس بيئة خدمة AI خلفية آمنة على Linux',
      en: 'AIB-100 Project: Production-Ready Linux AI Service Environment',
    },
    summary: {
      ar: 'تطبيق متكامل لبناء هيكل خدمة استدلال AI على Linux مع عزل .env، ضبط الصلاحيات، فحص السجلات، وتوثيق خطوات التشخيص والتشغيل.',
      en: 'End-to-end project to scaffold an AI inference service on Linux with .env secret hygiene, least-privilege permissions, log diagnostics, and a reproducible runbook.',
    },
    scenario: {
      ar: 'انضممت إلى فريق هندسة AI Backend لتجهيز خادم Linux جديد قبل نشر خدمة FastAPI للاستدلال. الخدمة الحالية تفشل عند الإقلاع بسبب فوضى المجلدات، غياب ملف .env المعزول، صلاحيات خاطئة، وعدم وجود دليل تشخيص واضح.',
      en: 'You joined an AI Backend team preparing a fresh Linux host for a FastAPI inference service. The current setup fails on boot due to unorganized directories, missing isolated .env config, wrong permissions, and no diagnostic runbook.',
    },
    expectedOutcome: {
      ar: 'بيئة مشروع منظّمة وقابلة للتكرار تحتوي بنية مجلدات واضحة، قالب .env.example موثق، صلاحيات آمنة (600 للأسرار و 755 للسكربتات)، وقدرة مثبتة على تشخيص أعطال السجل والعمليات.',
      en: 'A clean, reproducible project workspace featuring standardized folders, a documented .env.example template, least-privilege modes (600 secrets / 755 scripts), and verified log/process troubleshooting.',
    },
    verifiedSource: true,
    prerequisites: ['AIB-100'],
    references: [
      {
        title: { ar: 'Twelve-Factor App: Config', en: 'Twelve-Factor App: Config' },
        url: 'https://12factor.net/config',
        publisher: 'Twelve-Factor',
      },
      {
        title: { ar: 'دليل Astral uv للمشاريع', en: 'Astral uv Project Guide' },
        url: 'https://docs.astral.sh/uv/',
        publisher: 'Astral',
      },
    ],
    milestones: [
      {
        id: 'ms-1',
        title: { ar: '١. تصميم شجرة المجلدات القياسية (الدرس ١)', en: '1. Standard Directory Layout (Lesson 1)' },
        description: {
          ar: 'فصل الشيفرة (src/) عن الإعدادات (configs/) والخدمات (services/) والتحقق من المسارات المطلقة والنسبية.',
          en: 'Separate code (src/), configs (configs/), and services (services/), verifying paths cleanly.',
        },
        linkedLessonSlug: 'aib-100-linux-files-terminal',
        linkedExerciseIds: ['ex-aib100-nav-tree'],
        acceptanceCriteria: [
          { ar: 'إنشاء مجلد services/agent-worker وملف README.md دون وضع ملفات داخل مجلد خاطئ.', en: 'services/agent-worker/README.md created under the verified project root.' },
          { ar: 'تأكيد رؤية الملفات المخفية عبر ls -la قبل المتابعة.', en: 'Hidden dotfiles verified with ls -la.' },
        ],
        deliverables: [
          { ar: 'إتمام التمرين التفاعلي ١ (استكشاف البيئة وتجهيز خدمة Agent).', en: 'Pass interactive Lab Exercise 1 (Workspace Navigation & Scaffold).' },
          { ar: 'توثيق هيكل المجلدات القياسي في README.md الخاص بمشروعك.', en: 'Document the folder layout inside your project README.md.' },
        ],
      },
      {
        id: 'ms-2',
        title: { ar: '٢. عزل الإعدادات ومتغيرات البيئة (الدرس ٢)', en: '2. Environment Config & Secrets Hygiene (Lesson 2)' },
        description: {
          ar: 'تهيئة .env.example للمطورين مع استبعاد .env عبر .gitignore وضبط متغيرات التشغيل عبر export.',
          en: 'Provide .env.example for onboarding, exclude .env in .gitignore, and configure runtime variables via export.',
        },
        linkedLessonSlug: 'aib-100-files-env-secrets',
        linkedExerciseIds: ['ex-aib100-env-config'],
        acceptanceCriteria: [
          { ar: 'ملف .env.example يحتوي أسماء المتغيرات فقط بدون أي مفاتيح سرية حقيقية.', en: '.env.example defines keys only with zero real API secrets.' },
          { ar: 'ملف .gitignore يتضمن .env لمنع رفعه إلى Git.', en: '.gitignore explicitly ignores .env.' },
        ],
        deliverables: [
          { ar: 'إتمام التمرين التفاعلي ٢ (تهيئة .env وضبط MODEL_PORT=8080).', en: 'Pass interactive Lab Exercise 2 (.env & MODEL_PORT=8080).' },
          { ar: 'فحص تطابق .env.example و .gitignore قبل أي حفظ.', en: 'Verify .env.example and .gitignore alignment.' },
        ],
      },
      {
        id: 'ms-3',
        title: { ar: '٣. ضبط الأذونات وتصفية السجلات (الدرس ٣)', en: '3. Least-Privilege Permissions & Log Triage (Lesson 3)' },
        description: {
          ar: 'حماية ملف الأسرار بصلاحية 600، تفعيل تنفيذ سكربت التشغيل (+x)، واستخراج أخطاء السجل بالأنابيب.',
          en: 'Lock .env to mode 600, enable +x on startup scripts, and filter logs using pipes and grep.',
        },
        linkedLessonSlug: 'aib-100-permissions-pipes-logs',
        linkedExerciseIds: ['ex-aib100-logs-perms'],
        acceptanceCriteria: [
          { ar: 'صلاحية .env مضبوطة على 600 (-rw-------) وليس 777.', en: '.env permissions locked to 600 (-rw-------), never 777.' },
          { ar: 'استخدام grep عبر الأنابيب لعزل سطور ERROR من السجل.', en: 'Piped grep filters ERROR lines from logs/api.log.' },
        ],
        deliverables: [
          { ar: 'إتمام التمرين التفاعلي ٣ (إصلاح الصلاحيات وتصفية السجل).', en: 'Pass interactive Lab Exercise 3 (Permissions & Pipes).' },
          { ar: 'تأكيد صلاحية التنفيذ على scripts/start.sh.', en: 'Verify executable mode (755) on scripts/start.sh.' },
        ],
      },
      {
        id: 'ms-4',
        title: { ar: '٤. تشخيص فشل الإقلاع وتوثيق Runbook التشغيل (الدرس ٦)', en: '4. Startup Troubleshooting & Runbook Evidence (Lesson 6)' },
        description: {
          ar: 'فحص العمليات الجارية بـ ps، قراءة السجل، إصلاح عطل صلاحية 000 وغياب MODEL_API_KEY، وتوثيق دليل التشغيل.',
          en: 'Inspect processes with ps, trace logs, fix mode 000 + missing MODEL_API_KEY, and record your runbook.',
        },
        linkedLessonSlug: 'aib-100-local-ai-stack-debug',
        linkedExerciseIds: ['ex-aib100-debug-crash'],
        acceptanceCriteria: [
          { ar: 'اجتياز تحدي التشخيص المستقل ٤ بالكامل.', en: 'Complete Independent Troubleshooting Exercise 4.' },
          { ar: 'كتابة ملاحظة تأمل وتوثيق خطوات التحقق في ملف المشروع.', en: 'Log troubleshooting reflection and verification checklist.' },
        ],
        deliverables: [
          { ar: 'إتمام التمرين التفاعلي ٤ (تشخيص فشل خدمة FastAPI وإصلاحه).', en: 'Pass interactive Lab Exercise 4 (Broken Startup Troubleshooting).' },
          { ar: 'تعبئة رابط المستودع أو المستند وملاحظات التنفيذ وحفظ المسودة.', en: 'Provide artifact URL + engineering notes and save evidence.' },
        ],
      },
    ],
    rubric: [
      { ar: 'فصل الإعدادات والأسرار عن الشيفرة المصدرية بوضوح مع وجود .env في .gitignore.', en: 'Clear separation of code, configs, and gitignored secrets (.env).' },
      { ar: 'تسمية المجلدات باللغة الإنجليزية وبصيغة متسقة (kebab-case أو snake_case).', en: 'Consistent lowercase directory naming (kebab-case or snake_case).' },
      { ar: 'تطبيق مبدأ أقل صلاحية (600 للأسرار، 755 للسكربتات) دون استخدام chmod 777.', en: 'Least-privilege permissions (600 secrets, 755 scripts) with zero chmod 777.' },
      { ar: 'القدرة على تتبع الأعطال عبر الأدلة (pwd → ps → tail/grep → chmod/export).', en: 'Evidence-driven debugging workflow (pwd → ps → tail/grep → chmod/export).' },
    ],
    reflectionQuestions: [
      { ar: 'ما الذي يجعل خدمة تعمل على جهازك المحمول ثم تفشل فور نقلها إلى خادم Linux؟', en: 'What environmental differences break a service moving from laptop to Linux server?' },
      { ar: 'كيف تتأكد أنك لم ترفع أي مفتاح سري بالخطأ قبل دفع الكود إلى GitHub؟', en: 'How do you verify no secrets are staged before pushing to GitHub?' },
    ],
  },
  {
    id: 'proj-aib302-rag-eval',
    slug: 'grounded-rag-service',
    courseCode: 'AIB-302',
    qualityStatus: 'draft',
    title: {
      ar: 'خدمة RAG موثّقة المصادر مع تقييم الاسترجاع',
      en: 'Citation-Grounded RAG Service with Retrieval Eval',
    },
    summary: {
      ar: 'بناء واجهة FastAPI تجيب عن أسئلة الوثائق التقنية مع إرجاع أرقام المقاطع المصدرية وقياس دقة الاسترجاع.',
      en: 'Build a FastAPI service answering technical docs queries with explicit chunk citations and retrieval evaluation.',
    },
    verifiedSource: false,
    prerequisites: ['AIB-301', 'AIB-302'],
    milestones: [
      {
        id: 'ms-rag-1',
        title: { ar: '١. خط التقطيع والفهرسة', en: '1. Chunking & Indexing Pipeline' },
        description: {
          ar: 'تحديد حجم المقطع والتداخل وتخزين البيانات الوصفية لكل مصدر.',
          en: 'Configure chunk size, overlap, and metadata preservation per source.',
        },
        deliverables: [
          { ar: 'تجربة إعدادات مختلفة في مختبر RAG Playground.', en: 'Test chunking tradeoffs in the RAG Playground lab.' },
        ],
      },
    ],
    rubric: [
      { ar: 'عدم توليد إجابة عند غياب أدلة كافية في المقاطع المسترجعة.', en: 'Refusal / fallback when retrieved context lacks evidence.' },
      { ar: 'إرفاق معرف المصدر ورقم المقطع مع كل ادعاء.', en: 'Source ID and chunk index attached to every claim.' },
    ],
  },
];

export const PROJECTS: ProjectBrief[] = hydrateProjectsWithOsVariants(RAW_PROJECTS);
