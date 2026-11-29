import { Language, LocalizedText } from '../types/academy';

export type HintTier = 1 | 2 | 3;

export interface HintDescriptor {
  tier: HintTier;
  label: LocalizedText;
  description: LocalizedText;
}

export const HINT_TIERS: Record<HintTier, HintDescriptor> = {
  1: {
    tier: 1,
    label: { ar: 'المستوى ١: توجيه مفاهيمي', en: 'Tier 1: Concept Pointer' },
    description: {
      ar: 'يذكّرك بالمبدأ الهندسي الأساسي دون كشف الحل.',
      en: 'Points you to the governing principle without revealing options.',
    },
  },
  2: {
    tier: 2,
    label: { ar: 'المستوى ٢: تضييق المشكلة', en: 'Tier 2: Narrow the Problem' },
    description: {
      ar: 'يحدّد موضع الخطأ أو الحد الفاصل الذي تحتاج فحصه.',
      en: 'Narrows focus to the specific mechanism, flag, or boundary.',
    },
  },
  3: {
    tier: 3,
    label: { ar: 'المستوى ٣: منهجية الحل', en: 'Tier 3: Method Without Spoiler' },
    description: {
      ar: 'يعطيك خطوات التحقق للوصول إلى الجواب بنفسك.',
      en: 'Gives the verification steps to derive the answer yourself.',
    },
  },
};

export function getHintTier(indexZeroBased: number): HintTier {
  if (indexZeroBased <= 0) return 1;
  if (indexZeroBased === 1) return 2;
  return 3;
}

export function getHintTierLabel(indexZeroBased: number, lang: Language): string {
  const tier = getHintTier(indexZeroBased);
  return HINT_TIERS[tier].label[lang];
}

export function canRevealNextHint(hintsUsed: number, totalHints: number, submittedCorrect: boolean): boolean {
  if (submittedCorrect) return false;
  return hintsUsed < totalHints;
}

export function getNextHintCount(hintsUsed: number, totalHints: number): number {
  return Math.min(totalHints, Math.max(0, hintsUsed) + 1);
}

export function getRevealedHints(hints: LocalizedText[], hintsUsed: number): Array<{ tier: HintTier; text: LocalizedText }> {
  const count = Math.min(hints.length, Math.max(0, hintsUsed));
  return hints.slice(0, count).map((text, idx) => ({
    tier: getHintTier(idx),
    text,
  }));
}
