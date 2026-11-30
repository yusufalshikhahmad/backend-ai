import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  Info,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Trash2,
  SlidersHorizontal,
  History,
  ChevronDown,
  ChevronUp,
  Bot,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useAssistant } from '../context/AssistantContext';
import { QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { QuizCheckpoint } from '../components/QuizCheckpoint';
import { getDueReviewAttempts } from '../engine/quizGrader';
import { DEFAULT_REVIEW_CONFIG } from '../engine/reviewEngine';
import { getAttemptFsrsSnapshot } from '../engine/fsrsEngine';

export const ReviewPage: React.FC = () => {
  const { lang, navigate, learner, loadDemoReviewItems, clearDemoReviewItems, updateReviewConfig } = useAcademy();
  const { openAssistantDrawer } = useAssistant();
  const [mode, setMode] = useState<'queue' | 'bank'>('queue');
  const [showSettings, setShowSettings] = useState(false);

  const allQuestionIds = Object.keys(QUIZ_QUESTIONS);
  const attempts = learner.attempts;
  const dueAttempts = getDueReviewAttempts(attempts, Date.now(), learner.reviewConfig);
  const dueIds = dueAttempts.map((a) => a.questionId).filter((id) => id in QUIZ_QUESTIONS);
  const hasDemoItems = Object.values(attempts).some((a) => a.isDemo);

  const [activeQueueId, setActiveQueueId] = useState<string | null>(() => dueIds[0] ?? null);
  const [activeBankId, setActiveBankId] = useState<string>(allQuestionIds[0]);

  useEffect(() => {
    if (dueIds.length === 0) {
      setActiveQueueId(null);
    } else if (!activeQueueId || !dueIds.includes(activeQueueId)) {
      setActiveQueueId(dueIds[0]);
    }
  }, [dueIds.join(','), activeQueueId]);

  return (
    <main className="mx-auto max-w-[1000px] space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'نقاط التحقق والمراجعة المتباعدة' : 'Checkpoints & Spaced Review'}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'فصل واضح بين قائمة المراجعة المستحقة من محاولاتك، وبين بنك الأسئلة التدريبي.'
              : 'Clear separation between your actual due review queue and the sample checkpoint practice bank.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="review-ask-ai-btn"
            onClick={() => openAssistantDrawer({ mode: 'socratic_hint', spoilerLock: true })}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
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
                  تلميح سقراطي (<span className="ltr-isolate">404 Found AI</span>)
                </>
              ) : (
                'Socratic Hint (404 Found AI)'
              )}
            </span>
          </button>

          {/* Mode Tabs: Due Queue vs Sample Question Bank */}
          <div
            className="inline-flex rounded-xl border p-1"
            role="tablist"
            aria-label={lang === 'ar' ? 'أقسام المراجعة' : 'Review sections'}
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'queue'}
              onClick={() => setMode('queue')}
              className="min-h-[44px] rounded-lg px-4 text-xs font-semibold sm:text-sm"
              style={{
                backgroundColor: mode === 'queue' ? 'var(--color-surface-3)' : 'transparent',
                color: mode === 'queue' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              }}
            >
              {lang === 'ar' ? `المستحقة للمراجعة (${dueIds.length})` : `Due Queue (${dueIds.length})`}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'bank'}
              onClick={() => setMode('bank')}
              className="min-h-[44px] rounded-lg px-4 text-xs font-semibold sm:text-sm"
              style={{
                backgroundColor: mode === 'bank' ? 'var(--color-surface-3)' : 'transparent',
                color: mode === 'bank' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              }}
            >
              {lang === 'ar' ? `بنك الأسئلة (${allQuestionIds.length})` : `Sample Bank (${allQuestionIds.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* Transparent Heuristic Note & Configurable Settings Toggle */}
      <div
        className="space-y-3 rounded-2xl border p-4 text-xs sm:text-sm"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-1 items-start gap-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-info)' }} />
            <p style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? `نموذج المراجعة الفعلي (FSRS-4.5 + حدود شفافة): يحسب استقرار الذاكرة (S) وصعوبة المفهوم (D) واحتمالية التذكر اللحظية (R%) مع جدولة قابلة للتخصيص (خطأ = ${learner.reviewConfig.incorrectIntervalDays} يوم، بتلميح = ${learner.reviewConfig.hintAssistedIntervalDays} يوم، نظيف = ${learner.reviewConfig.cleanBaseDays}–${learner.reviewConfig.maxIntervalDays} يوماً).`
                : `FSRS-4.5 Memory Model + Transparent Bounds: computes memory Stability (S), Difficulty (D), and power-law Retrievability (R%) alongside configurable bounds (wrong = ${learner.reviewConfig.incorrectIntervalDays}d, hint-assisted = ${learner.reviewConfig.hintAssistedIntervalDays}d, clean = ${learner.reviewConfig.cleanBaseDays}–${learner.reviewConfig.maxIntervalDays}d).`}
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showSettings}
            onClick={() => setShowSettings((s) => !s)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إعدادات الجدول' : 'Schedule Settings'}</span>
            {showSettings ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showSettings && (
          <div
            className="grid gap-3 border-t pt-3 sm:grid-cols-2 lg:grid-cols-5"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <label className="space-y-1 text-xs">
              <span className="block" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'إجابة خاطئة (أيام)' : 'Incorrect (days)'}
              </span>
              <input
                type="number"
                min={0}
                max={3}
                value={learner.reviewConfig.incorrectIntervalDays}
                onChange={(e) => updateReviewConfig({ incorrectIntervalDays: Number(e.target.value) })}
                className="ltr-isolate min-h-[38px] w-full rounded-lg border px-2.5 font-mono text-xs"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="block" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'بتلميح (أيام)' : 'With hint (days)'}
              </span>
              <input
                type="number"
                min={0}
                max={7}
                value={learner.reviewConfig.hintAssistedIntervalDays}
                onChange={(e) => updateReviewConfig({ hintAssistedIntervalDays: Number(e.target.value) })}
                className="ltr-isolate min-h-[38px] w-full rounded-lg border px-2.5 font-mono text-xs"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="block" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'أساس نظيف (أيام)' : 'Clean base (days)'}
              </span>
              <input
                type="number"
                min={1}
                max={14}
                value={learner.reviewConfig.cleanBaseDays}
                onChange={(e) => updateReviewConfig({ cleanBaseDays: Number(e.target.value) })}
                className="ltr-isolate min-h-[38px] w-full rounded-lg border px-2.5 font-mono text-xs"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="block" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'الحد الأقصى (أيام)' : 'Max cap (days)'}
              </span>
              <input
                type="number"
                min={1}
                max={60}
                value={learner.reviewConfig.maxIntervalDays}
                onChange={(e) => updateReviewConfig({ maxIntervalDays: Number(e.target.value) })}
                className="ltr-isolate min-h-[38px] w-full rounded-lg border px-2.5 font-mono text-xs"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              />
            </label>
            <div className="flex flex-col justify-between gap-2 text-xs">
              <label className="flex cursor-pointer items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  checked={learner.reviewConfig.prioritizeFailed}
                  onChange={(e) => updateReviewConfig({ prioritizeFailed: e.target.checked })}
                  className="h-4 w-4"
                />
                <span style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'تقديم الإجابات الخاطئة' : 'Prioritize failed'}
                </span>
              </label>
              <button
                type="button"
                onClick={() => updateReviewConfig(DEFAULT_REVIEW_CONFIG)}
                className="min-h-[44px] rounded-lg border px-2.5 text-xs font-medium"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
              >
                {lang === 'ar' ? 'استعادة الافتراضي' : 'Reset defaults'}
              </button>
            </div>
          </div>
        )}
      </div>

      {mode === 'queue' ? (
        dueIds.length === 0 ? (
          /* Honest Empty Due Queue State */
          <section
            className="rounded-2xl border p-7 text-center"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
          >
            <CheckCircle2 className="mx-auto h-10 w-10" style={{ color: 'var(--color-success)' }} />
            <h2 className="mt-3 text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {Object.keys(attempts).length === 0
                ? lang === 'ar'
                  ? 'لا توجد مراجعات مستحقة بعد'
                  : 'No review items due yet'
                : lang === 'ar'
                  ? 'أحسنت! أنهيت كل المراجعات المستحقة الآن'
                  : 'All caught up — no reviews due right now!'}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'تُضاف المفاهيم هنا تلقائياً عند وجود محاولات سابقة تحتاج تثبيتاً. يمكنك التدرّب من بنك الأسئلة أو تحميل أمثلة تجريبية (Demo).'
                : 'Items appear here when prior checkpoint attempts fall due. You can practice from the Sample Bank or load clearly-labeled demo items.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setMode('bank')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-bold sm:text-sm"
                style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
              >
                <BookOpen className="h-4 w-4" />
                <span>{lang === 'ar' ? 'جرّب بنك الأسئلة' : 'Practice Sample Bank'}</span>
              </button>
              <button
                type="button"
                onClick={loadDemoReviewItems}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 text-xs font-semibold sm:text-sm"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-accent-text)' }}
              >
                <Sparkles className="h-4 w-4" />
                <span>{lang === 'ar' ? 'تحميل بيانات مراجعة تجريبية (Demo)' : 'Load Demo Review Items'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/lesson/aib-100-linux-files-terminal')}
                className="inline-flex min-h-[44px] items-center rounded-full border px-5 text-xs font-semibold sm:text-sm"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              >
                {lang === 'ar' ? 'الذهاب إلى درس AIB-100' : 'Go to AIB-100 Lesson'}
              </button>
            </div>
          </section>
        ) : (
          <section className="space-y-4">
            <h2 className="sr-only">
              {lang === 'ar' ? 'الأسئلة المستحقة للمراجعة' : 'Due Review Checkpoints'}
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {dueIds.map((qid) => {
                  const q = QUIZ_QUESTIONS[qid];
                  const attempt = attempts[qid];
                  const active = qid === activeQueueId;
                  return (
                    <button
                      key={qid}
                      type="button"
                      onClick={() => setActiveQueueId(qid)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold"
                      style={{
                        backgroundColor: active ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
                        borderColor: active ? 'var(--color-cyan)' : 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" style={{ color: 'var(--color-warning)' }} />
                      <span className="ltr-isolate font-mono">{q.courseCode}</span>
                      {attempt?.isDemo && (
                        <span className="rounded px-1.5 py-0.5 text-[10px]" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-muted)' }}>
                          Demo
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {hasDemoItems && (
                <button
                  type="button"
                  onClick={clearDemoReviewItems}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium"
                  style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'إزالة بيانات Demo' : 'Clear Demo Items'}</span>
                </button>
              )}
            </div>

            {activeQueueId && QUIZ_QUESTIONS[activeQueueId] && (
              <>
                {attempts[activeQueueId] && (() => {
                  const snap = getAttemptFsrsSnapshot(attempts[activeQueueId]);
                  return (
                    <div
                      data-testid="fsrs-telemetry-card"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs"
                      style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold" style={{ color: 'var(--color-accent-text)' }}>
                          FSRS-4.5:{' '}
                        </span>
                        <span style={{ color: 'var(--color-text-secondary)' }}>{snap.dueReason[lang]}</span>
                      </div>
                      <div className="ltr-isolate flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums">
                        <span style={{ color: 'var(--color-text-primary)' }}>S={snap.stability}d</span>
                        <span style={{ color: 'var(--color-text-secondary)' }}>D={snap.difficulty}</span>
                        <span
                          className="font-bold"
                          style={{
                            color:
                              snap.retrievabilityPct >= 85
                                ? 'var(--color-success)'
                                : snap.retrievabilityPct >= 65
                                  ? 'var(--color-warning)'
                                  : 'var(--color-danger)',
                          }}
                        >
                          R={snap.retrievabilityPct}%
                        </span>
                      </div>
                    </div>
                  );
                })()}
                <QuizCheckpoint key={`q-${activeQueueId}`} question={QUIZ_QUESTIONS[activeQueueId]} lang={lang} />
              </>
            )}
          </section>
        )
      ) : (
        /* Sample Question Bank (Separate from Due Queue) */
        <section className="space-y-4">
          <h2 className="sr-only">
            {lang === 'ar' ? 'بنك الأسئلة التدريبي' : 'Sample Checkpoint Practice Bank'}
          </h2>
          <div className="flex flex-wrap gap-2">
            {allQuestionIds.map((qid, idx) => {
              const q = QUIZ_QUESTIONS[qid];
              const attempt = attempts[qid];
              const active = qid === activeBankId;
              return (
                <button
                  key={qid}
                  type="button"
                  onClick={() => setActiveBankId(qid)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold"
                  style={{
                    backgroundColor: active ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
                    borderColor: active ? 'var(--color-cyan)' : 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span className="ltr-isolate font-mono">{q.courseCode}</span>
                  <span>#{idx + 1}</span>
                  {attempt && !attempt.isDemo && (
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px]"
                      style={{
                        backgroundColor: 'var(--color-surface-2)',
                        color: attempt.correctness === 'correct' ? 'var(--color-success)' : 'var(--color-warning)',
                      }}
                    >
                      {attempt.correctness}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <QuizCheckpoint key={`b-${activeBankId}`} question={QUIZ_QUESTIONS[activeBankId]} lang={lang} />
        </section>
      )}

      {/* Recent Attempt History */}
      {learner.attemptHistory.length > 0 && (
        <section
          className="rounded-2xl border p-4 sm:p-5"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
            <History className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
            <span>{lang === 'ar' ? 'سجل المحاولات الأخيرة' : 'Recent Attempt History'}</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start text-xs">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                  <th className="py-2 pe-3 font-semibold">{lang === 'ar' ? 'السؤال' : 'Question'}</th>
                  <th className="py-2 pe-3 font-semibold">{lang === 'ar' ? 'النتيجة' : 'Result'}</th>
                  <th className="py-2 pe-3 font-semibold">{lang === 'ar' ? 'التقييم' : 'Mode'}</th>
                  <th className="py-2 pe-3 font-semibold">{lang === 'ar' ? 'التلميحات' : 'Hints'}</th>
                  <th className="py-2 pe-3 font-semibold">{lang === 'ar' ? 'المراجعة القادمة' : 'Next Interval'}</th>
                </tr>
              </thead>
              <tbody>
                {learner.attemptHistory.slice(0, 8).map((entry) => {
                  const q = QUIZ_QUESTIONS[entry.questionId];
                  return (
                    <tr key={entry.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--color-border)' }}>
                      <td className="ltr-isolate py-2 pe-3 font-mono" style={{ color: 'var(--color-text-primary)' }}>
                        {q ? `${q.courseCode} • ${entry.questionId}` : entry.questionId}
                      </td>
                      <td
                        className="py-2 pe-3 font-semibold"
                        style={{
                          color:
                            entry.correctness === 'correct'
                              ? 'var(--color-success)'
                              : entry.correctness === 'partial'
                                ? 'var(--color-warning)'
                                : 'var(--color-error)',
                        }}
                      >
                        {entry.correctness}
                      </td>
                      <td className="ltr-isolate py-2 pe-3 font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                        {entry.assessmentMode}
                      </td>
                      <td className="ltr-isolate py-2 pe-3 font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                        {entry.hintCount}
                      </td>
                      <td className="ltr-isolate py-2 pe-3 font-mono" style={{ color: 'var(--color-text-muted)' }}>
                        {entry.intervalDays === 0 ? 'due now' : `${entry.intervalDays}d`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
};
