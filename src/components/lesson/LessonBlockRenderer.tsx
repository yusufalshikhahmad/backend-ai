import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  AlertTriangle,
  Info,
  XCircle,
  FolderKanban,
  BookOpen,
  Terminal,
  ExternalLink,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Flag,
  ArrowLeftRight,
} from 'lucide-react';
import {
  BlockType,
  Language,
  Lesson,
  LessonBlock,
  QuizQuestion,
  TerminalExercise,
} from '../../types/academy';
import { useAcademy } from '../../context/AcademyContext';
import { resolveExerciseForOs } from '../../engine/osContentResolver';
import { ConceptDiagram } from '../ConceptDiagrams';
import { SimulatedTerminal } from '../SimulatedTerminal';
import { QuizCheckpoint } from '../QuizCheckpoint';
import { CodeTraceBlock } from './CodeTraceBlock';
import { FlashcardsBlock } from './FlashcardsBlock';
import { PredictionBlock } from './PredictionBlock';
import { InteractiveVisualizationBlock } from './InteractiveVisualizations';

export const INTERACTIVE_BLOCK_TYPES: ReadonlySet<BlockType> = new Set([
  'prediction',
  'code_trace',
  'interactive_viz',
  'terminal_sim',
  'quiz',
  'matching',
  'flashcards',
  'reflection',
]);

export const WORKBENCH_SPLIT_BLOCK_TYPES: ReadonlySet<BlockType> = new Set([
  'terminal_sim',
  'interactive_viz',
  'code_trace',
  'prediction',
]);

interface LessonBlockRendererProps {
  lesson: Lesson;
  block: LessonBlock;
  lang: Language;
  isCompleted: boolean;
  completedExercises: string[];
  questionsById: Record<string, QuizQuestion>;
  exercisesById: Record<string, TerminalExercise>;
  reflectionText: string;
  onReflectionChange: (text: string) => void;
  onSaveReflection: () => void;
  reflectionSaved: boolean;
  onMarkBlockCompleted: (blockId: string) => void;
  onMarkExerciseCompleted: (exerciseId: string) => void;
  onNavigate: (to: string) => void;
  workbenchSplit?: boolean;
}

