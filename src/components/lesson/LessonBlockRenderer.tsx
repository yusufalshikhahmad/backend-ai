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
} from 'lucide-react';
import {
  BlockType,
  Language,
  Lesson,
  LessonBlock,
  QuizQuestion,
  TerminalExercise,
} from '../../types/academy';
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
}) => {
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

  const linkedExercise = block.terminalConfig?.exerciseId
    ? exercisesById[block.terminalConfig.exerciseId]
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
        : 'Host CLI Reference (run on real Linux/WSL2)'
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

  return (
    <div className="min-w-0">
      {/* Header Metadata */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="ltr-isolate rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold uppercase"
            style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-accent-text)' }}
          >
            {block.type}
          </span>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{
              backgroundColor: isEnrichment ? 'var(--color-info-bg)' : 'var(--color-surface-2)',
              color: isEnrichment ? 'var(--color-info)' : 'var(--color-text-secondary)',
            }}
          >
            {tierLabel}
          </span>
          {scopeLabel && (
            <span
              className="rounded-full border px-2.5 py-0.5 text-[11px]"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-muted)',
              }}
            >
              {scopeLabel}
            </span>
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
            <span className="text-xs" style={{ color: 'var(--color-warning)' }}>
              {lang === 'ar' ? 'يتطلب إكمال التفاعل لتسجيل التقدم' : 'Complete interaction to record evidence'}
            </span>
          )
        )}
      </div>

      <h2 className="text-xl font-bold sm:text-2xl" style={{ color: 'var(--color-text-primary)' }}>
        {block.title[lang]}
      </h2>

      {/* Collapsible toggle for optional enrichment */}
      {isEnrichment && (
        <div className="mt-3">
          <button
            type="button"
            aria-expanded={enrichmentOpen}
            onClick={() => setEnrichmentOpen((o) => !o)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold"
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

      {(!isEnrichment || enrichmentOpen) && (
        <>
          {block.body && (
            <p className="mt-3 max-w-[680px] text-base leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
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
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-cyan)' }} />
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
              className="ltr-isolate mt-5 overflow-hidden rounded-2xl border"
              style={{ backgroundColor: '#090B10', borderColor: 'var(--color-border)' }}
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
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#42C98A]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#E2E8F0] sm:text-sm">
                <code>{block.code}</code>
              </pre>
            </div>
          )}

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

          {/* Prediction */}
          {block.type === 'prediction' && block.predictionConfig && (
            <PredictionBlock
              key={block.id}
              config={block.predictionConfig}
              lang={lang}
              onCorrect={() => onMarkBlockCompleted(block.id)}
            />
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

          {/* Terminal Simulator */}
          {block.type === 'terminal_sim' && block.terminalConfig && (
            <div className="mt-5">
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
            </div>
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
                  className="inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-bold disabled:opacity-45"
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
                <FolderKanban className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-violet)' }} />
                <p>{block.projectLinkConfig.rationale[lang]}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onMarkBlockCompleted(block.id);
                  onNavigate(`/projects/${block.projectLinkConfig!.projectSlug}`);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border px-5 text-xs font-semibold sm:text-sm"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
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
                <Flag className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-cyan)' }} />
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
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border px-5 text-xs font-semibold sm:text-sm"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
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
                    className="brand-gradient-bg inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-bold text-[#07111D] sm:text-sm"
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
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 text-xs font-semibold sm:text-sm"
                    style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                  >
                    <Terminal className="h-4 w-4" />
                    <span>{lang === 'ar' ? 'الانتقال إلى المختبر الكامل' : 'Open Full Lab'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('/projects/linux-ai-service-scaffold')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 text-xs font-semibold sm:text-sm"
                  style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                >
                  <FolderKanban className="h-4 w-4" />
                  <span>{lang === 'ar' ? 'مشروع AIB-100' : 'AIB-100 Project'}</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
