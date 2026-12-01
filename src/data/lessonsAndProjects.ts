import { Lesson, QuizQuestion, ProjectBrief } from '../types/academy';
import { AIB100_QUESTIONS } from './aib100Questions';
import { AIB100_LESSONS } from './aib100Lessons';
import { hydrateProjectsWithOsVariants } from './aib100WindowsVariants';
import { M14_CORE_QUESTIONS } from './m14CoreQuestions';
import { M14_CORE_LESSONS } from './m14CoreLessons';
import { M14_CORE_PROJECTS } from './m14CoreProjects';
import { M4_SEM2_LESSONS } from './m4Sem2Lessons';
import { M4_SEM23_DEEP_LESSONS } from './m4Sem23DeepLessons';
import { M4_SEM23_QUESTIONS } from './m4Sem23Questions';
import { M4_SEM23_PROJECTS } from './m4Sem23Projects';
import { M5_ADVANCED_NLP_QUESTIONS } from './m5AdvancedNlpQuestions';
import { M5_ADVANCED_NLP_LESSONS } from './m5AdvancedNlpLessons';
import { M5_ADVANCED_NLP_PROJECTS } from './m5AdvancedNlpProjects';
import { M6_SEM4_QUESTIONS } from './m6Sem4Questions';
import { M6_SEM4_LESSONS } from './m6Sem4Lessons';
import { M6_SEM4_PROJECTS } from './m6Sem4Projects';

export const QUIZ_QUESTIONS: Record<string, QuizQuestion> = {
  ...AIB100_QUESTIONS,
  ...M14_CORE_QUESTIONS,
  ...M4_SEM23_QUESTIONS,
  ...M5_ADVANCED_NLP_QUESTIONS,
  ...M6_SEM4_QUESTIONS,
};

export const LESSONS: Record<string, Lesson> = {
  ...AIB100_LESSONS,
  ...M14_CORE_LESSONS,
  ...M4_SEM2_LESSONS,
  ...M4_SEM23_DEEP_LESSONS,
  ...M5_ADVANCED_NLP_LESSONS,
  ...M6_SEM4_LESSONS,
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
  ...M14_CORE_PROJECTS,
  ...M4_SEM23_PROJECTS,
  ...M5_ADVANCED_NLP_PROJECTS,
  ...M6_SEM4_PROJECTS,
];

export const PROJECTS: ProjectBrief[] = hydrateProjectsWithOsVariants(RAW_PROJECTS);
