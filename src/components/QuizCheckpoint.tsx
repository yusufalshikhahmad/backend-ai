import React, { useState, useRef, useMemo } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  HelpCircle,
  ClipboardCheck,
  ExternalLink,
  Link2,
} from 'lucide-react';
import { QuizQuestion, Language } from '../types/academy';
import { useAcademy } from '../context/AcademyContext';
import { gradeQuestionAttempt } from '../engine/quizGrader';
import { resolveQuestionForOs } from '../engine/osContentResolver';
import {
  canRevealNextHint,
  getHintTierLabel,
  getNextHintCount,
  getRevealedHints,
} from '../engine/hintEngine';

interface QuizCheckpointProps {
  question: QuizQuestion;
  lang: Language;
  onAnswered?: (correctness: 'correct' | 'partial' | 'incorrect') => void;
}

export const QuizCheckpoint: React.FC<QuizCheckpointProps> = ({ question: rawQuestion, lang, onAnswered }) => {
  const { recordAttempt, learner, osProfile } = useAcademy();
  const question = useMemo(() => resolveQuestionForOs(rawQuestion, osProfile), [rawQuestion, osProfile]);
  const [selectedSingle, setSelectedSingle] = useState<number | null>(null);
  const [selectedMulti, setSelectedMulti] = useState<number[]>([]);
  const [orderIndices, setOrderIndices] = useState<number[]>(() =>
    question.options ? question.options.map((_, i) => i).reverse() : []
  );
  const [matchingAnswers, setMatchingAnswers] = useState<Record<string, string>>({});
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [shortAnswer, setShortAnswer] = useState('');
  const [rubricChecked, setRubricChecked] = useState<number[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [submittedState, setSubmittedState] = useState<'idle' | 'correct' | 'partial' | 'incorrect'>('idle');
  const [attemptCount, setAttemptCount] = useState(0);
  const [dirtySinceSubmit, setDirtySinceSubmit] = useState(true);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Deterministically rotate right-hand matching options so answers do not sit side-by-side in order
  const rightChoices = useMemo(() => {
    const pairs = question.matchingPairs ?? [];
    if (pairs.length <= 1) return pairs;
    return [...pairs.slice(1), pairs[0]];
  }, [question.matchingPairs]);

  const toggleMulti = (idx: number) => {
    setSelectedMulti((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
    setDirtySinceSubmit(true);
    if (submittedState !== 'idle') setSubmittedState('idle');
  };

  const moveOrder = (pos: number, delta: -1 | 1) => {
    const target = pos + delta;
    if (target < 0 || target >= orderIndices.length) return;
    const copy = [...orderIndices];
    const tmp = copy[pos];
    copy[pos] = copy[target];
    copy[target] = tmp;
    setOrderIndices(copy);
    setDirtySinceSubmit(true);
    if (submittedState !== 'idle') setSubmittedState('idle');
  };

  const handleSelectLeft = (leftId: string) => {
    setActiveLeftId((prev) => (prev === leftId ? null : leftId));
  };

  const handleSelectRight = (rightId: string) => {
    if (!activeLeftId) {
      // If nothing active on left, pick the first unmatched left item or toggle off if matched
      const existingEntry = Object.entries(matchingAnswers).find(([, r]) => r === rightId);
      if (existingEntry) {
        const next = { ...matchingAnswers };
        delete next[existingEntry[0]];
        setMatchingAnswers(next);
        setDirtySinceSubmit(true);
        if (submittedState !== 'idle') setSubmittedState('idle');
        return;
      }
      const firstUnmatched = (question.matchingPairs ?? []).find((p) => !matchingAnswers[p.id]);
      if (!firstUnmatched) return;
      setMatchingAnswers((prev) => ({ ...prev, [firstUnmatched.id]: rightId }));
      setDirtySinceSubmit(true);
      if (submittedState !== 'idle') setSubmittedState('idle');
      return;
    }

    setMatchingAnswers((prev) => {
      const next = { ...prev };
      // Ensure 1-to-1 clean assignment by clearing previous left using this rightId
      for (const [k, v] of Object.entries(next)) {
        if (v === rightId) delete next[k];
      }
      next[activeLeftId] = rightId;
      return next;
    });
    setActiveLeftId(null);
    setDirtySinceSubmit(true);
    if (submittedState !== 'idle') setSubmittedState('idle');
  };

  const clearLeftMatch = (leftId: string) => {
    setMatchingAnswers((prev) => {
      const next = { ...prev };
      delete next[leftId];
      return next;
    });
    setDirtySinceSubmit(true);
    if (submittedState !== 'idle') setSubmittedState('idle');
  };

  const canSubmit = () => {
    if (!dirtySinceSubmit && submittedState !== 'idle') return false;
    if (question.type === 'single_choice') return selectedSingle !== null;
    if (question.type === 'multiple_select') return selectedMulti.length > 0;
    if (question.type === 'ordering') return orderIndices.length > 0;
    if (question.type === 'matching') {
      const pairs = question.matchingPairs ?? [];
      return pairs.length > 0 && pairs.every((p) => Boolean(matchingAnswers[p.id]));
    }
    if (question.type === 'short_answer') return shortAnswer.trim().length >= 8;
    return false;
  };

  const handleSubmit = () => {
    if (!canSubmit()) return;

    const { correctness, assessmentMode } = gradeQuestionAttempt(question, {
      selectedSingle,
      selectedMulti,
      orderIndices,
      matchingAnswers,
      rubricChecked,
    });

    setAttemptCount((c) => c + 1);
    setSubmittedState(correctness);
    setDirtySinceSubmit(false);
    recordAttempt(question.id, correctness, hintsUsed, assessmentMode);
    onAnswered?.(correctness);

    setTimeout(() => {
      feedbackRef.current?.focus();
    }, 30);
  };

  const handleReset = () => {
    setSubmittedState('idle');
    setSelectedSingle(null);
    setSelectedMulti([]);
    setMatchingAnswers({});
    setActiveLeftId(null);
    setRubricChecked([]);
    setShortAnswer('');
    setHintsUsed(0);
    setAttemptCount(0);
    setDirtySinceSubmit(true);
    if (question.options) {
      setOrderIndices(question.options.map((_, i) => i).reverse());
    }
  };

  const revealHint = () => {
    setHintsUsed((h) => getNextHintCount(h, question.hints.length));
  };

  const isSelfRubric = question.type === 'short_answer';
  const revealedHints = getRevealedHints(question.hints, hintsUsed);
  const existingAttempt = learner.attempts[question.id];

  return (
    <div
      className="rounded-2xl border p-5 sm:p-6"
      style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
    >
      {/* Clean Unboxed Metadata Row (Zero-Pill) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
            {question.courseCode}
          </span>
          <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
          <span className="font-medium capitalize" style={{ color: 'var(--color-text-secondary)' }}>
            {question.difficulty}
          </span>
          {question.type === 'matching' && (
            <>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                <Link2 className="h-3.5 w-3.5" />
                {lang === 'ar' ? 'مطابقة المفاهيم' : 'Matching'}
              </span>
            </>
          )}
          {isSelfRubric && (
            <>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--color-info)' }}>
                <ClipboardCheck className="h-3.5 w-3.5" />
                {lang === 'ar' ? 'تقييم ذاتي (ليس تصحيحاً آلياً)' : 'Self-assessment (not auto-graded)'}
              </span>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2" style={{ color: 'var(--color-text-muted)' }}>
          {existingAttempt && !existingAttempt.isDemo && (
            <span className="ltr-isolate font-mono tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? `المراجعة القادمة: ${existingAttempt.intervalDays}د`
                : `Next review: ${existingAttempt.intervalDays}d`}
            </span>
          )}
          <span>{question.sourceRef}</span>
        </div>
      </div>

      <h3 className="mb-4 text-base font-semibold leading-relaxed sm:text-lg" style={{ color: 'var(--color-text-primary)' }}>
        {question.prompt[lang]}
      </h3>

      {/* Single Choice */}
      {question.type === 'single_choice' && question.options && (
        <div
          className="space-y-2.5"
          role="radiogroup"
          aria-label={question.prompt[lang]}
          onKeyDown={(e) => {
            const opts = question.options!;
            const activeIdx = radioRefs.current.findIndex((el) => el === document.activeElement);
            const baseIdx = activeIdx >= 0 ? activeIdx : selectedSingle;
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
              e.preventDefault();
              const next = baseIdx === null ? 0 : (baseIdx + 1) % opts.length;
              setSelectedSingle(next);
              setDirtySinceSubmit(true);
              if (submittedState !== 'idle') setSubmittedState('idle');
              radioRefs.current[next]?.focus();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
              e.preventDefault();
              const prev = baseIdx === null ? opts.length - 1 : (baseIdx - 1 + opts.length) % opts.length;
              setSelectedSingle(prev);
              setDirtySinceSubmit(true);
              if (submittedState !== 'idle') setSubmittedState('idle');
              radioRefs.current[prev]?.focus();
            }
          }}
        >
          {question.options.map((opt, idx) => {
            const selected = selectedSingle === idx;
            return (
              <button
                key={idx}
                ref={(el) => {
                  radioRefs.current[idx] = el;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setSelectedSingle(idx);
                  setDirtySinceSubmit(true);
                  if (submittedState !== 'idle') setSubmittedState('idle');
                }}
                className="flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                  borderColor: selected ? 'var(--color-cyan)' : 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold"
                  style={{
                    borderColor: selected ? 'var(--color-cyan)' : 'var(--color-border-strong)',
                    backgroundColor: selected ? 'var(--color-cyan)' : 'transparent',
                    color: selected ? 'var(--color-action-primary-fg)' : 'transparent',
                  }}
                >
                  •
                </span>
                <span className="flex-1">{opt[lang]}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Multiple Select */}
      {question.type === 'multiple_select' && question.options && (
        <div className="space-y-2.5" role="group" aria-label={question.prompt[lang]}>
          {question.options.map((opt, idx) => {
            const selected = selectedMulti.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                role="checkbox"
                aria-checked={selected}
                onClick={() => toggleMulti(idx)}
                className="flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                  borderColor: selected ? 'var(--color-cyan)' : 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs font-bold"
                  style={{
                    borderColor: selected ? 'var(--color-cyan)' : 'var(--color-border-strong)',
                    backgroundColor: selected ? 'var(--color-cyan)' : 'transparent',
                    color: selected ? '#07111D' : 'transparent',
                  }}
                >
                  ✓
                </span>
                <span className="flex-1">{opt[lang]}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Accessible Ordering */}
      {question.type === 'ordering' && question.options && (
        <div className="space-y-2">
          {orderIndices.map((optIdx, pos) => (
            <div
              key={optIdx}
              className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold"
                  style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-accent-text)' }}
                >
                  {pos + 1}
                </span>
                <span className="ltr-isolate font-mono text-xs sm:text-sm" style={{ color: 'var(--color-text-primary)' }}>
                  {question.options![optIdx][lang]}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pos === 0}
                  onClick={() => moveOrder(pos, -1)}
                  aria-label={lang === 'ar' ? `تحريك الخطوة ${pos + 1} للأعلى` : `Move step ${pos + 1} up`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border disabled:opacity-40"
                  style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-1)' }}
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={pos === orderIndices.length - 1}
                  onClick={() => moveOrder(pos, 1)}
                  aria-label={lang === 'ar' ? `تحريك الخطوة ${pos + 1} للأسفل` : `Move step ${pos + 1} down`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border disabled:opacity-40"
                  style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-1)' }}
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Accessible Pair Matching */}
      {question.type === 'matching' && question.matchingPairs && (
        <div className="space-y-3">
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'اختر عنصراً من العمود الأول ثم اضغط على الوصف المطابق له في العمود الثاني لربطهما:'
              : 'Select an item from the first column, then click its corresponding description in the second column to link them:'}
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {/* Left column */}
            <div className="space-y-2">
              {question.matchingPairs.map((pair, idx) => {
                const isActive = activeLeftId === pair.id;
                const linkedRightId = matchingAnswers[pair.id];
                const linkedPair = linkedRightId
                  ? question.matchingPairs!.find((p) => p.id === linkedRightId)
                  : undefined;
                return (
                  <div key={pair.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => handleSelectLeft(pair.id)}
                      aria-pressed={isActive}
                      className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-start text-xs sm:text-sm"
                      style={{
                        backgroundColor: isActive ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                        borderColor: isActive
                          ? 'var(--color-cyan)'
                          : linkedPair
                            ? 'var(--color-blue)'
                            : 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="ltr-isolate flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold"
                          style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-cyan)' }}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-semibold">{pair.left[lang]}</span>
                      </span>
                      {linkedPair && (
                        <span className="text-[11px] font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                          {lang === 'ar' ? 'مربوط' : 'Linked'}
                        </span>
                      )}
                    </button>
                    {linkedPair && (
                      <div className="flex items-center justify-between gap-2 rounded-lg px-3 py-1 text-[11px]" style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-text-secondary)' }}>
                        <span className="truncate">→ {linkedPair.right[lang]}</span>
                        <button
                          type="button"
                          onClick={() => clearLeftMatch(pair.id)}
                          className="shrink-0 underline"
                          style={{ color: 'var(--color-warning)' }}
                        >
                          {lang === 'ar' ? 'فك' : 'Unlink'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right column */}
            <div className="space-y-2">
              {rightChoices.map((rightPair) => {
                const matchedLeftIndex = question.matchingPairs!.findIndex(
                  (p) => matchingAnswers[p.id] === rightPair.id
                );
                const isUsed = matchedLeftIndex >= 0;
                return (
                  <button
                    key={rightPair.id}
                    type="button"
                    onClick={() => handleSelectRight(rightPair.id)}
                    className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-start text-xs sm:text-sm"
                    style={{
                      backgroundColor: isUsed ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                      borderColor: activeLeftId
                        ? 'var(--color-cyan)'
                        : isUsed
                          ? 'var(--color-blue)'
                          : 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <span className="flex-1">{rightPair.right[lang]}</span>
                    {isUsed && (
                      <span
                        className="ltr-isolate shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] font-bold"
                        style={{ backgroundColor: 'var(--color-surface-1)', color: 'var(--color-cyan)' }}
                      >
                        #{matchedLeftIndex + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Short Answer + Honest Self-Assessment Rubric */}
      {question.type === 'short_answer' && (
        <div className="space-y-4">
          <div
            className="rounded-xl border px-3.5 py-2.5 text-xs"
            style={{ backgroundColor: 'var(--color-info-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
          >
            {lang === 'ar'
              ? 'ملاحظة شفافية: هذا السؤال يعتمد على تقييمك الذاتي أمام المعيار، ولا يقوم النظام بتصحيح النص تلقائياً بالذكاء الاصطناعي في هذه النسخة.'
              : 'Transparency note: This question uses self-assessment against a rubric—your written text is not automatically graded by AI in this prototype.'}
          </div>
          <textarea
            rows={3}
            value={shortAnswer}
            onChange={(e) => {
              setShortAnswer(e.target.value);
              setDirtySinceSubmit(true);
            }}
            placeholder={lang === 'ar' ? 'اكتب إجابتك الهندسية باختصار (8 أحرف على الأقل)...' : 'Write your engineering explanation (at least 8 characters)...'}
            className="w-full rounded-xl border p-3.5 text-sm outline-none"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          />
          {question.rubricChecklist && (
            <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? 'معيار التحقق الذاتي (Self-check rubric — غير مُقيّم آلياً):' : 'Self-check rubric (not auto-graded):'}
              </p>
              <div className="space-y-2">
                {question.rubricChecklist.map((item, idx) => {
                  const checked = rubricChecked.includes(idx);
                  return (
                    <label key={idx} className="flex cursor-pointer items-start gap-2.5 text-xs sm:text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setRubricChecked((prev) =>
                            prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                          );
                          setDirtySinceSubmit(true);
                        }}
                        className="mt-1 h-4 w-4"
                      />
                      <span style={{ color: 'var(--color-text-primary)' }}>{item[lang]}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3-Tier Progressive Hints */}
      {revealedHints.length > 0 && (
        <div
          className="mt-4 space-y-2 rounded-xl border p-3.5 text-xs sm:text-sm"
          style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-border)' }}
        >
          {revealedHints.map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-warning)' }} />
              <div className="space-y-0.5">
                <span className="block text-[11px] font-bold" style={{ color: 'var(--color-warning)' }}>
                  {getHintTierLabel(i, lang)}
                </span>
                <span style={{ color: 'var(--color-text-primary)' }}>{item.text[lang]}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canSubmit()}
            onClick={handleSubmit}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full px-6 text-sm font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              backgroundColor: 'var(--color-action-primary)',
              color: 'var(--color-action-primary-fg)',
            }}
          >
            {isSelfRubric
              ? lang === 'ar'
                ? 'تسجيل التقييم الذاتي'
                : 'Save Self-Check'
              : lang === 'ar'
                ? 'تحقق من الإجابة'
                : 'Submit Answer'}
          </button>

          {canRevealNextHint(hintsUsed, question.hints.length, submittedState === 'correct') && (
            <button
              type="button"
              onClick={revealHint}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-warning)',
              }}
            >
              <HelpCircle className="h-4 w-4" />
              <span>{lang === 'ar' ? `تلميح (${hintsUsed}/${question.hints.length})` : `Hint (${hintsUsed}/${question.hints.length})`}</span>
            </button>
          )}
        </div>

        {(submittedState !== 'idle' || hintsUsed > 0) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إعادة ضبط السؤال' : 'Reset Question'}</span>
          </button>
        )}
      </div>

      {/* Feedback Panel (Focus Managed) */}
      {submittedState !== 'idle' && (
        <div
          ref={feedbackRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border p-4 outline-none"
          style={{
            backgroundColor:
              submittedState === 'correct'
                ? 'var(--color-success-bg)'
                : submittedState === 'partial'
                  ? 'var(--color-warning-bg)'
                  : 'var(--color-error-bg)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <div className="flex items-start gap-2.5">
            {submittedState === 'correct' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-success)' }} />
            ) : (
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0"
                style={{ color: submittedState === 'partial' ? 'var(--color-warning)' : 'var(--color-error)' }}
              />
            )}
            <div className="space-y-1.5 text-sm">
              <p
                className="font-bold"
                style={{
                  color:
                    submittedState === 'correct'
                      ? 'var(--color-success)'
                      : submittedState === 'partial'
                        ? 'var(--color-warning)'
                        : 'var(--color-error)',
                }}
              >
                {isSelfRubric
                  ? lang === 'ar'
                    ? 'تم حفظ تقييمك الذاتي — قارن إجابتك بالشرح المرجعي أدناه'
                    : 'Self-assessment logged — compare your response with the reference explanation'
                  : submittedState === 'correct'
                    ? lang === 'ar'
                      ? 'إجابة دقيقة وموفّقة!'
                      : 'Accurate engineering answer!'
                    : submittedState === 'partial'
                      ? lang === 'ar'
                        ? 'صحيح جزئياً — راجع التفاصيل التالية'
                        : 'Partially correct — review the details below'
                      : lang === 'ar'
                        ? 'ليست دقيقة بعد — اقرأ التنبيه المفاهيمي وحاول مجدداً'
                        : 'Not quite right yet — review the misconception note and try again'}
              </p>

              {!isSelfRubric && submittedState !== 'correct' && attemptCount === 1 && (
                <p style={{ color: 'var(--color-text-primary)' }}>{question.misconceptionNote[lang]}</p>
              )}

              {(isSelfRubric || submittedState === 'correct' || attemptCount >= 2) && (
                <p style={{ color: 'var(--color-text-primary)' }}>{question.explanation[lang]}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Primary Technical References (Optional) */}
      {question.references && question.references.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3 text-xs" style={{ borderColor: 'var(--color-border)' }}>
          <span style={{ color: 'var(--color-text-muted)' }}>
            {lang === 'ar' ? 'مرجع موثق:' : 'Reference:'}
          </span>
          {question.references.map((ref, idx) => (
            <a
              key={idx}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline"
              style={{ color: 'var(--color-accent-text)' }}
            >
              <span>{ref.title[lang]}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
