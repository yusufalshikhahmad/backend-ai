import React, { useState, useEffect } from 'react';
import { X, Award, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import {
  AIB100_DIAGNOSTIC_PASS_THRESHOLD,
  AIB100_DIAGNOSTIC_QUESTIONS,
  evaluateDiagnosticAnswers,
  getDiagnosticOptions,
  getDiagnosticPrompt,
} from '../engine/diagnosticEngine';

interface DiagnosticPlacementModalProps {
  open: boolean;
  onClose: () => void;
}

export const DiagnosticPlacementModal: React.FC<DiagnosticPlacementModalProps> = ({ open, onClose }) => {
  const { lang, osProfile, saveDiagnosticResult, navigate } = useAcademy();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const answeredCount = Object.keys(answers).length;
  const evaluation = submitted ? evaluateDiagnosticAnswers(answers) : null;

  const handleSubmit = () => {
    const res = evaluateDiagnosticAnswers(answers);
    setSubmitted(true);
    saveDiagnosticResult({
      courseCode: 'AIB-100',
      score: res.score,
      total: res.total,
      passed: res.passed,
      completedAt: Date.now(),
    });
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(5, 8, 15, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="diagnostic-modal-title"
      data-testid="diagnostic-placement-modal"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 border-b px-5 py-4"
          style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
            <div>
              <h2 id="diagnostic-modal-title" className="text-sm font-bold sm:text-base" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar'
                  ? 'اختبار تحديد المستوى السريع — AIB-100 (بدون تلميحات)'
                  : 'AIB-100 Diagnostic Placement Check (Zero-Hint)'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? `احصل على ${AIB100_DIAGNOSTIC_PASS_THRESHOLD}/6 على الأقل لتجاوز AIB-100 وفتح AIB-101 فوراً.`
                  : `Score at least ${AIB100_DIAGNOSTIC_PASS_THRESHOLD}/6 to test out of AIB-100 and unlock AIB-101 immediately.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {evaluation && (
            <div
              data-testid="diagnostic-result-banner"
              className="rounded-xl border p-4"
              style={{
                backgroundColor: evaluation.passed ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
                borderColor: evaluation.passed ? 'var(--color-success)' : 'var(--color-warning)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold" style={{ color: evaluation.passed ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  {evaluation.passed ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                  <span>
                    {evaluation.passed
                      ? lang === 'ar'
                        ? `ممتاز! اجتزت التقييم (${evaluation.score}/${evaluation.total}) — تم فتح AIB-101`
                        : `Tested Out! (${evaluation.score}/${evaluation.total}) — AIB-101 is now unlocked`
                      : lang === 'ar'
                        ? `النتيجة ${evaluation.score}/${evaluation.total} — نوصي بمراجعة الدروس التأسيسية أولاً`
                        : `Score ${evaluation.score}/${evaluation.total} — Review foundational lessons first`}
                  </span>
                </div>
                {evaluation.passed && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/learn');
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-white"
                    style={{ backgroundColor: '#047857' }}
                  >
                    <span>{lang === 'ar' ? 'الذهاب لخريطة المنهج' : 'Open Curriculum Map'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {AIB100_DIAGNOSTIC_QUESTIONS.map((q, idx) => {
            const prompt = getDiagnosticPrompt(q, osProfile.track);
            const options = getDiagnosticOptions(q, osProfile.track);
            const chosen = answers[q.id];
            const isCorrect = submitted && chosen === q.correctIndex;

            return (
              <div
                key={q.id}
                className="space-y-2.5 rounded-xl border p-4"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
              >
                <div className="text-xs font-bold sm:text-sm" style={{ color: 'var(--color-text-primary)' }}>
                  <span className="ltr-isolate font-mono" style={{ color: 'var(--color-accent-text)' }}>
                    Q{idx + 1}.{' '}
                  </span>
                  {prompt[lang]}
                </div>
                <div className="space-y-1.5">
                  {options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    const showRight = submitted && optIdx === q.correctIndex;
                    const showWrong = submitted && selected && optIdx !== q.correctIndex;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        data-testid={`diag-${q.id}-opt-${optIdx}`}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className="w-full rounded-lg border px-3 py-2.5 text-start text-xs transition-colors"
                        style={{
                          backgroundColor: showRight
                            ? 'var(--color-success-bg)'
                            : showWrong
                              ? 'var(--color-danger-bg)'
                              : selected
                                ? 'var(--color-surface-3)'
                                : 'var(--color-surface-1)',
                          borderColor: showRight
                            ? 'var(--color-success)'
                            : showWrong
                              ? 'var(--color-danger)'
                              : selected
                                ? 'var(--color-accent)'
                                : 'var(--color-border)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {opt[lang]}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: isCorrect ? 'var(--color-success)' : 'var(--color-text-secondary)' }}
                  >
                    {q.explanation[lang]}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3.5"
          style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
        >
          <span className="text-xs tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? `الإجابات المكتملة: ${answeredCount}/${AIB100_DIAGNOSTIC_QUESTIONS.length}`
              : `Answered: ${answeredCount}/${AIB100_DIAGNOSTIC_QUESTIONS.length}`}
          </span>
          <div className="flex items-center gap-2">
            {submitted && (
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[40px] rounded-lg border px-3 text-xs font-semibold"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              >
                {lang === 'ar' ? 'إعادة المحاولة' : 'Retake'}
              </button>
            )}
            {!submitted ? (
              <button
                type="button"
                data-testid="diagnostic-submit-btn"
                disabled={answeredCount < AIB100_DIAGNOSTIC_QUESTIONS.length}
                onClick={handleSubmit}
                className="min-h-[40px] rounded-lg px-4 text-xs font-bold disabled:opacity-45"
                style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
              >
                {lang === 'ar' ? 'تصحيح التقييم' : 'Grade Placement Check'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-lg px-4 text-xs font-bold"
                style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
              >
                {lang === 'ar' ? 'تم' : 'Done'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
