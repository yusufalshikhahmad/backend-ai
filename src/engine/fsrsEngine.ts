import { AttemptRecord, FsrsCardState, FsrsRating, LocalizedText } from '../types/academy';

/**
 * Pure zero-dependency FSRS-4.5 (Free Spaced Repetition Scheduler) engine.
 * Computes memory Stability (S, days until 90% recall), Difficulty (D, 1..10),
 * and live Retrievability R(t, S) using the power-law forgetting curve.
 */

// Standard FSRS-4.5 default weights (w0..w16)
const W = [
  0.40255, 1.18385, 3.173, 15.69105, // initial stability for Again, Hard, Good, Easy
  7.1949, 0.5345, 1.4604, 0.0046,    // initial difficulty & mean reversion
  1.54575, 0.1192, 1.01925,          // recall stability gain
  1.9395, 0.11, 0.29605, 2.2698,     // lapse stability decay
  0.2315, 2.9898,                    // hard penalty / easy bonus
] as const;

const FSRS_FACTOR = 19 / 81;
const FSRS_DECAY = -0.5;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Maps academy checkpoint performance + hint count into an FSRS rating (1..4).
 * 1 = Again (incorrect), 2 = Hard (partial or hint-assisted), 3 = Good (clean recall), 4 = Easy (clean streak).
 */
export function mapAttemptToFsrsRating(
  correctness: 'correct' | 'partial' | 'incorrect',
  hintCount: number,
  prevReps = 0
): FsrsRating {
  if (correctness === 'incorrect') return 1;
  if (correctness === 'partial' || hintCount > 0) return 2;
  return prevReps >= 2 ? 4 : 3;
}

/**
 * Computes FSRS-4.5 forgetting-curve retrievability R(elapsedDays, stability) in [0, 1].
 */
export function computeRetrievability(elapsedDays: number, stability: number): number {
  const safeS = Math.max(0.1, stability);
  const safeT = Math.max(0, elapsedDays);
  return clamp(Math.pow(1 + (FSRS_FACTOR * safeT) / safeS, FSRS_DECAY), 0, 1);
}

/**
 * Computes next interval in days for a target retention probability (default 0.90).
 */
export function computeFsrsIntervalDays(
  stability: number,
  requestRetention = 0.9,
  maxIntervalDays = 60
): number {
  const r = clamp(requestRetention, 0.7, 0.98);
  const raw = (stability / FSRS_FACTOR) * (Math.pow(r, 1 / FSRS_DECAY) - 1);
  return clamp(Math.round(raw), 1, maxIntervalDays);
}

/**
 * Updates an FSRS-4.5 memory card state deterministically given a rating and timestamp.
 */
