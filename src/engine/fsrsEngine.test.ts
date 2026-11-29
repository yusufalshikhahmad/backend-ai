import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFsrsIntervalDays,
  computeFsrsReview,
  computeRetrievability,
  getAttemptFsrsSnapshot,
  mapAttemptToFsrsRating,
} from './fsrsEngine';
import { computeNextAttempt } from './reviewEngine';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('FSRS-4.5 spaced repetition engine', () => {
  it('maps attempt correctness and hint counts to FSRS ratings 1..4', () => {
    assert.equal(mapAttemptToFsrsRating('incorrect', 0, 0), 1);
    assert.equal(mapAttemptToFsrsRating('partial', 0, 0), 2);
    assert.equal(mapAttemptToFsrsRating('correct', 1, 0), 2);
    assert.equal(mapAttemptToFsrsRating('correct', 0, 0), 3);
    assert.equal(mapAttemptToFsrsRating('correct', 0, 2), 4);
  });

  it('decays power-law retrievability monotonically over elapsed days', () => {
    const r0 = computeRetrievability(0, 5);
    const r5 = computeRetrievability(5, 5);
    const r20 = computeRetrievability(20, 5);
    assert.equal(r0, 1);
    assert.ok(r5 > 0.88 && r5 < 0.92, `Expected R(S,S) ≈ 0.90, got ${r5}`);
    assert.ok(r20 < r5 && r20 > 0);
  });

  it('grows stability on clean recall and decays stability on lapse', () => {
    const t0 = 1_700_000_000_000;
    const first = computeFsrsReview(undefined, 3, t0);
    assert.equal(first.state.reps, 1);
    assert.equal(first.state.lapses, 0);
    assert.ok(first.state.stability > 2);

    const second = computeFsrsReview(first.state, 3, t0 + 3 * DAY_MS);
    assert.equal(second.state.reps, 2);
    assert.ok(second.state.stability > first.state.stability);

    const lapsed = computeFsrsReview(second.state, 1, t0 + 8 * DAY_MS);
    assert.equal(lapsed.state.lapses, 1);
    assert.equal(lapsed.intervalDays, 0);
    assert.ok(lapsed.state.stability <= second.state.stability);
  });

  it('computes bounded intervals and attaches FSRS state via computeNextAttempt', () => {
    assert.ok(computeFsrsIntervalDays(10, 0.9, 60) >= 9);
    const t0 = 1_700_000_000_000;
    const rec = computeNextAttempt('q-fsrs-1', 'correct', 0, undefined, 'objective', t0);
    assert.ok(rec.fsrs);
    assert.equal(rec.fsrs.reps, 1);
    assert.equal(rec.fsrs.lastRating, 3);

    const snap = getAttemptFsrsSnapshot(rec, t0 + 2 * DAY_MS);
    assert.ok(snap.retrievabilityPct > 50 && snap.retrievabilityPct <= 100);
    assert.ok(snap.dueReason.ar.length > 10 && snap.dueReason.en.length > 10);
  });
});
