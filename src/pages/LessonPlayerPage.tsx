import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Award,
  ExternalLink,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { LESSONS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';
import { NotFoundState } from '../components/NotFoundState';
import {
  LessonBlockRenderer,
  INTERACTIVE_BLOCK_TYPES,
} from '../components/lesson/LessonBlockRenderer';
import { getLessonMasterySummary } from '../engine/masteryEngine';
import { LessonBlock, LessonMasteryLevel } from '../types/academy';

const MASTERY_LABELS: Record<
  LessonMasteryLevel,
  { ar: string; en: string; color: string; bg: string }
> = {
  not_started: {
    ar: 'لم يبدأ',
    en: 'Not Started',
    color: 'var(--color-text-muted)',
    bg: 'var(--color-surface-2)',
  },
  opened: {
    ar: 'تم الفتح',
    en: 'Opened',
    color: 'var(--color-info)',
    bg: 'var(--color-info-bg)',
  },
  studied: {
    ar: 'قيد الدراسة',
    en: 'Studied',
    color: 'var(--color-accent-text)',
    bg: 'var(--color-surface-3)',
  },
  practiced: {
    ar: 'تم التطبيق العملي',
    en: 'Practiced',
    color: 'var(--color-warning)',
    bg: 'var(--color-warning-bg)',
  },
  completed: {
    ar: 'مكتمل (الأساسيات)',
    en: 'Completed',
    color: 'var(--color-success)',
    bg: 'var(--color-success-bg)',
  },
  mastered: {
    ar: 'متقن بالكامل',
    en: 'Mastered',
    color: 'var(--color-success)',
    bg: 'var(--color-success-bg)',
  },
};

export const LessonPlayerPage: React.FC<{ slug: string }> = ({ slug }) => {
  const {
    lang,
    navigate,
    learner,
    markLessonOpened,
    markBlockCompleted,
    setLastLessonBlock,
    saveReflection,
    markExerciseCompleted,
  } = useAcademy();

  const lesson = LESSONS[slug];
  const [stepIndex, setStepIndex] = useState(() => {
    if (!lesson) return 0;
    return Math.min(lesson.blocks.length - 1, learner.lastVisitedBlockIndex[lesson.slug] ?? 0);
  });
  const [reflectionText, setReflectionText] = useState(() =>
    lesson ? learner.reflections[lesson.slug] ?? '' : ''
  );
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const [showMasteryDetails, setShowMasteryDetails] = useState(false);

  // Sync local state and record lesson opened whenever slug changes
  useEffect(() => {
    if (!lesson) return;
    markLessonOpened(lesson.slug);
    setStepIndex(
      Math.min(lesson.blocks.length - 1, learner.lastVisitedBlockIndex[lesson.slug] ?? 0)
    );
    setReflectionText(learner.reflections[lesson.slug] ?? '');
    setReflectionSaved(false);
  }, [slug]);

  if (!lesson) {
    return (
      <NotFoundState
        lang={lang}
        titleAr="الدرس المطلوب غير موجود"
        titleEn="Lesson Not Found"
        descriptionAr={`لا يوجد درس بالمعرّف "${slug}" في المحتوى المتاح حالياً. يمكنك البدء بدرس AIB-100 أو استعراض خريطة المنهج.`}
        descriptionEn={`No lesson matching "${slug}" exists in the current curriculum content.`}
        primaryCtaPath="/lesson/aib-100-linux-files-terminal"
        primaryCtaAr="افتح درس AIB-100 الأول"
        primaryCtaEn="Open AIB-100 Lesson 1"
      />
    );
  }

  const completedIds = learner.completedBlockIds[lesson.slug] ?? [];
  const currentBlock: LessonBlock = lesson.blocks[stepIndex];
  const mastery = getLessonMasterySummary(lesson, learner, QUIZ_QUESTIONS);
  const masteryMeta = MASTERY_LABELS[mastery.level];

  const goToStep = (idx: number) => {
    // Only non-interactive blocks mark complete when advancing forward; backward jumps never inflate progress.
    if (idx > stepIndex && !INTERACTIVE_BLOCK_TYPES.has(currentBlock.type)) {
      markBlockCompleted(lesson.slug, currentBlock.id);
    }
    setStepIndex(idx);
    setLastLessonBlock(lesson.slug, idx);
  };

  const PrevIcon = lang === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'ar' ? ChevronLeft : ChevronRight;

  const qualityStatus = lesson.qualityStatus ?? (lesson.verifiedSource ? 'approved' : 'draft');

  return (
    <main className="mx-auto max-w-[1160px] space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Breadcrumb, Mastery Tier & Progress Bar */}
      <div
        className="rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => navigate('/learn')}
              className="font-semibold underline"
              style={{ color: 'var(--color-accent-text)' }}
            >
              {lang === 'ar' ? 'المسار' : 'Curriculum'}
            </button>
            <span style={{ color: 'var(--color-text-muted)' }}>/</span>
            <button
              type="button"
              onClick={() => navigate(`/course/${lesson.courseSlug}`)}
              className="ltr-isolate font-mono font-bold underline"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {lesson.courseCode}
            </button>

            {qualityStatus === 'approved' || qualityStatus === 'published' ? (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)' }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {lang === 'ar' ? 'محتوى معتمد' : 'Approved'}
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)' }}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                {lang === 'ar' ? 'مسودة — معاينة أولية' : 'Draft preview'}
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowMasteryDetails((s) => !s)}
              aria-expanded={showMasteryDetails}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold"
              style={{
                backgroundColor: masteryMeta.bg,
                borderColor: 'var(--color-border-strong)',
                color: masteryMeta.color,
              }}
            >
              <Award className="h-3.5 w-3.5" />
              <span>{masteryMeta[lang]}</span>
              {showMasteryDetails ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--color-text-muted)' }}>
            <span>
              {lang === 'ar'
                ? `الخطوة ${stepIndex + 1} من ${lesson.blocks.length}`
                : `Step ${stepIndex + 1} of ${lesson.blocks.length}`}
            </span>
            <span
              className="ltr-isolate font-mono font-semibold"
              style={{ color: 'var(--color-accent-text)' }}
            >
              {mastery.pct}%
            </span>
          </div>
        </div>

        <h1 className="mt-3 text-xl font-bold sm:text-2xl" style={{ color: 'var(--color-text-primary)' }}>
          {lesson.title[lang]}
        </h1>
        <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {lesson.subtitle[lang]}
        </p>

        {/* Prerequisites & References Strip */}
        {(lesson.prerequisites?.length || lesson.references?.length) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {lesson.prerequisites && lesson.prerequisites.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" style={{ color: 'var(--color-cyan)' }} />
                <strong style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'المتطلبات المسبقة:' : 'Prerequisites:'}
                </strong>
                <span>{lesson.prerequisites.map((p) => p[lang]).join(' • ')}</span>
              </div>
            )}
            {lesson.references && lesson.references.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <strong style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'المراجع:' : 'Docs:'}
                </strong>
                {lesson.references.slice(0, 2).map((ref, idx) => (
                  <a
                    key={idx}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                    style={{ color: 'var(--color-accent-text)' }}
                  >
                    <span>{ref.publisher ?? ref.title[lang]}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Expandable Mastery Breakdown */}
        {showMasteryDetails && (
          <div
            className="mt-3 space-y-2 rounded-xl border p-3 text-xs"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
          >
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span style={{ color: 'var(--color-text-muted)' }}>
                  {lang === 'ar' ? 'الخطوات الأساسية' : 'Required Steps'}
                </span>
                <p className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {mastery.requiredBlocksDone} / {mastery.requiredBlocksTotal}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-muted)' }}>
                  {lang === 'ar' ? 'استرجاع مستقل (بدون تلميح)' : 'Independent Recall (0 Hints)'}
                </span>
                <p className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {mastery.independentQuestionsPassed} / {mastery.objectiveQuestionsTotal}
                  {mastery.hintAssistedQuestionsPassed > 0 && (
                    <span className="ms-1 font-sans text-[11px] font-normal" style={{ color: 'var(--color-warning)' }}>
                      ({lang === 'ar' ? `+${mastery.hintAssistedQuestionsPassed} بتلميح` : `+${mastery.hintAssistedQuestionsPassed} hint-assisted`})
                    </span>
                  )}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-muted)' }}>
                  {lang === 'ar' ? 'تمارين المختبر' : 'Lab Exercises'}
                </span>
                <p className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {mastery.linkedExercisesPassed} / {mastery.linkedExercisesTotal}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--color-text-muted)' }}>
                  {lang === 'ar' ? 'التعمّق الاختياري' : 'Optional Enrichment'}
                </span>
                <p className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-info)' }}>
                  {mastery.enrichmentBlocksDone} / {mastery.enrichmentBlocksTotal}{' '}
                  <span className="font-sans font-normal" style={{ color: 'var(--color-text-muted)' }}>
                    ({lang === 'ar' ? 'اختياري' : 'optional'})
                  </span>
                </p>
              </div>
            </div>
            {mastery.regressedQuestionIds.length > 0 && (
              <p className="text-[11px] font-semibold" style={{ color: 'var(--color-warning)' }}>
                {lang === 'ar'
                  ? `تنبيه: تراجعت الإجابة الأخيرة في ${mastery.regressedQuestionIds.length} سؤال بعد محاولة صحيحة سابقة — أعد الحل بدون تلميح لاستعادة الإتقان.`
                  : `Regression detected on ${mastery.regressedQuestionIds.length} checkpoint(s) — re-pass independently without hints to restore Mastery.`}
              </p>
            )}
            <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar'
                ? 'يتطلب مستوى "متقن بالكامل" إتمام الخطوات والتمارين وحل جميع الأسئلة الموضوعية بنسبة 100% دون تلميحات ودون تراجع في آخر محاولة.'
                : 'Mastered requires all required blocks, linked lab exercises, and 100% independent (0-hint) recall without regression.'}
            </p>
          </div>
        )}

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-surface-3)' }}>
          <div className="brand-gradient-bg h-full rounded-full" style={{ width: `${mastery.pct}%` }} />
        </div>
      </div>

      {/* Desktop Two-Column Split: Steps Sidebar + Active Lesson Block */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Step Outline */}
        <aside className="min-w-0 lg:col-span-4">
          <div
            className="rounded-2xl border p-4"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar' ? 'خطوات الدرس' : 'Lesson Outline'}
            </h2>
            <nav aria-label={lang === 'ar' ? 'خطوات الدرس' : 'Lesson steps'} className="space-y-1.5">
              {lesson.blocks.map((blk, idx) => {
                const active = idx === stepIndex;
                const done = completedIds.includes(blk.id);
                const isEnrichment = blk.tier === 'enrichment';
                return (
                  <button
                    key={blk.id}
                    type="button"
                    onClick={() => goToStep(idx)}
                    aria-current={active ? 'step' : undefined}
                    className="flex min-h-[44px] min-w-0 w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-start text-xs font-medium transition-colors sm:text-sm"
                    style={{
                      backgroundColor: active ? 'var(--color-surface-3)' : 'transparent',
                      borderColor: active ? 'var(--color-cyan)' : 'transparent',
                      color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                    }}
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      style={{ color: done ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                    />
                    <span className="flex-1 truncate">
                      {idx + 1}. {blk.title[lang]}
                    </span>
                    {isEnrichment && (
                      <span
                        className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                        style={{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info)' }}
                      >
                        {lang === 'ar' ? 'اختياري' : 'Opt'}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Active Block Workspace */}
        <section className="min-w-0 space-y-5 lg:col-span-8">
          <article
            className="min-w-0 rounded-2xl border p-4 sm:p-7"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
          >
            <LessonBlockRenderer
              key={currentBlock.id}
              lesson={lesson}
              block={currentBlock}
              lang={lang}
              isCompleted={completedIds.includes(currentBlock.id)}
              completedExercises={learner.completedExercises}
              questionsById={QUIZ_QUESTIONS}
              exercisesById={TERMINAL_EXERCISES}
              reflectionText={reflectionText}
              onReflectionChange={(text) => {
                setReflectionText(text);
                setReflectionSaved(false);
              }}
              onSaveReflection={() => {
                saveReflection(lesson.slug, reflectionText);
                setReflectionSaved(true);
              }}
              reflectionSaved={reflectionSaved}
              onMarkBlockCompleted={(blockId) => markBlockCompleted(lesson.slug, blockId)}
              onMarkExerciseCompleted={(exerciseId) => markExerciseCompleted(exerciseId)}
              onNavigate={navigate}
            />

            {/* Step Footer Navigation */}
            <div
              className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => goToStep(stepIndex - 1)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-5 text-sm font-semibold disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <PrevIcon className="h-4 w-4" />
                <span>{lang === 'ar' ? 'السابق' : 'Previous'}</span>
              </button>

              {stepIndex < lesson.blocks.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(stepIndex + 1)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-6 text-sm font-bold"
                  style={{
                    backgroundColor: 'var(--color-action-primary)',
                    color: 'var(--color-action-primary-fg)',
                  }}
                >
                  <span>{lang === 'ar' ? 'التالي' : 'Next Step'}</span>
                  <NextIcon className="h-4 w-4" />
                </button>
              ) : lesson.nextLessonSlug ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!INTERACTIVE_BLOCK_TYPES.has(currentBlock.type)) {
                      markBlockCompleted(lesson.slug, currentBlock.id);
                    }
                    navigate(`/lesson/${lesson.nextLessonSlug}`);
                  }}
                  className="brand-gradient-bg inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-6 text-sm font-bold text-[#07111D]"
                >
                  <span>{lang === 'ar' ? 'الدرس التالي' : 'Next Lesson'}</span>
                  <NextIcon className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!INTERACTIVE_BLOCK_TYPES.has(currentBlock.type)) {
                      markBlockCompleted(lesson.slug, currentBlock.id);
                    }
                    navigate('/projects/linux-ai-service-scaffold');
                  }}
                  className="brand-gradient-bg inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-6 text-sm font-bold text-[#07111D]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{lang === 'ar' ? 'الانتقال لمشروع AIB-100' : 'Proceed to AIB-100 Project'}</span>
                </button>
              )}
            </div>
          </article>
        </section>
      </div>
    </main>
  );
};
