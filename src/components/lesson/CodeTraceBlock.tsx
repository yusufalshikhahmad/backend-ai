import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Code2, RotateCcw } from 'lucide-react';
import { CodeTraceLine, Language, LocalizedText } from '../../types/academy';

interface CodeTraceBlockProps {
  language: string;
  steps: CodeTraceLine[];
  summary: LocalizedText;
  lang: Language;
  completed?: boolean;
  onComplete: () => void;
}

export const CodeTraceBlock: React.FC<CodeTraceBlockProps> = ({
  language,
  steps,
  summary,
  lang,
  completed,
  onComplete,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));

  const visitStep = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(steps.length - 1, nextIdx));
    setActiveIdx(bounded);
    const copy = new Set(visitedIndices);
    copy.add(bounded);
    setVisitedIndices(copy);
    if (visitedIndices.size < steps.length && copy.size >= steps.length) {
      onComplete();
    }
  };

  const PrevIcon = lang === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'ar' ? ChevronLeft : ChevronRight;
  const activeStep = steps[activeIdx];

  return (
    <div
      className="mt-5 space-y-4 rounded-2xl border p-4 sm:p-5"
      style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
          <Code2 className="h-4 w-4" />
          <span className="ltr-isolate font-mono uppercase">{language}</span>
          <span>•</span>
          <span>
            {lang === 'ar'
              ? `السطر ${activeIdx + 1} من ${steps.length}`
              : `Step ${activeIdx + 1} of ${steps.length}`}
          </span>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            {lang === 'ar' ? 'تم تتبع كامل الشيفرة' : 'Trace completed'}
          </span>
        )}
      </div>

      {/* Interactive code lines */}
      <div
        className="ltr-isolate overflow-hidden rounded-xl border"
        style={{ backgroundColor: '#090B10', borderColor: 'var(--color-border)' }}
      >
        <div className="divide-y divide-white/5">
          {steps.map((step, idx) => {
            const isCurrent = idx === activeIdx;
            const isVisited = visitedIndices.has(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => visitStep(idx)}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left font-mono text-xs transition-colors sm:text-sm"
                style={{
                  backgroundColor: isCurrent ? 'rgba(34, 211, 238, 0.14)' : 'transparent',
                  borderLeft: isCurrent ? '3px solid var(--color-cyan)' : '3px solid transparent',
                  color: isCurrent ? '#FFFFFF' : isVisited ? '#CBD5E1' : '#94A3B8',
                }}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="w-5 shrink-0 select-none text-[11px] opacity-60">{idx + 1}</span>
                  <code className="break-all whitespace-pre-wrap">{step.code}</code>
                </span>
                {step.stateTag && (
                  <span
                    className="shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: isCurrent ? 'rgba(34, 211, 238, 0.22)' : 'rgba(148, 163, 184, 0.12)',
                      color: isCurrent ? '#67E8F9' : '#94A3B8',
                    }}
                  >
                    {step.stateTag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active line explanation */}
      {activeStep && (
        <div
          className="rounded-xl border p-3.5 text-sm"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
        >
          <p className="text-xs font-bold" style={{ color: 'var(--color-accent-text)' }}>
            {lang === 'ar' ? `تفسير السطر ${activeIdx + 1}:` : `Line ${activeIdx + 1} explanation:`}
          </p>
          <p className="mt-1 leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
            {activeStep.explanation[lang]}
          </p>
        </div>
      )}

      <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
        {summary[lang]}
      </p>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activeIdx === 0}
            onClick={() => visitStep(activeIdx - 1)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-3 text-xs font-semibold disabled:opacity-40"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
          >
            <PrevIcon className="h-4 w-4" />
            <span>{lang === 'ar' ? 'السابق' : 'Prev'}</span>
          </button>
          <button
            type="button"
            disabled={activeIdx === steps.length - 1}
            onClick={() => visitStep(activeIdx + 1)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-4 text-xs font-bold disabled:opacity-40"
            style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
          >
            <span>{lang === 'ar' ? 'الخطوة التالية' : 'Next Line'}</span>
            <NextIcon className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveIdx(0);
            setVisitedIndices(new Set([0]));
          }}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-3 text-xs"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'إعادة التتبع' : 'Restart'}</span>
        </button>
      </div>
    </div>
  );
};
