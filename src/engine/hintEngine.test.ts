import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HINT_TIERS,
  getHintTier,
  getHintTierLabel,
  canRevealNextHint,
  getNextHintCount,
  getRevealedHints,
} from './hintEngine';

test('getHintTier clamps 0-based indices cleanly across 3 tiers', () => {
  assert.equal(getHintTier(-1), 1);
  assert.equal(getHintTier(0), 1);
  assert.equal(getHintTier(1), 2);
  assert.equal(getHintTier(2), 3);
  assert.equal(getHintTier(5), 3);
});

test('getHintTierLabel returns bilingual labels for all 3 tiers', () => {
  assert.equal(getHintTierLabel(0, 'en'), HINT_TIERS[1].label.en);
  assert.equal(getHintTierLabel(1, 'ar'), HINT_TIERS[2].label.ar);
  assert.equal(getHintTierLabel(2, 'en'), HINT_TIERS[3].label.en);
});

test('canRevealNextHint blocks further reveals after correct answer or exhaustion', () => {
  assert.equal(canRevealNextHint(0, 3, false), true);
  assert.equal(canRevealNextHint(2, 3, false), true);
  assert.equal(canRevealNextHint(3, 3, false), false);
  assert.equal(canRevealNextHint(1, 3, true), false);
});

test('getNextHintCount and getRevealedHints respect boundaries', () => {
  assert.equal(getNextHintCount(0, 3), 1);
  assert.equal(getNextHintCount(3, 3), 3);

  const sampleHints = [
    { ar: 'تلميح 1', en: 'Hint 1' },
    { ar: 'تلميح 2', en: 'Hint 2' },
    { ar: 'تلميح 3', en: 'Hint 3' },
  ];
  const revealed = getRevealedHints(sampleHints, 2);
  assert.equal(revealed.length, 2);
  assert.equal(revealed[0].tier, 1);
  assert.equal(revealed[1].tier, 2);
});
