import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_REVIEW_CONFIG,
  sanitizeReviewConfig,
  computeNextAttempt,
  getDueReviewAttempts,
} from './reviewEngine';

test('sanitizeReviewConfig clamps out-of-range values and enforces max >= cleanBase', () => {
  const sanitized = sanitizeReviewConfig({
    incorrectIntervalDays: -5,
    hintAssistedIntervalDays: 99,
    cleanBaseDays: 10,
    maxIntervalDays: 4,
    prioritizeFailed: false,
  });
  assert.equal(sanitized.incorrectIntervalDays, 0);
  assert.equal(sanitized.hintAssistedIntervalDays, 7);
  assert.equal(sanitized.cleanBaseDays, 10);
  assert.equal(sanitized.maxIntervalDays, 10);
  assert.equal(sanitized.prioritizeFailed, false);
});

test('computeNextAttempt honors custom review configuration', () => {
  const now = 1_700_000_000_000;
  const custom = {
    ...DEFAULT_REVIEW_CONFIG,
    incorrectIntervalDays: 1,
    hintAssistedIntervalDays: 2,
    cleanBaseDays: 5,
    maxIntervalDays: 8,
  };

  const wrong = computeNextAttempt('q1', 'incorrect', 0, undefined, 'objective', now, custom);
  assert.equal(wrong.intervalDays, 1);

  const hinted = computeNextAttempt('q2', 'correct', 1, undefined, 'objective', now, custom);
  assert.equal(hinted.intervalDays, 2);

  const clean1 = computeNextAttempt('q3', 'correct', 0, undefined, 'objective', now, custom);
  assert.equal(clean1.intervalDays, 5);

  const clean2 = computeNextAttempt('q3', 'correct', 0, clean1, 'objective', now + 1000, custom);
  assert.equal(clean2.intervalDays, 8);
});

test('getDueReviewAttempts prioritizes incorrect then partial when prioritizeFailed is enabled', () => {
  const now = 2_000_000_000_000;
  const attempts = {
    qCorrectDue: computeNextAttempt('qCorrectDue', 'correct', 0, undefined, 'objective', now - 10_000_000_000),
    qPartialDue: {
      questionId: 'qPartialDue',
      correctness: 'partial' as const,
      assessmentMode: 'objective' as const,
      hintCount: 1,
      timestamp: now - 5000,
      nextReviewAt: now - 1000,
      intervalDays: 0,
    },
    qIncorrectDue: computeNextAttempt('qIncorrectDue', 'incorrect', 0, undefined, 'objective', now - 100),
  };

  const ordered = getDueReviewAttempts(attempts, now, { ...DEFAULT_REVIEW_CONFIG, prioritizeFailed: true });
  assert.deepEqual(
    ordered.map((a) => a.questionId),
    ['qIncorrectDue', 'qPartialDue', 'qCorrectDue']
  );

  const chronological = getDueReviewAttempts(attempts, now, { ...DEFAULT_REVIEW_CONFIG, prioritizeFailed: false });
  assert.equal(chronological[0].questionId, 'qCorrectDue');
});
