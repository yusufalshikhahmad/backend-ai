import { AttemptHistoryEntry, AttemptRecord, ReviewSchedulerConfig } from '../types/academy';
import { computeFsrsReview, mapAttemptToFsrsRating } from './fsrsEngine';

export const DEFAULT_REVIEW_CONFIG: ReviewSchedulerConfig = {
  incorrectIntervalDays: 0,
  hintAssistedIntervalDays: 1,
  cleanBaseDays: 3,
  maxIntervalDays: 14,
  prioritizeFailed: true,
};

export function sanitizeReviewConfig(raw?: Partial<ReviewSchedulerConfig>): ReviewSchedulerConfig {
  const incorrect =
    typeof raw?.incorrectIntervalDays === 'number' && Number.isFinite(raw.incorrectIntervalDays)
      ? Math.max(0, Math.min(3, Math.floor(raw.incorrectIntervalDays)))
      : DEFAULT_REVIEW_CONFIG.incorrectIntervalDays;

  const hinted =
    typeof raw?.hintAssistedIntervalDays === 'number' && Number.isFinite(raw.hintAssistedIntervalDays)
      ? Math.max(0, Math.min(7, Math.floor(raw.hintAssistedIntervalDays)))
      : DEFAULT_REVIEW_CONFIG.hintAssistedIntervalDays;

  const cleanBase =
    typeof raw?.cleanBaseDays === 'number' && Number.isFinite(raw.cleanBaseDays)
      ? Math.max(1, Math.min(14, Math.floor(raw.cleanBaseDays)))
      : DEFAULT_REVIEW_CONFIG.cleanBaseDays;

  const maxInterval =
    typeof raw?.maxIntervalDays === 'number' && Number.isFinite(raw.maxIntervalDays)
      ? Math.max(cleanBase, Math.min(60, Math.floor(raw.maxIntervalDays)))
      : Math.max(cleanBase, DEFAULT_REVIEW_CONFIG.maxIntervalDays);

  return {
    incorrectIntervalDays: incorrect,
    hintAssistedIntervalDays: hinted,
    cleanBaseDays: cleanBase,
    maxIntervalDays: maxInterval,
    prioritizeFailed:
      typeof raw?.prioritizeFailed === 'boolean' ? raw.prioritizeFailed : DEFAULT_REVIEW_CONFIG.prioritizeFailed,
  };
}

/**
 * Spaced-review scheduler combining configurable review bounds with FSRS-4.5
 * memory state telemetry (Stability S, Difficulty D, and power-law Retrievability R).
 */
export function computeNextAttempt(
  questionId: string,
  correctness: 'correct' | 'partial' | 'incorrect',
  hintCount: number,
  prev?: AttemptRecord,
  assessmentMode: 'objective' | 'self_rubric' = 'objective',
  now: number = Date.now(),
  config: ReviewSchedulerConfig = DEFAULT_REVIEW_CONFIG
): AttemptRecord {
  const cfg = sanitizeReviewConfig(config);
  let intervalDays = cfg.hintAssistedIntervalDays;

  if (correctness === 'correct' && hintCount === 0) {
    intervalDays = prev
      ? Math.min(cfg.maxIntervalDays, Math.max(2, prev.intervalDays * 2))
      : cfg.cleanBaseDays;
  } else if (correctness === 'correct') {
    intervalDays = cfg.hintAssistedIntervalDays;
  } else {
    intervalDays = cfg.incorrectIntervalDays;
  }

  const fsrsRating = mapAttemptToFsrsRating(correctness, hintCount, prev?.fsrs?.reps ?? 0);
  const fsrsOut = computeFsrsReview(prev?.fsrs, fsrsRating, now, cfg.maxIntervalDays);

  return {
    questionId,
    correctness,
    assessmentMode,
    hintCount,
    timestamp: now,
    intervalDays,
    nextReviewAt: now + intervalDays * 24 * 60 * 60 * 1000,
    isDemo: false,
    fsrs: fsrsOut.state,
  };
}

export function createAttemptHistoryEntry(record: AttemptRecord): AttemptHistoryEntry {
  return {
    id: `${record.questionId}-${record.timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    questionId: record.questionId,
    correctness: record.correctness,
    assessmentMode: record.assessmentMode ?? 'objective',
    hintCount: record.hintCount,
    timestamp: record.timestamp,
    intervalDays: record.intervalDays,
    isDemo: record.isDemo,
  };
}

const CORRECTNESS_PRIORITY: Record<AttemptRecord['correctness'], number> = {
  incorrect: 0,
  partial: 1,
  correct: 2,
};

export function getDueReviewAttempts(
  attempts: Record<string, AttemptRecord>,
  now: number = Date.now(),
  config: ReviewSchedulerConfig = DEFAULT_REVIEW_CONFIG
): AttemptRecord[] {
  const due = Object.values(attempts).filter((a) => a.nextReviewAt <= now);
  return due.sort((a, b) => {
    if (config.prioritizeFailed) {
      const pDiff = CORRECTNESS_PRIORITY[a.correctness] - CORRECTNESS_PRIORITY[b.correctness];
      if (pDiff !== 0) return pDiff;
    }
    return a.nextReviewAt - b.nextReviewAt;
  });
}
