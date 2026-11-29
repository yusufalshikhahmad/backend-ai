import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Repeat } from 'lucide-react';
import { FlashcardItem, Language } from '../../types/academy';

interface FlashcardsBlockProps {
  cards: FlashcardItem[];
  lang: Language;
  completed?: boolean;
  onComplete: () => void;
}

export const FlashcardsBlock: React.FC<FlashcardsBlockProps> = ({
  cards,
  lang,
  completed,
  onComplete,
}) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [flippedCardIds, setFlippedCardIds] = useState<Set<string>>(() => new Set());

  const current = cards[index];
  if (!current) return null;

  const handleFlip = () => {
    const next = !flipped;
    setFlipped(next);
    if (next) {
      const copy = new Set(flippedCardIds);
      copy.add(current.id);
      setFlippedCardIds(copy);
      if (flippedCardIds.size < cards.length && copy.size >= cards.length) {
        onComplete();
      }
    }
  };

  const goTo = (nextIdx: number) => {
    const bounded = (nextIdx + cards.length) % cards.length;
    setIndex(bounded);
    setFlipped(false);
  };

  const PrevIcon = lang === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div
      className="mt-5 space-y-4 rounded-2xl border p-4 sm:p-5"
      style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span style={{ color: 'var(--color-text-secondary)' }}>
          {lang === 'ar'
            ? `بطاقة ${index + 1} من ${cards.length} (تم فحص ${flippedCardIds.size}/${cards.length})`
            : `Card ${index + 1} of ${cards.length} (${flippedCardIds.size}/${cards.length} flipped)`}
        </span>
        {completed && (
          <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--color-success)' }}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            {lang === 'ar' ? 'تمت مراجعة جميع البطاقات' : 'All cards reviewed'}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={handleFlip}
        aria-pressed={flipped}
        className="flex min-h-[168px] w-full flex-col items-center justify-center rounded-2xl border p-5 text-center transition-colors"
        style={{
          backgroundColor: flipped ? 'var(--color-surface-3)' : 'var(--color-surface-1)',
          borderColor: flipped ? 'var(--color-cyan)' : 'var(--color-border-strong)',
        }}
      >
        {current.tag && (
          <span
            className="ltr-isolate mb-2 rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold"
            style={{ backgroundColor: 'var(--color-surface-2)', color: 'var(--color-accent-text)' }}
          >
            {current.tag}
          </span>
        )}
        <p className="text-base font-bold sm:text-lg" style={{ color: 'var(--color-text-primary)' }}>
          {flipped ? current.back[lang] : current.front[lang]}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--color-accent-text)' }}>
          <Repeat className="h-3.5 w-3.5" />
          <span>
            {flipped
              ? lang === 'ar'
                ? 'اضغط لإخفاء الشرح والعودة للمصطلح'
                : 'Click to flip back to prompt'
              : lang === 'ar'
                ? 'اضغط لكشف التعريف والسبب الهندسي'
                : 'Click to reveal explanation'}
          </span>
        </span>
      </button>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-3.5 text-xs font-semibold"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
        >
          <PrevIcon className="h-4 w-4" />
          <span>{lang === 'ar' ? 'السابقة' : 'Previous'}</span>
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-3.5 text-xs font-semibold"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
        >
          <span>{lang === 'ar' ? 'التالية' : 'Next'}</span>
          <NextIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