export function computeFsrsReview(
  prev: FsrsCardState | undefined,
  rating: FsrsRating,
  now: number = Date.now(),
  maxIntervalDays = 60
): { state: FsrsCardState; intervalDays: number; retrievabilityBefore: number } {
  // First review (initial stability & difficulty)
  if (!prev) {
    const initS = Math.max(0.2, W[rating - 1]);
    const initD = clamp(W[4] - Math.exp(W[5] * (rating - 1)) + 1, 1, 10);
    const intervalDays = rating === 1 ? 0 : rating === 2 ? 1 : computeFsrsIntervalDays(initS, 0.9, maxIntervalDays);
    return {
      state: {
        stability: round2(initS),
        difficulty: round2(initD),
        reps: 1,
        lapses: rating === 1 ? 1 : 0,
        lastRating: rating,
        lastReviewAt: now,
      },
      intervalDays,
      retrievabilityBefore: 1,
    };
  }

  const elapsedDays = Math.max(0, (now - prev.lastReviewAt) / MS_PER_DAY);
  const r = computeRetrievability(elapsedDays, prev.stability);

  // Update difficulty with mean reversion toward D0(3)
  const d0Good = clamp(W[4] - Math.exp(W[5] * 2) + 1, 1, 10);
  const nextDLinear = prev.difficulty - W[6] * (rating - 3);
  const nextD = clamp(W[7] * d0Good + (1 - W[7]) * nextDLinear, 1, 10);

  let nextS: number;
  if (rating === 1) {
    // Lapse stability decay
    nextS =
      W[11] *
      Math.pow(nextD, -W[12]) *
      (Math.pow(prev.stability + 1, W[13]) - 1) *
      Math.exp(W[14] * (1 - r));
    nextS = clamp(nextS, 0.2, prev.stability);
  } else {
    const hardPenalty = rating === 2 ? W[15] : 1;
    const easyBonus = rating === 4 ? W[16] : 1;
    const gain =
      Math.exp(W[8]) *
      (11 - nextD) *
      Math.pow(Math.max(0.2, prev.stability), -W[9]) *
      (Math.exp(W[10] * (1 - r)) - 1) *
      hardPenalty *
      easyBonus;
    nextS = Math.max(0.2, prev.stability * (1 + gain));
  }

  const intervalDays = rating === 1 ? 0 : computeFsrsIntervalDays(nextS, 0.9, maxIntervalDays);

  return {
    state: {
      stability: round2(nextS),
      difficulty: round2(nextD),
      reps: prev.reps + 1,
      lapses: prev.lapses + (rating === 1 ? 1 : 0),
      lastRating: rating,
      lastReviewAt: now,
    },
    intervalDays,
    retrievabilityBefore: round2(r),
  };
}

/**
 * Estimates live FSRS telemetry for any AttemptRecord (including legacy records without stored fsrs).
 */
export function getAttemptFsrsSnapshot(
  attempt: AttemptRecord,
  now: number = Date.now()
): {
  stability: number;
  difficulty: number;
  retrievabilityPct: number;
  reps: number;
  lapses: number;
  dueReason: LocalizedText;
} {
  const stability = attempt.fsrs?.stability ?? Math.max(0.5, attempt.intervalDays || 0.5);
  const difficulty = attempt.fsrs?.difficulty ?? (attempt.correctness === 'incorrect' ? 7.4 : attempt.hintCount > 0 ? 5.8 : 4.5);
  const reps = attempt.fsrs?.reps ?? 1;
  const lapses = attempt.fsrs?.lapses ?? (attempt.correctness === 'incorrect' ? 1 : 0);
  const elapsedDays = Math.max(0, (now - attempt.timestamp) / MS_PER_DAY);
  const r = computeRetrievability(elapsedDays, stability);
  const retrievabilityPct = Math.round(r * 100);

  let dueReason: LocalizedText;
  if (attempt.correctness === 'incorrect') {
    dueReason = {
      ar: `استعادة فورية بعد خطأ سابق (قابلية التذكر ${retrievabilityPct}%، استقرار ${stability} يوم)`,
      en: `Immediate recovery after prior miss (Retrievability ${retrievabilityPct}%, Stability ${stability}d)`,
    };
  } else if (attempt.correctness === 'partial' || attempt.hintCount > 0) {
    dueReason = {
      ar: `تثبيت الاسترجاع المستقل بعد استخدام ${attempt.hintCount} تلميح (استقرار ${stability} يوم)`,
      en: `Reinforcing independent recall after ${attempt.hintCount} hint(s) (Stability ${stability}d)`,
    };
  } else if (attempt.nextReviewAt <= now) {
    dueReason = {
      ar: `انخفضت احتمالية التذكر إلى ${retrievabilityPct}% — حان وقت التثبيت لرفع الاستقرار`,
      en: `Retrievability decayed to ${retrievabilityPct}% — timely recall boosts long-term stability`,
    };
  } else {
    dueReason = {
      ar: `الذاكرة مستقرة حالياً (${retrievabilityPct}% تذكر، استقرار ${stability} يوم)`,
      en: `Memory stable (${retrievabilityPct}% retrievability, Stability ${stability}d)`,
    };
  }

  return {
    stability: round2(stability),
    difficulty: round2(difficulty),
    retrievabilityPct,
    reps,
    lapses,
    dueReason,
  };
}
