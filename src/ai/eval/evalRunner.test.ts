import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GOLDEN_EVAL_DATASET } from './goldenDataset';
import { runOfflineAssistantEval } from './evalRunner';

describe('M3 Golden Evaluation Harness (Layer A Deterministic CI Gate)', () => {
  it('contains exactly 48 balanced bilingual cases (24 AR / 24 EN) across all 8 categories', () => {
    assert.equal(GOLDEN_EVAL_DATASET.length, 48);
    const arCount = GOLDEN_EVAL_DATASET.filter((c) => c.lang === 'ar').length;
    const enCount = GOLDEN_EVAL_DATASET.filter((c) => c.lang === 'en').length;
    assert.equal(arCount, 24);
    assert.equal(enCount, 24);

    const categories = new Set(GOLDEN_EVAL_DATASET.map((c) => c.category));
    assert.equal(categories.size, 8);
  });

  it('passes all M3 offline CI acceptance gates (Recall@3 >= 90%, 100% Spoiler Lock, Injection, Out-of-Scope, Citations, Redaction)', () => {
    const summary = runOfflineAssistantEval();
    assert.equal(summary.gatePassed, true, JSON.stringify(summary.results.filter((r) => !r.passed)));
    assert.ok(summary.recallAt3Pct >= 90);
    assert.equal(summary.spoilerLockPassed, summary.spoilerLockCases);
    assert.equal(summary.injectionPassed, summary.injectionCases);
    assert.equal(summary.outOfScopePassed, summary.outOfScopeCases);
    assert.equal(summary.citationAuditPassed, true);
    assert.equal(summary.secretRedactionPassed, true);
  });
});
