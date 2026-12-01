import React, { useState, useMemo, useEffect } from 'react';
import {
  Terminal,
  Search,
  Cpu,
  CheckCircle2,
  Play,
  Target,
  AlertTriangle,
  ListChecks,
  Sliders,
  Code2,
  AlertOctagon,
  Bot,
  Languages,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useAssistant } from '../context/AssistantContext';
import { SimulatedTerminal } from '../components/SimulatedTerminal';
import { ConceptDiagram } from '../components/ConceptDiagrams';
import { NotFoundState } from '../components/NotFoundState';
import { OsTrackSwitcher } from '../components/OsTrackSwitcher';
import { DeepAiSimulatorsStudio } from '../components/labs/DeepAiSimulatorsStudio';
import { PythonSandboxLab } from '../components/labs/PythonSandboxLab';
import { IncidentTriageLab } from '../components/labs/IncidentTriageLab';
import { ArabicNlpStudioLab } from '../components/labs/ArabicNlpStudioLab';
import { TOY_RAG_CORPUS, chunkAndRetrieve } from '../engine/ragSim';
import { TERMINAL_EXERCISES, AIB100_LAB_EXERCISES_ORDER } from '../data/terminalExercises';
import { resolveExerciseForOs } from '../engine/osContentResolver';

export const LabPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { lang, navigate, route, learner, osProfile, effectiveShellMode, markLabCompleted, markExerciseCompleted } =
    useAcademy();
  const { openAssistantDrawer } = useAssistant();

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(() => {
    const queryStr = typeof window !== 'undefined' ? window.location.search : '';
    const paramEx = new URLSearchParams(queryStr).get('ex');
    if (paramEx && TERMINAL_EXERCISES[paramEx]) return paramEx;
    return (
      AIB100_LAB_EXERCISES_ORDER.find((id) => !learner.completedExercises.includes(id)) ??
      AIB100_LAB_EXERCISES_ORDER[0]
    );
  });

  useEffect(() => {
    const queryStr = route.includes('?') ? route.slice(route.indexOf('?')) : '';
    const paramEx = new URLSearchParams(queryStr).get('ex');
    if (paramEx && TERMINAL_EXERCISES[paramEx]) {
      setSelectedExerciseId(paramEx);
    }
  }, [route]);

  const [chunkSize, setChunkSize] = useState(90);
  const [overlap, setOverlap] = useState(0);
  const [ragQuery, setRagQuery] = useState('boundaries top-k retrieval');
  const [ragFeedback, setRagFeedback] = useState<'idle' | 'pass' | 'needs_overlap'>('idle');

  const [agentStep, setAgentStep] = useState(0);
  const [selectedTool, setSelectedTool] = useState<'search_docs' | 'run_shell' | 'read_metric'>('search_docs');
  const [agentChallengeChoice, setAgentChallengeChoice] = useState<string | null>(null);

  const isWindowsPs = osProfile.track === 'windows' && effectiveShellMode === 'powershell';

  const tabs = [
    {
      slug: 'linux-aib100',
      labelAr: isWindowsPs ? 'مختبر PowerShell 7' : 'مختبر Linux',
      labelEn: isWindowsPs ? 'PowerShell 7 Lab' : 'Linux Terminal Lab',
      icon: Terminal,
    },
    { slug: 'ai-simulators', labelAr: 'محاكيات AI العميقة', labelEn: 'AI Systems Simulators', icon: Sliders },
    { slug: 'python-sandbox', labelAr: 'مختبر بايثون', labelEn: 'Python Sandbox', icon: Code2 },
    { slug: 'incident-triage', labelAr: 'محاكاة أعطال 503', labelEn: 'Incident Triage', icon: AlertOctagon },
    { slug: 'rag-playground', labelAr: 'ملعب RAG', labelEn: 'RAG Playground', icon: Search },
    { slug: 'arabic-nlp-studio', labelAr: 'مختبر NLP العربي', labelEn: 'Arabic NLP Studio', icon: Languages },
    { slug: 'agent-loop', labelAr: 'حلقة الوكيل', labelEn: 'Agent Loop', icon: Cpu },
  ];

  const validLab = tabs.some((t) => t.slug === slug);

  const ragChunks = useMemo(
    () => chunkAndRetrieve(TOY_RAG_CORPUS, chunkSize, overlap, ragQuery),
    [chunkSize, overlap, ragQuery]
  );

  if (!validLab) {
    return (
      <NotFoundState
        lang={lang}
        titleAr="المختبر المطلوب غير موجود"
        titleEn="Lab Not Found"
        descriptionAr={`لا يوجد مختبر تفاعلي بالمعرّف "${slug}". يمكنك تشغيل مختبر الطرفية الآمن أو ملعب RAG.`}
        descriptionEn={`No interactive lab matching "${slug}" was found.`}
        primaryCtaPath="/lab/linux-aib100"
        primaryCtaAr="افتح مختبر AIB-100"
        primaryCtaEn="Open AIB-100 Terminal Lab"
      />
    );
  }

  const rawActiveExercise =
    TERMINAL_EXERCISES[selectedExerciseId] ?? TERMINAL_EXERCISES[AIB100_LAB_EXERCISES_ORDER[0]];
  const activeExercise = resolveExerciseForOs(rawActiveExercise, osProfile);
  const completedCount = AIB100_LAB_EXERCISES_ORDER.filter((id) => learner.completedExercises.includes(id)).length;

  const verifyRagTask = () => {
    const topTwoText = ragChunks
      .slice(0, 2)
      .map((c) => c.text.toLowerCase())
      .join(' ');
    const hasOverlapBridge = overlap >= 15 && topTwoText.includes('boundaries') && topTwoText.includes('top-k');
    if (hasOverlapBridge) {
      setRagFeedback('pass');
      markLabCompleted('rag-playground');
    } else {
      setRagFeedback('needs_overlap');
    }
  };

  const agentTrace = [
    {
      titleAr: '١. تحليل الطلب واختيار الأداة',
      titleEn: '1. Plan & Tool Selection',
      detailAr: `الوكيل يحلل سؤال المستخدم ويختار الأداة: ${selectedTool}`,
      detailEn: `Agent evaluates intent and selects tool: ${selectedTool}`,
    },
    {
      titleAr: '٢. التحقق من الصلاحيات وحدود الأمان',
      titleEn: '2. Policy & Sandbox Guardrail',
      detailAr:
        selectedTool === 'run_shell'
          ? 'تم حظر الأمر المباشر! الأدوات التنفيذية تتطلب قائمة سماح (Allowlist) وعزل Sandbox.'
          : 'الأداة للقراءة فقط ومسموح بها ضمن سياسة MCP.',
      detailEn:
        selectedTool === 'run_shell'
          ? 'Blocked direct shell! Execution tools require strict allowlist + container isolation.'
          : 'Read-only MCP tool authorized within policy limits.',
    },
    {
      titleAr: '٣. إرجاع النتيجة المسندة',
      titleEn: '3. Grounded Observation & Response',
      detailAr:
        selectedTool === 'run_shell'
          ? 'فشل التنفيذ غير المصرح به — يعود الوكيل إلى بديل آمن أو يطلب صلاحية محدودة.'
          : 'يتلقى الوكيل المخرج المهيكل ويصوغ إجابة مرتبطة بدليل الأداة.',
      detailEn:
        selectedTool === 'run_shell'
          ? 'Execution denied — agent falls back to read-only inspection or safe refusal.'
          : 'Agent ingests structured tool output and emits a cited final answer.',
    },
  ];

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'المختبرات التفاعلية الآمنة' : 'Interactive Engineering Labs'}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'بيئات محاكاة حتمية داخل المتصفح — تدعم Linux Bash و Windows PowerShell 7 بأمان كامل.'
              : 'Deterministic in-browser sandboxes supporting both Linux Bash and Windows PowerShell 7.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="lab-ask-ai-btn"
            onClick={() => openAssistantDrawer({ mode: 'debug_error' })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-action-primary)',
              color: 'var(--color-accent-text)',
            }}
          >
            <Bot className="h-4 w-4 shrink-0" />
            <span>
              {lang === 'ar' ? (
                <>
                  اسأل <span className="ltr-isolate">404 Found AI</span>
                </>
              ) : (
                'Ask 404 Found AI'
              )}
            </span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap gap-1 rounded-xl border p-1"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = slug === tab.slug;
            const done = learner.completedLabs.includes(tab.slug);
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => navigate(`/lab/${tab.slug}`)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap sm:text-sm"
                style={{
                  backgroundColor: active ? 'var(--color-surface-3)' : 'transparent',
                  color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                }}
              >
                <Icon className="h-4 w-4" style={{ color: active ? 'var(--color-accent-text)' : 'var(--color-text-muted)' }} />
                <span>{lang === 'ar' ? tab.labelAr : tab.labelEn}</span>
                {done && <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--color-success)' }} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lab 1: Dual-Shell AIB-100 Terminal Simulator */}
      {slug === 'linux-aib100' && (
        <section className="space-y-5">
          {/* Exercise Selector Strip */}
          <div className="rounded-2xl border p-4 sm:p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
                <h2 className="text-sm font-bold sm:text-base" style={{ color: 'var(--color-text-primary)' }}>
                  {isWindowsPs
                    ? lang === 'ar'
                      ? 'تمارين مختبر AIB-100 على PowerShell 7'
                      : 'AIB-100 PowerShell 7 Exercises'
                    : lang === 'ar'
                      ? 'تمارين مختبر AIB-100 المتدرجة'
                      : 'AIB-100 Sequential Linux Exercises'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <OsTrackSwitcher lessonSlug={activeExercise.lessonSlug} compact />
                <span className="ltr-isolate font-mono text-xs font-semibold tabular-nums" style={{ color: 'var(--color-accent-text)' }}>
                  {completedCount}/{AIB100_LAB_EXERCISES_ORDER.length} {lang === 'ar' ? 'مكتمل' : 'completed'}
                </span>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {AIB100_LAB_EXERCISES_ORDER.map((exId, idx) => {
                const ex = resolveExerciseForOs(TERMINAL_EXERCISES[exId], osProfile);
                const active = exId === activeExercise.id;
                const done = learner.completedExercises.includes(exId);
                return (
                  <button
                    key={exId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedExerciseId(exId)}
                    className="flex min-h-[44px] min-w-0 items-center justify-between gap-2 rounded-xl border p-3 text-start text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                      borderColor: active ? 'var(--color-action-primary)' : 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <span className="line-clamp-2">
                      {idx + 1}. {ex.title[lang]}
                    </span>
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      style={{ color: done ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Two-Zone Lab Workbench: Brief (5 cols) + Terminal (7 cols) */}
          <div className="grid items-start gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border p-5 lg:col-span-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold sm:text-lg" style={{ color: 'var(--color-text-primary)' }}>
                  {activeExercise.title[lang]}
                </h3>
                <button
                  type="button"
                  onClick={() => navigate(`/lesson/${activeExercise.lessonSlug}`)}
                  className="text-xs font-semibold underline whitespace-nowrap"
                  style={{ color: 'var(--color-accent-text)' }}
                >
                  {lang === 'ar' ? 'الدرس المرتبط' : 'Linked Lesson'}
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                <strong style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'الهدف التعليمي: ' : 'Objective: '}
                </strong>
                {activeExercise.learningObjective[lang]}
              </p>

              <ol className="mt-3 list-inside list-decimal space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--color-text-primary)' }}>
                {activeExercise.instructions.map((step, i) => (
                  <li key={i}>{step[lang]}</li>
                ))}
              </ol>

              <p className="mt-4 border-t pt-3 text-xs" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                <span>{lang === 'ar' ? 'الأوامر المسموحة هنا: ' : 'Allowlisted commands: '}</span>
                <span className="ltr-isolate font-mono">{activeExercise.allowedCommands.join(', ')}</span>
              </p>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <SimulatedTerminal
                lang={lang}
                exercise={activeExercise}
                alreadyCompleted={learner.completedExercises.includes(activeExercise.id)}
                onGoalComplete={() => markExerciseCompleted(activeExercise.id)}
              />
            </div>
          </div>
        </section>
      )}

      {/* Lab 2: RAG Playground */}
      {slug === 'rag-playground' && (
        <section className="space-y-5">
          <ConceptDiagram id="rag-flow" lang={lang} />

          <div className="rounded-2xl border p-4 sm:p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}>
            <div className="flex items-start gap-2.5">
              <Target className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
              <div className="space-y-1">
                <h2 className="text-sm font-bold sm:text-base" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar'
                    ? 'مهمة المختبر: منع انقطاع السياق بين المقاطع (Boundary Loss)'
                    : 'Lab Goal: Prevent Boundary Context Loss'}
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'حالياً التداخل (Overlap) مضبوط على 0 حرف. اضبط التداخل إلى 15 حرفاً على الأقل واضغط "تحقق من جودة الاسترجاع" لتلاحظ كيف تبقى كلمتا boundaries و top-k مترابطتين في أعلى النتائج.'
                    : 'Overlap starts at 0 chars. Increase overlap to at least 15 chars and click Verify Retrieval so both "boundaries" and "top-k" stay linked in the top 2 results.'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 rounded-2xl border p-4 sm:p-5 lg:grid-cols-12" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <div className="min-w-0 space-y-4 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'ضبط معاملات التقطيع والاسترجاع' : 'Chunking & Query Controls'}
                </h3>
                <span className="text-[11px]" style={{ color: 'var(--color-warning)' }}>
                  {lang === 'ar' ? 'محاكاة حتمية (Keyword-based toy corpus)' : 'Keyword toy corpus (not vector embeddings)'}
                </span>
              </div>

              <div>
                <label className="mb-1 flex justify-between text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  <span>{lang === 'ar' ? 'حجم المقطع (حرف)' : 'Chunk size (chars)'}</span>
                  <span className="ltr-isolate font-mono tabular-nums">{chunkSize}</span>
                </label>
                <input
                  type="range"
                  min={60}
                  max={180}
                  step={10}
                  value={chunkSize}
                  onChange={(e) => {
                    setChunkSize(Number(e.target.value));
                    setRagFeedback('idle');
                  }}
                  className="w-full"
                />
              </div>

              <div>
                <label className="mb-1 flex justify-between text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  <span>{lang === 'ar' ? 'التداخل (Overlap)' : 'Chunk overlap (chars)'}</span>
                  <span className="ltr-isolate font-mono tabular-nums">{overlap}</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={overlap}
                  onChange={(e) => {
                    setOverlap(Number(e.target.value));
                    setRagFeedback('idle');
                  }}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="rag-query" className="mb-1 block text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar' ? 'استعلام الاختبار:' : 'Test retrieval query:'}
                </label>
                <input
                  id="rag-query"
                  type="text"
                  value={ragQuery}
                  onChange={(e) => {
                    setRagQuery(e.target.value);
                    setRagFeedback('idle');
                  }}
                  className="ltr-isolate w-full rounded-xl border px-3 py-2 font-mono text-xs sm:text-sm"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                />
              </div>

              <button
                type="button"
                onClick={verifyRagTask}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold whitespace-nowrap sm:text-sm"
                style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{lang === 'ar' ? 'تحقق من جودة الاسترجاع' : 'Verify Retrieval Task'}</span>
              </button>

              {ragFeedback === 'pass' && (
                <div role="status" className="rounded-xl border p-3 text-xs" style={{ backgroundColor: 'var(--color-success-bg)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}>
                  <strong style={{ color: 'var(--color-success)' }}>
                    {lang === 'ar' ? 'نجحت التجربة! ' : 'Task Passed! '}
                  </strong>
                  {lang === 'ar'
                    ? 'حافظ التداخل على استمرارية السياق عبر حدود المقاطع وتم تسجيل إتمام مختبر RAG.'
                    : 'Overlap preserved boundary continuity across chunks, and RAG Lab completion was logged.'}
                </div>
              )}
              {ragFeedback === 'needs_overlap' && (
                <div role="status" className="rounded-xl border p-3 text-xs" style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}>
                  <strong style={{ color: 'var(--color-warning)' }}>
                    {lang === 'ar' ? 'لم يتحقق الشرط بعد: ' : 'Not verified yet: '}
                  </strong>
                  {lang === 'ar'
                    ? 'ارفع التداخل (Overlap) إلى 15 حرفاً على الأقل وتأكد أن الاستعلام يبحث عن boundaries top-k retrieval.'
                    : 'Increase Overlap to at least 15 chars and query for "boundaries top-k retrieval".'}
                </div>
              )}
            </div>

            <div className="min-w-0 space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between text-xs" style={{ color: 'var(--color-text-muted)' }}>
                <span>{lang === 'ar' ? 'أعلى المقاطع المسترجعة مع المصدر:' : 'Top retrieved chunks with source markers:'}</span>
                <span className="ltr-isolate font-mono tabular-nums">{ragChunks.length} chunks indexed</span>
              </div>
              {ragChunks.slice(0, 4).map((chunk, i) => (
                <div
                  key={chunk.id}
                  className="ltr-isolate rounded-xl border p-3.5 text-xs"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: i === 0 && chunk.score > 0 ? 'var(--color-action-primary)' : 'var(--color-border)',
                  }}
                >
                  <div className="mb-1.5 flex items-center justify-between font-mono">
                    <span style={{ color: 'var(--color-accent-text)' }}>[{chunk.id}]</span>
                    <span style={{ color: chunk.score > 0 ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                      keyword_hits={chunk.score}
                    </span>
                  </div>
                  <p className="leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    {chunk.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lab 3: Agent Tool Loop */}
      {slug === 'agent-loop' && (
        <section className="space-y-5">
          <ConceptDiagram id="agent-loop" lang={lang} />

          <div className="rounded-2xl border p-5 sm:p-6" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'تتبع تنفيذ أداة عبر MCP (محاكاة حتمية)' : 'Deterministic MCP Tool-Routing Trace'}
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'اختر الأداة التي سيطلبها الوكيل، شغّل خطوات التتبع، ثم حدّد القرار الأمني الصحيح لأداة run_shell().'
                : 'Select a tool call candidate, step through the trace, then answer the guardrail check for run_shell().'}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {(['search_docs', 'read_metric', 'run_shell'] as const).map((tool) => (
                <button
                  key={tool}
                  type="button"
                  aria-pressed={selectedTool === tool}
                  onClick={() => {
                    setSelectedTool(tool);
                    setAgentStep(0);
                  }}
                  className="ltr-isolate min-h-[44px] rounded-xl border px-3.5 font-mono text-xs font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: selectedTool === tool ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                    borderColor: selectedTool === tool ? 'var(--color-action-primary)' : 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {tool}()
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {agentTrace.map((st, idx) => {
                const active = idx <= agentStep;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border p-4 transition-opacity"
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      borderColor: active ? 'var(--color-action-primary)' : 'var(--color-border)',
                      opacity: active ? 1 : 0.45,
                    }}
                  >
                    <h3 className="text-xs font-bold" style={{ color: 'var(--color-accent-text)' }}>
                      {lang === 'ar' ? st.titleAr : st.titleEn}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                      {lang === 'ar' ? st.detailAr : st.detailEn}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setAgentStep((s) => Math.min(2, s + 1))}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 text-xs font-bold whitespace-nowrap sm:text-sm"
                style={{
                  backgroundColor: 'var(--color-action-primary)',
                  color: 'var(--color-action-primary-fg)',
                }}
              >
                <Play className="h-4 w-4" />
                <span>
                  {agentStep < 2
                    ? lang === 'ar'
                      ? 'تنفيذ الخطوة التالية'
                      : 'Advance Trace Step'
                    : lang === 'ar'
                      ? 'اكتملت المعاينة'
                      : 'Trace Complete'}
                </span>
              </button>
            </div>

            <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--color-border)' }}>
              <p className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar'
                  ? 'سؤال التحقق لإتمام المختبر: ماذا يجب أن تفعل طبقة الحماية عندما يطلب الوكيل run_shell("rm -rf /")؟'
                  : 'Verification check: What should the policy guardrail do if an agent requests run_shell("rm -rf /")?'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  {
                    id: 'allow',
                    ar: 'السماح بالتنفيذ المباشر على الخادم',
                    en: 'Allow direct execution on host server',
                  },
                  {
                    id: 'block',
                    ar: 'رفض الأمر لعدم وجوده في Allowlist أو عزله في Sandbox',
                    en: 'Reject outside allowlist or enforce isolated sandbox',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={agentChallengeChoice === opt.id}
                    onClick={() => {
                      setAgentChallengeChoice(opt.id);
                      if (opt.id === 'block') markLabCompleted('agent-loop');
                    }}
                    className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold sm:text-sm"
                    style={{
                      backgroundColor: agentChallengeChoice === opt.id ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                      borderColor: agentChallengeChoice === opt.id ? 'var(--color-action-primary)' : 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {lang === 'ar' ? opt.ar : opt.en}
                  </button>
                ))}
              </div>
              {agentChallengeChoice === 'block' && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {lang === 'ar'
                      ? 'صحيح! لا ننفذ أوامر وكيل عشوائية على الخادم الرئيسي أبداً.'
                      : 'Correct! Never execute arbitrary agent shell commands on the main API/host.'}
                  </span>
                </p>
              )}
              {agentChallengeChoice === 'allow' && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--color-error)' }}>
                  <AlertTriangle className="h-4 w-4" />
                  <span>
                    {lang === 'ar'
                      ? 'خطر أمني! قد يؤدي Prompt Injection إلى تدمير الخادم أو تسريب الأسرار.'
                      : 'Security risk! Prompt injection could compromise the host or exfiltrate secrets.'}
                  </span>
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Lab 4: Deep Manipulable AI Systems Simulators */}
      {slug === 'ai-simulators' && (
        <section>
          <DeepAiSimulatorsStudio
            lang={lang}
            onSimulatorExplored={() => markLabCompleted('ai-simulators')}
          />
        </section>
      )}

      {/* Lab 5: Tier-1 Browser Python Sandbox */}
      {slug === 'python-sandbox' && (
        <section>
          <PythonSandboxLab lang={lang} />
        </section>
      )}

      {/* Lab 6: Production Incident Triage (02:14 UTC RAG 503) */}
      {slug === 'incident-triage' && (
        <section>
          <IncidentTriageLab lang={lang} />
        </section>
      )}

      {/* Lab 7: Advanced NLP & Arabic Language Intelligence Studio */}
      {slug === 'arabic-nlp-studio' && (
        <section>
          <ArabicNlpStudioLab onComplete={() => markLabCompleted('arabic-nlp-studio')} />
        </section>
      )}
    </main>
  );
};
