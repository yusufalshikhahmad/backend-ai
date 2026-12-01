import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Terminal,
  BookOpen,
  FolderKanban,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Layers,
  Search,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { LESSONS, PROJECTS } from '../data/lessonsAndProjects';
import { evaluateProjectReadiness, getAib100ProgressSummary } from '../engine/projectEvidence';
import { resolveLessonForOs, resolveProjectForOs } from '../engine/osContentResolver';
import { OsTrackSwitcher } from '../components/OsTrackSwitcher';

type PromptMode = 'curriculum' | 'lab' | 'project';

export const HomePage: React.FC = () => {
  const { lang, navigate, learner, osProfile, effectiveShellMode, setCommandPaletteOpen } = useAcademy();
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<PromptMode>('curriculum');
  const [suggestionBanner, setSuggestionBanner] = useState<string | null>(null);

  const ArrowPrimary = lang === 'ar' ? ArrowLeft : ArrowRight;
  const ChipChevron = lang === 'ar' ? ChevronLeft : ChevronRight;
  const isWindowsPs = osProfile.track === 'windows' && effectiveShellMode === 'powershell';

  const chips = [
    {
      id: 'shell-lab',
      label: isWindowsPs ? 'PowerShell 7 Lab' : 'Linux Lab',
      path: '/lab/linux-aib100',
    },
    { id: 'python', label: 'Python', path: '/course/python-fundamentals' },
    { id: 'data', label: 'Data Engineering', path: '/course/data-engineering' },
    { id: 'rag', label: 'RAG Playground', path: '/lab/rag-playground' },
    { id: 'arabic-nlp', label: 'Arabic NLP Track', path: '/tracks/advanced-nlp' },
    { id: 'agents', label: 'AI Agents', path: '/lab/agent-loop' },
  ];

  const aibSummary = getAib100ProgressSummary(learner, LESSONS);
  const rawAib100Lesson = LESSONS[aibSummary.activeLessonSlug] ?? LESSONS['aib-100-linux-files-terminal'];
  const aib100Lesson = resolveLessonForOs(rawAib100Lesson, osProfile);
  const dueReviews = Object.values(learner.attempts).filter((a) => a.nextReviewAt <= Date.now()).length;
  const primaryProject = resolveProjectForOs(PROJECTS[0], osProfile);
  const primaryProjectReadiness = evaluateProjectReadiness(PROJECTS[0], learner, LESSONS);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = prompt.trim().toLowerCase();

    if (!q) {
      if (mode === 'lab') navigate('/lab/linux-aib100');
      else if (mode === 'project') navigate('/projects/linux-ai-service-scaffold');
      else navigate(`/lesson/${aibSummary.activeLessonSlug}`);
      return;
    }

    if (
      q.includes('nlp-a') ||
      q.includes('nlp-b') ||
      q.includes('nlp-c') ||
      q.includes('nlp-d') ||
      q.includes('nlp-e') ||
      q.includes('nlp-f') ||
      q.includes('arabic nlp') ||
      q.includes('clitic') ||
      q.includes('fertility') ||
      q.includes('nfkc') ||
      q.includes('onnx') ||
      q.includes('pii') ||
      q.includes('تشكيل') ||
      q.includes('خصوبة') ||
      q.includes('لهجات') ||
      q.includes('تطبيع') ||
      q.includes('كيانات')
    ) {
      navigate(mode === 'lab' ? '/lab/arabic-nlp-studio' : mode === 'project' ? '/projects/nlp-ar-intelligence-service' : '/tracks/advanced-nlp');
      return;
    }

    if (
      q.includes('.env') ||
      q.includes('$env:') ||
      q.includes('env') ||
      q.includes('secret') ||
      q.includes('متغيرات') ||
      q.includes('البيئة')
    ) {
      navigate(mode === 'lab' ? '/lab/linux-aib100?ex=ex-aib100-env-config' : '/lesson/aib-100-files-env-secrets');
      return;
    }
    if (
      q.includes('chmod') ||
      q.includes('icacls') ||
      q.includes('select-string') ||
      q.includes('executionpolicy') ||
      q.includes('perm') ||
      q.includes('grep') ||
      q.includes('pipe') ||
      q.includes('صلاحيات') ||
      q.includes('سجلات')
    ) {
      navigate(mode === 'lab' ? '/lab/linux-aib100?ex=ex-aib100-logs-perms' : '/lesson/aib-100-permissions-pipes-logs');
      return;
    }
    if (q.includes('uv') || q.includes('venv') || q.includes('pyproject') || q.includes('pip') || q.includes('بيئة افتراضية')) {
      navigate('/lesson/aib-100-python-toolchains');
      return;
    }
    if (q.includes('gpu') || q.includes('cuda') || q.includes('pytorch') || q.includes('nvidia') || q.includes('vram') || q.includes('كرت')) {
      navigate('/lesson/aib-100-cpu-gpu-pytorch');
      return;
    }
    if (
      q.includes('process') ||
      q.includes('get-process') ||
      q.includes('get-nettcpconnection') ||
      q.includes('debug') ||
      q.includes('troubleshoot') ||
      q.includes('ps ') ||
      q.includes('docker') ||
      q.includes('ollama') ||
      q.includes('pgvector') ||
      q.includes('postgres') ||
      q.includes('redis') ||
      q.includes('عمليات') ||
      q.includes('تشخيص')
    ) {
      navigate(mode === 'lab' ? '/lab/linux-aib100?ex=ex-aib100-debug-crash' : '/lesson/aib-100-local-ai-stack-debug');
      return;
    }
    if (
      q.includes('linux') ||
      q.includes('windows') ||
      q.includes('powershell') ||
      q.includes('wsl') ||
      q.includes('get-childitem') ||
      q.includes('terminal') ||
      q.includes('لينكس') ||
      q.includes('ويندوز') ||
      q.includes('طرفية') ||
      q.includes('ملفات') ||
      q.includes('aib-100')
    ) {
      navigate(mode === 'lab' ? '/lab/linux-aib100' : `/lesson/${aibSummary.activeLessonSlug}`);
      return;
    }
    if (q.includes('bayes') || q.includes('perplexity') || q.includes('bootstrap') || q.includes('بايز') || q.includes('احتمالات') || q.includes('aib-111')) {
      navigate('/lesson/aib-111-bayes-mle-cross-entropy');
      return;
    }
    if (q.includes('parquet') || q.includes('dvc') || q.includes('leakage') || q.includes('تسريب') || q.includes('تطويل') || q.includes('عربي') || q.includes('aib-120')) {
      navigate('/lesson/aib-120-arabic-prep-anti-leakage');
      return;
    }
    if (q.includes('churn') || q.includes('pr-auc') || q.includes('pickle') || q.includes('boosting') || q.includes('تعلم الآلة') || q.includes('aib-201')) {
      navigate('/lesson/aib-201-erm-regularization-cv');
      return;
    }
    if (q.includes('autograd') || q.includes('layernorm') || q.includes('adamw') || q.includes('تعلم عميق') || q.includes('aib-202')) {
      navigate('/lesson/aib-202-autograd-tensors-nn-module');
      return;
    }
    if (q.includes('transformer') || q.includes('bpe') || q.includes('lora') || q.includes('qlora') || q.includes('kv cache') || q.includes('arabert') || q.includes('محولات') || q.includes('aib-203')) {
      navigate('/lesson/aib-203-bpe-causal-attention-minigpt');
      return;
    }
    if (q.includes('rag') || q.includes('استرجاع') || q.includes('تقطيع') || q.includes('aib-302')) {
      navigate(mode === 'lab' ? '/lab/rag-playground' : '/lesson/aib-302-rag-foundations');
      return;
    }
    if (
      q.includes('reference') ||
      q.includes('glossary') ||
      q.includes('interview') ||
      q.includes('appendix') ||
      q.includes('مراجع') ||
      q.includes('مسرد') ||
      q.includes('مصطلحات') ||
      q.includes('مقابلة') ||
      q.includes('ملحقات')
    ) {
      navigate('/reference');
      return;
    }
    if (q.includes('agent') || q.includes('mcp') || q.includes('hitl') || q.includes('وكيل') || q.includes('وكلاء') || q.includes('أدوات') || q.includes('aib-303')) {
      navigate(mode === 'lab' ? '/lab/agent-loop' : '/lesson/aib-303-agent-loops-mcp-hitl');
      return;
    }
    if (q.includes('vllm') || q.includes('pagedattention') || q.includes('ttft') || q.includes('tpot') || q.includes('quantization') || q.includes('استدلال') || q.includes('تكميم') || q.includes('aib-304')) {
      navigate(mode === 'lab' ? '/lab/ai-simulators' : '/lesson/aib-304-latency-vram-kv-quantization');
      return;
    }
    if (q.includes('mlops') || q.includes('mlflow') || q.includes('nginx') || q.includes('prometheus') || q.includes('drift') || q.includes('انحراف') || q.includes('aib-401')) {
      navigate(mode === 'lab' ? '/lab/incident-triage' : '/lesson/aib-401-mlflow-dvc-docker-ci');
      return;
    }
    if (q.includes('owasp') || q.includes('red team') || q.includes('injection') || q.includes('tenant') || q.includes('أمان') || q.includes('حقن') || q.includes('aib-402')) {
      navigate('/lesson/aib-402-owasp-llm-injection-sandboxing');
      return;
    }
    if (q.includes('capstone') || q.includes('تخرج') || q.includes('aib-490')) {
      navigate(mode === 'project' ? '/projects/ai-backend-production-capstone' : '/lesson/aib-490-capstone-architecture-defense');
      return;
    }
    if (q.includes('python') || q.includes('بايثون') || q.includes('aib-101') || q.includes('aib-102')) {
      navigate('/course/python-fundamentals');
      return;
    }
    if (q.includes('fastapi') || q.includes('api') || q.includes('خادم')) {
      navigate('/course/fastapi-backend');
      return;
    }
    if (q.includes('project') || q.includes('مشروع') || mode === 'project') {
      navigate('/projects');
      return;
    }
    if (q.includes('review') || q.includes('quiz') || q.includes('مراجعة') || q.includes('اختبار')) {
      navigate('/review');
      return;
    }

    setSuggestionBanner(
      lang === 'ar'
        ? 'لم نطابق هدفك بدقة مع مسار محدد بعد — اختر أحد المسارات الجاهزة بالأسفل أو استخدم مترجم الأوامر (⌘K).'
        : 'No exact local match found yet — pick a starter track below or press Ctrl+K to search courses and Linux ↔ Windows commands.'
    );
  };

  return (
    <main className="academy-grid-bg">
      {/* Hero & Dominant Prompt Composer */}
      <section className="mx-auto max-w-[1000px] px-4 pb-12 pt-10 text-center sm:px-6 sm:pt-14">
        <p className="text-xs font-medium sm:text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? `أكاديمية هندسة AI Backend · المسار النشط: ${isWindowsPs ? 'Windows PowerShell 7 + WSL2' : 'Linux (Bash & POSIX)'}`
            : `AI Backend Engineering Academy · Active Track: ${isWindowsPs ? 'Windows PowerShell 7 + WSL2' : 'Linux (Bash & POSIX)'}`}
        </p>

        <h1
          className="mx-auto mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl"
          style={{ color: 'var(--color-text-primary)', textWrap: 'balance' }}
        >
          {lang === 'ar' ? 'ابنِ مهاراتك في هندسة الذكاء الاصطناعي' : 'Build Real AI Backend Engineering Skills'}
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg" style={{ color: 'var(--color-text-secondary)' }}>
          {lang === 'ar'
            ? 'تعلم تفاعلي مكيّف لنظام تشغيلك · مختبرات عملية آمنة · مشاريع هندسية موثقة'
            : 'OS-adaptive interactive lessons · Deterministic sandbox labs · Verified engineering projects'}
        </p>

        {/* Prompt Composer */}
        <form onSubmit={handleSubmit} className="studio-composer mx-auto mt-8 max-w-[820px] p-4 text-start sm:p-6">
          <label htmlFor="home-prompt-input" className="sr-only">
            {lang === 'ar' ? 'شو حاب تتعلم أو تبني اليوم؟' : 'What would you like to learn or build today?'}
          </label>
          <textarea
            id="home-prompt-input"
            rows={2}
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              if (suggestionBanner) setSuggestionBanner(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={
              isWindowsPs
                ? lang === 'ar'
                  ? 'شو حاب تتعلم اليوم؟ (مثل: PowerShell، صلاحيات icacls، متغيرات $env، أو RAG...)'
                  : 'What do you want to learn today? (e.g. PowerShell paths, $env secrets, WSL2, RAG...)'
                : lang === 'ar'
                  ? 'شو حاب تتعلم أو تبني اليوم؟ (مثل: مسارات Linux، صلاحيات chmod، أو RAG...)'
                  : 'What do you want to learn or build today? (e.g. Linux paths, chmod permissions, RAG...)'
            }
            className="w-full resize-none bg-transparent text-base outline-none sm:text-lg"
            style={{ color: 'var(--color-text-primary)' }}
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5" style={{ borderColor: 'var(--color-border)' }}>
            {/* Mode Selector */}
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border p-1"
              role="group"
              aria-label={lang === 'ar' ? 'نوع الوجهة' : 'Learning mode'}
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
            >
              {(
                [
                  { id: 'curriculum', ar: 'مسار المنهج', en: 'Curriculum' },
                  { id: 'lab', ar: 'مختبر عملي', en: 'Lab' },
                  { id: 'project', ar: 'مشروع', en: 'Project' },
                ] as const
              ).map((item) => {
                const selected = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    aria-pressed={selected}
                    className="min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm"
                    style={{
                      backgroundColor: selected ? 'var(--color-surface-1)' : 'transparent',
                      color: selected ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                    }}
                  >
                    {item[lang]}
                  </button>
                );
              })}
            </div>

            {/* Primary CTA */}
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 text-sm font-bold whitespace-nowrap transition-opacity hover:opacity-95"
              style={{
                backgroundColor: 'var(--color-action-primary)',
                color: 'var(--color-action-primary-fg)',
              }}
            >
              <span>{lang === 'ar' ? 'ابدأ رحلتك' : 'Start Journey'}</span>
              <ArrowPrimary className="h-4 w-4" />
            </button>
          </div>
        </form>

        {suggestionBanner && (
          <div
            role="status"
            className="mx-auto mt-4 flex max-w-[820px] flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-start text-xs sm:text-sm"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <span>{suggestionBanner}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                className="inline-flex items-center gap-1 font-semibold underline"
                style={{ color: 'var(--color-accent-text)' }}
              >
                <Search className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'مترجم الأوامر (⌘K)' : 'Command Search (⌘K)'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/learn')}
                className="font-semibold underline"
                style={{ color: 'var(--color-accent-text)' }}
              >
                {lang === 'ar' ? 'خريطة المنهج' : 'Curriculum Map'}
              </button>
            </div>
          </div>
        )}

        {/* Quick Topic Links */}
        <div
          className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible"
          aria-label={lang === 'ar' ? 'اقتراحات سريعة' : 'Quick topic chips'}
        >
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => navigate(chip.path)}
              className="ltr-isolate inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium whitespace-nowrap transition-colors hover:opacity-90 sm:text-sm"
              style={{
                backgroundColor: 'var(--color-surface-1)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <span>{chip.label}</span>
              <ChipChevron className="h-3.5 w-3.5 opacity-60" />
            </button>
          ))}
        </div>
      </section>

      {/* Below the Fold: Learning Cockpit Summary */}
      <section className="mx-auto max-w-[1200px] space-y-6 px-4 pb-16 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Continue Learning */}
          <div
            className="min-w-0 rounded-2xl border p-5 md:col-span-2"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                  AIB-100
                </span>
                <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
                <span className="tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? `${aibSummary.completedLessons}/${aibSummary.totalLessons} دروس · ${aibSummary.pct}%`
                    : `${aibSummary.completedLessons}/${aibSummary.totalLessons} lessons · ${aibSummary.pct}%`}
                </span>
              </div>
              <OsTrackSwitcher compact showCompare={false} />
            </div>

            <h2 className="mt-3 text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {aib100Lesson.title[lang]}
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {aib100Lesson.subtitle[lang]}
            </p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-surface-3)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${aibSummary.pct}%`, backgroundColor: 'var(--color-action-primary)' }}
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => navigate(`/lesson/${aib100Lesson.slug}`)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold whitespace-nowrap sm:text-sm"
                style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
              >
                <BookOpen className="h-4 w-4" />
                <span>{aibSummary.completedBlocks > 0 ? (lang === 'ar' ? 'متابعة الدرس' : 'Resume Lesson') : (lang === 'ar' ? 'ابدأ الدرس' : 'Start Lesson')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/lab/linux-aib100')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor: 'var(--color-border-strong)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <Terminal className="h-4 w-4" />
                <span className="tabular-nums">
                  {lang === 'ar'
                    ? `المختبر (${aibSummary.completedExercises}/${aibSummary.totalExercises})`
                    : `Lab (${aibSummary.completedExercises}/${aibSummary.totalExercises})`}
                </span>
              </button>
            </div>
          </div>

          {/* Review Due */}
          <div
            className="flex min-w-0 flex-col justify-between rounded-2xl border p-5"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-warning)' }}>
                <RotateCcw className="h-4 w-4" />
                <span>{lang === 'ar' ? 'قائمة المراجعة' : 'Review Queue'}</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
                {dueReviews}{' '}
                <span className="font-sans text-sm font-normal" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar' ? 'مفاهيم مستحقة' : 'items due'}
                </span>
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar'
                  ? 'مبنية على محاولاتك المحلية في نقاط التحقق.'
                  : 'Derived from your actual local checkpoint attempts.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/review')}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              {lang === 'ar' ? 'بدء المراجعة' : 'Open Review'}
            </button>
          </div>

          {/* Current Project */}
          <div
            className="flex min-w-0 flex-col justify-between rounded-2xl border p-5"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                <FolderKanban className="h-4 w-4" />
                <span>{lang === 'ar' ? 'المشروع النشط' : 'Active Project'}</span>
              </div>
              <h3 className="mt-2 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {primaryProject.title[lang]}
              </h3>
              <p className="mt-1 text-xs tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                {primaryProject.courseCode} · {primaryProjectReadiness.completedMilestonesCount}/{primaryProjectReadiness.totalMilestonesCount}{' '}
                {lang === 'ar' ? 'محطات مستوفاة' : 'milestones verified'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/projects/${primaryProject.slug}`)}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              {lang === 'ar' ? 'مساحة المشروع' : 'Open Workspace'}
            </button>
          </div>
        </div>

        {/* Clean 3-Column Capabilities Strip (no card-in-card nesting) */}
        <h2 className="sr-only">
          {lang === 'ar' ? 'قدرات المنصة الرئيسية' : 'Core Academy Capabilities'}
        </h2>
        <div
          className="grid gap-6 border-y py-6 md:grid-cols-3"
          style={{ borderColor: 'var(--color-border)' }}
        >
          {[
            {
              num: '01.',
              titleAr: 'دروس مكيّفة لنظام التشغيل',
              titleEn: 'OS-Adaptive Interactive Lessons',
              descAr: 'اختر Linux أو Windows (PowerShell 7 + WSL2) وتابع نفس المسار دون فقدان تقدمك.',
              descEn: 'Learn on Linux Bash or Windows PowerShell 7 + WSL2 with 100% shared progress.',
              path: '/lesson/aib-100-linux-files-terminal',
            },
            {
              num: '02.',
              titleAr: 'مختبرات طرفية و RAG آمنة',
              titleEn: 'Deterministic Sandbox Labs',
              descAr: 'محاكي ثنائي الصدفة (Bash و PowerShell 7) مع ملعب RAG وحلقة الوكيل داخل المتصفح.',
              descEn: 'Dual-shell Bash/PowerShell simulator plus interactive RAG and Agent tool labs.',
              path: '/lab/linux-aib100',
            },
            {
              num: '03.',
              titleAr: 'خريطة اعتماديات من ١٦ مقرراً',
              titleEn: '16-Course Dependency Map',
              descAr: 'من أساسيات الطرفية و Python حتى FastAPI و RAG و MLOps ومشروع التخرج.',
              descEn: 'Structured 4-semester graph from shell fundamentals to FastAPI, RAG, and MLOps.',
              path: '/learn',
            },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => navigate(item.path)}
              className="group min-w-0 text-start transition-opacity hover:opacity-85"
            >
              <span className="ltr-isolate font-mono text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                {item.num}
              </span>
              <h3 className="mt-1.5 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? item.titleAr : item.titleEn}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? item.descAr : item.descEn}
              </p>
            </button>
          ))}
        </div>

        {/* Today's Plan bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'خطة اليوم المقترحة: أكمل دروس AIB-100 الستة ← اجتز تمارين الطرفية الأربعة ← استوفِ أدلة مشروعك الأول.'
                : "Today's plan: Finish all 6 AIB-100 lessons → Pass the 4 terminal lab exercises → Verify project milestones."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="text-sm font-semibold underline whitespace-nowrap"
            style={{ color: 'var(--color-accent-text)' }}
          >
            {lang === 'ar' ? 'عرض لوحة التعلم' : 'View Dashboard'}
          </button>
        </div>
      </section>
    </main>
  );
};
