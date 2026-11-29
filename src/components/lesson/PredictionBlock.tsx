import React, { useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Language, LessonBlock } from '../../types/academy';

interface PredictionBlockProps {
  config: NonNullable<LessonBlock['predictionConfig']>;
  lang: Language;
  onCorrect: () => void;
}

export const PredictionBlock: React.FC<PredictionBlockProps> = ({ config, lang, onCorrect }) => {
  const [choice, setChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div className="mt-5 space-y-4">
      <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        {config.prompt[lang]}
      </p>
      <pre
        className="ltr-isolate overflow-x-auto rounded-xl border p-4 font-mono text-xs text-[#E2E8F0] sm:text-sm"
        style={{ backgroundColor: '#090B10', borderColor: 'var(--color-border)' }}
      >
        {config.snippet}
      </pre>

      <div
        className="space-y-2"
        role="radiogroup"
        aria-label={config.prompt[lang]}
        onKeyDown={(e) => {
          const opts = config.options;
          const activeIdx = radioRefs.current.findIndex((el) => el === document.activeElement);
          const baseIdx = activeIdx >= 0 ? activeIdx : choice;
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            const next = baseIdx === null ? 0 : (baseIdx + 1) % opts.length;
            setChoice(next);
            setSubmitted(false);
            radioRefs.current[next]?.focus();
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const prev = baseIdx === null ? opts.length - 1 : (baseIdx - 1 + opts.length) % opts.length;
            setChoice(prev);
            setSubmitted(false);
            radioRefs.current[prev]?.focus();
          }
        }}
      >
        {config.options.map((opt, idx) => {
          const selected = choice === idx;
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
                setChoice(idx);
                setSubmitted(false);
              }}
              className="flex min-h-[44px] w-full items-center rounded-xl border px-4 py-2.5 text-start font-mono text-xs sm:text-sm"
              style={{
                backgroundColor: selected ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                borderColor: selected ? 'var(--color-cyan)' : 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <span className="ltr-isolate">{opt[lang]}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={choice === null}
        onClick={() => {
          setSubmitted(true);
          if (choice === config.correctIndex) {
            onCorrect();
          }
        }}
        className="inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-bold disabled:opacity-45"
        style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
      >
        {lang === 'ar' ? 'تأكيد التوقّع' : 'Check Prediction'}
      </button>

      {submitted && (
        <div
          role="status"
          className="rounded-xl border p-4 text-sm"
          style={{
            backgroundColor:
              choice === config.correctIndex ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          {choice === config.correctIndex ? (
            <p style={{ color: 'var(--color-text-primary)' }}>
              <strong style={{ color: 'var(--color-success)' }}>
                {lang === 'ar' ? 'توقّع دقيق! ' : 'Spot on! '}
              </strong>
              {config.explanation[lang]}
            </p>
          ) : (
            <div className="flex items-start gap-2">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-warning)' }} />
              <p style={{ color: 'var(--color-text-primary)' }}>
                <strong>{lang === 'ar' ? 'تلميح تصحيحي: ' : 'Misconception hint: '}</strong>
                {config.hint[lang]}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