export const LessonBlockRenderer: React.FC<LessonBlockRendererProps> = ({
  lesson,
  block,
  lang,
  isCompleted,
  completedExercises,
  questionsById,
  exercisesById,
  reflectionText,
  onReflectionChange,
  onSaveReflection,
  reflectionSaved,
  onMarkBlockCompleted,
  onMarkExerciseCompleted,
  onNavigate,
  workbenchSplit = false,
}) => {
  const { osProfile } = useAcademy();
  const [copied, setCopied] = useState(false);
  const [enrichmentOpen, setEnrichmentOpen] = useState(block.tier !== 'enrichment');

  useEffect(() => {
    setCopied(false);
    setEnrichmentOpen(block.tier !== 'enrichment');
  }, [block.id, block.tier]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors gracefully
    }
  };

  const rawLinkedExercise = block.terminalConfig?.exerciseId
    ? exercisesById[block.terminalConfig.exerciseId]
    : undefined;
  const linkedExercise = rawLinkedExercise
    ? resolveExerciseForOs(rawLinkedExercise, osProfile)
    : undefined;

  const linkedQuestion = block.quizQuestionId ? questionsById[block.quizQuestionId] : undefined;

  const tierLabel =
    block.tier === 'enrichment'
      ? lang === 'ar'
        ? 'تعمّق اختياري'
        : 'Optional Enrichment'
      : block.tier === 'practice'
        ? lang === 'ar'
          ? 'تطبيق عملي'
          : 'Hands-on Practice'
        : block.tier === 'reference'
          ? lang === 'ar'
            ? 'مرجع'
            : 'Reference'
          : lang === 'ar'
            ? 'أساس جوهري'
            : 'Core Foundation';

  const effectiveScope = block.environmentScope ?? lesson.environmentScope;

  const scopeLabel =
    effectiveScope === 'host_command_reference'
      ? lang === 'ar'
        ? 'مرجع أوامر للجهاز الحقيقي (Host CLI)'
        : 'Host CLI Reference (real Linux / Windows / WSL2)'
      : effectiveScope === 'simulated'
        ? lang === 'ar'
          ? 'بيئة محاكاة آمنة داخل المتصفح'
          : 'Simulated In-Browser Sandbox'
        : effectiveScope === 'mixed'
          ? lang === 'ar'
            ? 'محاكاة تفاعلية + مرجع تشغيل فعلي'
            : 'Interactive Sandbox + Real Host Reference'
          : null;

  const isEnrichment = block.tier === 'enrichment';
  const useTwoZoneSplit = workbenchSplit && WORKBENCH_SPLIT_BLOCK_TYPES.has(block.type) && (!isEnrichment || enrichmentOpen);

  const renderCrossOsTip = () => {
    if (!block.crossOsTip) return null;
    return (
      <div
        className="mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs sm:text-sm"
        style={{
          backgroundColor: 'var(--color-surface-2)',
          borderColor: 'var(--color-border-strong)',
        }}
      >
        <ArrowLeftRight className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
        <div className="min-w-0">
          <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'جسر Linux ↔ Windows: ' : 'Linux ↔ Windows Bridge: '}
          </span>
          <span style={{ color: 'var(--color-text-secondary)' }}>{block.crossOsTip[lang]}</span>
        </div>
      </div>
    );
  };

  const renderInteractiveStage = () => (
    <>
      {/* Code Trace */}
      {block.type === 'code_trace' && block.codeTraceConfig && (
        <CodeTraceBlock
          language={block.codeTraceConfig.language}
          steps={block.codeTraceConfig.steps}
          summary={block.codeTraceConfig.summary}
          lang={lang}
          completed={isCompleted}
          onComplete={() => onMarkBlockCompleted(block.id)}
        />
      )}

      {/* Interactive Visualization */}
      {block.type === 'interactive_viz' && block.interactiveVizConfig && (
        <InteractiveVisualizationBlock
          vizId={block.interactiveVizConfig.vizId}
          goal={block.interactiveVizConfig.goal}
          lang={lang}
          completed={isCompleted}
          onComplete={() => onMarkBlockCompleted(block.id)}
        />
      )}

      {/* Prediction */}
      {block.type === 'prediction' && block.predictionConfig && (
        <PredictionBlock
          key={block.id}
          config={block.predictionConfig}
          lang={lang}
          onCorrect={() => onMarkBlockCompleted(block.id)}
        />
      )}

      {/* Terminal Simulator */}
      {block.type === 'terminal_sim' && block.terminalConfig && (
        <SimulatedTerminal
          lang={lang}
          exercise={linkedExercise}
          goal={block.terminalConfig.goal}
          requiredFiles={block.terminalConfig.requiredFiles}
          hints={block.terminalConfig.hints}
          alreadyCompleted={
            linkedExercise ? completedExercises.includes(linkedExercise.id) : isCompleted
          }
          compact
          onGoalComplete={() => {
            onMarkBlockCompleted(block.id);
            if (linkedExercise) {
              onMarkExerciseCompleted(linkedExercise.id);
            }
          }}
        />
      )}
    </>
  );

  return (
    <div className="min-w-0">
      {/* Zero-Pill Header Metadata */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2" style={{ color: 'var(--color-text-muted)' }}>
          <span
            className="font-semibold"
            style={{ color: 'var(--color-accent-text)' }}
          >
            {({
              concept: lang === 'ar' ? 'مفهوم هندسي' : 'Concept',
              outcomes: lang === 'ar' ? 'مخرجات التعلّم' : 'Learning Outcomes',
              code: lang === 'ar' ? 'كود مشروح' : 'Annotated Code',
              diagram: lang === 'ar' ? 'مخطط معماري' : 'Architecture Diagram',
              worked_example: lang === 'ar' ? 'مثال محلول' : 'Worked Example',
              interactive_viz: lang === 'ar' ? 'محاكاة تفاعلية' : 'Interactive Lab',
              predict: lang === 'ar' ? 'توقّع المخرجات' : 'Predict Output',
              terminal_sim: lang === 'ar' ? 'مختبر طرفية' : 'Terminal Lab',
              flashcards: lang === 'ar' ? 'بطاقات تثبيت' : 'Flashcards',
              misconceptions: lang === 'ar' ? 'أخطاء شائعة' : 'Common Pitfalls',
              quiz: lang === 'ar' ? 'نقطة تحقق' : 'Checkpoint Quiz',
              reflection: lang === 'ar' ? 'تأمل هندسي' : 'Engineering Reflection',
              callout: lang === 'ar' ? 'ملاحظة هندسية' : 'Engineering Note',
              project_bridge: lang === 'ar' ? 'جسر المشروع' : 'Project Bridge',
            } as Record<string, string>)[block.type] ?? block.type}
          </span>
          <span aria-hidden="true">·</span>
          <span
            className="font-medium"
            style={{ color: isEnrichment ? 'var(--color-info)' : 'var(--color-text-secondary)' }}
          >
            {tierLabel}
          </span>
          {scopeLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{scopeLabel}</span>
            </>
          )}
        </div>

        {isCompleted ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            {lang === 'ar' ? 'مكتمل بدليل' : 'Completed'}
          </span>
        ) : (
          INTERACTIVE_BLOCK_TYPES.has(block.type) &&
          !isEnrichment && (
            <span className="text-xs font-medium" style={{ color: 'var(--color-warning)' }}>
              {lang === 'ar' ? 'يتطلب إكمال التفاعل لتسجيل التقدم' : 'Complete interaction to record evidence'}
            </span>
          )
        )}
      </div>

      {/* Collapsible toggle for optional enrichment */}
      {isEnrichment && (
        <div className="mb-3">
          <button
            type="button"
            aria-expanded={enrichmentOpen}
            onClick={() => setEnrichmentOpen((o) => !o)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-info)',
            }}
          >
            {enrichmentOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            <span>
              {enrichmentOpen
                ? lang === 'ar'
                  ? 'إخفاء التعمّق الاختياري'
                  : 'Hide Optional Deep Dive'
                : lang === 'ar'
                  ? 'عرض التعمّق الاختياري (لا يعيق إتمام الدرس)'
                  : 'Expand Optional Deep Dive (never blocks completion)'}
            </span>
          </button>
        </div>
      )}

      {useTwoZoneSplit ? (
        /* Two-Zone Desktop Workbench Split: Guidance Deck (5 cols) + Interactive Stage (7 cols) */
        <div className="grid items-start gap-6 lg:grid-cols-12" data-testid="workbench-split-layout">
          <div className="min-w-0 space-y-3 lg:col-span-5">
            <h2 className="text-xl font-bold sm:text-2xl" style={{ color: 'var(--color-text-primary)' }}>
              {block.title[lang]}
            </h2>
            {block.body && (
              <p className="text-sm leading-relaxed sm:text-base" style={{ color: 'var(--color-text-secondary)' }}>
                {block.body[lang]}
              </p>
            )}
            {linkedExercise && block.type === 'terminal_sim' && (
              <div
                className="rounded-xl border p-4 text-xs sm:text-sm"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
              >
                <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'خطوات التنفيذ المطلوبة:' : 'Step-by-step instructions:'}
                </p>
                <ol className="mt-2 list-inside list-decimal space-y-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                  {linkedExercise.instructions.map((step, i) => (
                    <li key={i}>{step[lang]}</li>
                  ))}
                </ol>
              </div>
            )}
            {renderCrossOsTip()}
          </div>

          <div className="min-w-0 lg:col-span-7">{renderInteractiveStage()}</div>
        </div>
      ) : (
        <>
          <h2 className="text-xl font-bold sm:text-2xl" style={{ color: 'var(--color-text-primary)' }}>
            {block.title[lang]}
          </h2>

          {(!isEnrichment || enrichmentOpen) && (
            <>
              {block.body && (
                <p className="mt-3 max-w-[68ch] text-base leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  {block.body[lang]}
                </p>
              )}

              {/* Outcome list */}
              {block.type === 'outcome' && block.items && (
                <ul className="mt-4 space-y-2.5">
                  {block.items.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl border p-3.5 text-sm"
                      style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
                      <span style={{ color: 'var(--color-text-primary)' }}>{item[lang]}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Diagram */}
              {block.type === 'diagram' && block.diagramId && (
                <div className="mt-5">
                  <ConceptDiagram id={block.diagramId} lang={lang} />
                </div>
              )}

              {/* Code Block */}
              {block.type === 'code' && block.code && (
                <div
                  className="ltr-isolate mt-5 overflow-hidden rounded-xl border"
                  style={{ backgroundColor: '#0A0D12', borderColor: 'var(--color-border-strong)' }}
                >
                  <div
                    className="flex items-center justify-between border-b px-4 py-2 text-xs"
                    style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                  >
                    <span className="font-mono font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                      {block.language ?? 'bash'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(block.code!)}
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {copied ? <Check className="h-3.5 w-3.5" style={{ color: 'var(--color-success)' }} /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#E2E8F0] sm:text-sm">
                    <code>{block.code}</code>
                  </pre>
                </div>
              )}

              {/* Interactive stage when not split */}
              {WORKBENCH_SPLIT_BLOCK_TYPES.has(block.type) && (
                <div className="mt-5">{renderInteractiveStage()}</div>
              )}

              {/* Callout */}
              {block.type === 'callout' && (
                <div
                  className="mt-4 flex items-start gap-3 rounded-xl border p-4"
                  style={{
                    backgroundColor: block.calloutTone === 'warning' ? 'var(--color-warning-bg)' : 'var(--color-info-bg)',
                    borderColor: 'var(--color-border-strong)',
                  }}
                >
                  {block.calloutTone === 'warning' ? (
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-warning)' }} />
                  ) : (
                    <Info className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-info)' }} />
                  )}
                  <span className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    {block.body
                      ? block.body[lang]
                      : lang === 'ar'
                        ? 'تحقق دائماً من الإعدادات قبل التنفيذ.'
                        : 'Always verify configuration before execution.'}
                  </span>
                </div>
              )}

              {/* Instructor Note */}
              {block.type === 'instructor_note' && block.instructorNoteConfig && (
                <div
                  className="mt-4 space-y-2.5 rounded-xl border p-4 text-xs sm:text-sm"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)' }}
                >
                  <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--color-accent-text)' }}>
                    <GraduationCap className="h-4 w-4" />
                    <span>{lang === 'ar' ? 'توجيه الأستاذ الهندسي' : 'Instructor Guidance'}</span>
                  </div>
                  <p style={{ color: 'var(--color-text-primary)' }}>
                    <strong>{lang === 'ar' ? 'الهدف البيداغوجي: ' : 'Pedagogical goal: '}</strong>
                    {block.instructorNoteConfig.pedagogyGoal[lang]}
                  </p>
                  <p style={{ color: 'var(--color-text-secondary)' }}>
                    <strong>{lang === 'ar' ? 'إيقاع التعلم: ' : 'Pacing tip: '}</strong>
                    {block.instructorNoteConfig.pacingTip[lang]}
                  </p>
                  <p style={{ color: 'var(--color-warning)' }}>
                    <strong>{lang === 'ar' ? 'تعثر شائع: ' : 'Common stumble: '}</strong>
                    {block.instructorNoteConfig.commonStumble[lang]}
                  </p>
                </div>
              )}

              {/* Misconceptions */}
              {block.type === 'misconceptions' && block.misconceptions && (
                <div className="mt-4 space-y-3">
                  {block.misconceptions.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border p-4"
                      style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                    >
                      <div className="flex items-start gap-2 text-xs font-semibold sm:text-sm" style={{ color: 'var(--color-error)' }}>
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          {lang === 'ar' ? 'الخطأ الشائع: ' : 'Common Mistake: '}
                          {item.mistake[lang]}
                        </span>
                      </div>
                      <div className="mt-2 flex items-start gap-2 text-xs sm:text-sm" style={{ color: 'var(--color-success)' }}>
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        <span style={{ color: 'var(--color-text-primary)' }}>
                          <strong style={{ color: 'var(--color-success)' }}>
                            {lang === 'ar' ? 'الصحيح هندسياً: ' : 'Correction: '}
                          </strong>
                          {item.correction[lang]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Flashcards */}
              {block.type === 'flashcards' && block.flashcards && (
                <FlashcardsBlock
                  cards={block.flashcards}
                  lang={lang}
                  completed={isCompleted}
                  onComplete={() => onMarkBlockCompleted(block.id)}
                />
              )}

              {/* Quiz & Matching Checkpoints */}
              {(block.type === 'quiz' || block.type === 'matching') && linkedQuestion && (
                <div className="mt-5">
                  <QuizCheckpoint
                    key={linkedQuestion.id}
                    question={linkedQuestion}
                    lang={lang}
                    onAnswered={(c) => {
                      if (c === 'correct' || (linkedQuestion.type === 'short_answer' && c !== 'incorrect')) {
                        onMarkBlockCompleted(block.id);
                      }
                    }}
                  />
                </div>
              )}

              {/* Reflection */}
              {block.type === 'reflection' && (
                <div className="mt-5 space-y-3">
                  <textarea
                    rows={3}
                    value={reflectionText}
                    onChange={(e) => onReflectionChange(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'اكتب خلاصتك الهندسية هنا (4 أحرف على الأقل)...'
                        : 'Write your engineering reflection here (min 4 chars)...'
                    }
                    className="w-full rounded-xl border p-3.5 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={reflectionText.trim().length < 4}
                      onClick={() => {
                        onSaveReflection();
                        onMarkBlockCompleted(block.id);
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-xl px-6 text-sm font-bold whitespace-nowrap disabled:opacity-45"
                      style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
                    >
                      {lang === 'ar' ? 'حفظ التأمل محلياً' : 'Save Reflection Locally'}
                    </button>
                    {reflectionSaved && (
                      <span className="text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
                        {lang === 'ar' ? 'تم الحفظ في المتصفح' : 'Saved locally'}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Project Link */}
              {block.type === 'project_link' && block.projectLinkConfig && (
                <div
                  className="mt-4 space-y-3 rounded-xl border p-4"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                >
                  <div className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    <FolderKanban className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
                    <p>{block.projectLinkConfig.rationale[lang]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkBlockCompleted(block.id);
                      onNavigate(`/projects/${block.projectLinkConfig!.projectSlug}`);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-5 text-xs font-semibold whitespace-nowrap sm:text-sm"
                    style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}
                  >
                    <FolderKanban className="h-4 w-4" />
                    <span>{lang === 'ar' ? 'عرض محطة المشروع المرتبطة' : 'Open Linked Project Milestone'}</span>
                  </button>
                </div>
              )}

              {/* Project Checkpoint */}
              {block.type === 'project_checkpoint' && block.projectCheckpointConfig && (
                <div
                  className="mt-4 space-y-3 rounded-xl border p-4"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)' }}
                >
                  <div className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    <Flag className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
                    <div className="space-y-1">
                      <span className="ltr-isolate font-mono text-xs font-bold" style={{ color: 'var(--color-accent-text)' }}>
                        {block.projectCheckpointConfig.milestoneId}
                      </span>
                      <p>{block.projectCheckpointConfig.summary[lang]}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkBlockCompleted(block.id);
                      onNavigate(`/projects/${block.projectCheckpointConfig!.projectSlug}`);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-5 text-xs font-semibold whitespace-nowrap sm:text-sm"
                    style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}
                  >
                    <FolderKanban className="h-4 w-4" />
                    <span>{lang === 'ar' ? 'تحقق من جاهزية المحطة في مساحة المشروع' : 'Verify Checkpoint in Project Workspace'}</span>
                  </button>
                </div>
              )}

              {/* Source & Primary Docs References */}
              {block.type === 'source' && (
                <div
                  className="mt-4 space-y-4 rounded-xl border p-4 text-xs sm:text-sm"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                >
                  <p style={{ color: 'var(--color-text-secondary)' }}>{lesson.sourceRef[lang]}</p>

                  {lesson.references && lesson.references.length > 0 && (
                    <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--color-border)' }}>
                      <p className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                        {lang === 'ar' ? 'المصادر التقنية الأولية المعتمدة:' : 'Verified Primary Technical References:'}
                      </p>
                      <ul className="space-y-1.5 text-xs">
                        {lesson.references.map((ref, idx) => (
                          <li key={idx} className="flex flex-wrap items-center gap-2">
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold underline"
                              style={{ color: 'var(--color-accent-text)' }}
                            >
                              <span>{ref.title[lang]}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                            {ref.publisher && (
                              <span style={{ color: 'var(--color-text-muted)' }}>({ref.publisher})</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 pt-1">
                    {lesson.nextLessonSlug && (
                      <button
                        type="button"
                        onClick={() => {
                          onMarkBlockCompleted(block.id);
                          onNavigate(`/lesson/${lesson.nextLessonSlug}`);
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold whitespace-nowrap sm:text-sm"
                        style={{
                          backgroundColor: 'var(--color-action-primary)',
                          color: 'var(--color-action-primary-fg)',
                        }}
                      >
                        <BookOpen className="h-4 w-4" />
                        <span>{lang === 'ar' ? 'الانتقال إلى الدرس التالي' : 'Continue to Next Lesson'}</span>
                      </button>
                    )}
                    {lesson.nextLabSlug && (
                      <button
                        type="button"
                        onClick={() => {
                          onMarkBlockCompleted(block.id);
                          onNavigate(`/lab/${lesson.nextLabSlug}`);
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-5 text-xs font-semibold whitespace-nowrap sm:text-sm"
                        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}
                      >
                        <Terminal className="h-4 w-4" />
                        <span>{lang === 'ar' ? 'الانتقال إلى المختبر الكامل' : 'Open Full Lab'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onNavigate('/projects/linux-ai-service-scaffold')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-5 text-xs font-semibold whitespace-nowrap sm:text-sm"
                      style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}
                    >
                      <FolderKanban className="h-4 w-4" />
                      <span>{lang === 'ar' ? 'مشروع AIB-100' : 'AIB-100 Project'}</span>
                    </button>
                  </div>
                </div>
              )}

              {renderCrossOsTip()}
            </>
          )}
        </>
      )}
    </div>
  );
};
