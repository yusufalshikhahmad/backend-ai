import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PYTHON_CHALLENGES,
  detectUnsafeOrBrokenPython,
  runDeterministicPythonChallenge,
} from './pythonSandbox';

describe('Tier-1 Browser Python Sandbox engine', () => {
  it('passes all visible and hidden tests for all 5 challenge reference solutions', () => {
    assert.equal(PYTHON_CHALLENGES.length, 5);
    for (const challenge of PYTHON_CHALLENGES) {
      const result = runDeterministicPythonChallenge(challenge.id, challenge.referenceSolution);
      assert.equal(result.allPassed, true, `Expected ${challenge.id} reference solution to pass: ${result.error ?? ''}`);
      assert.ok(result.testResults.every((t) => t.passed));
      assert.ok(result.testResults.some((t) => t.hidden), `${challenge.id} should include a hidden test`);
    }
  });

  it('rejects broken code and guards against infinite loops deterministically', () => {
    const logChallenge = PYTHON_CHALLENGES[0];
    const broken = runDeterministicPythonChallenge(logChallenge.id, 'def count_errors(lines):\n    return 0\n');
    assert.equal(broken.allPassed, false);

    const infiniteLoopGuard = detectUnsafeOrBrokenPython('while True:\n    pass\n');
    assert.ok(infiniteLoopGuard);

    const timedOutRun = runDeterministicPythonChallenge(logChallenge.id, 'while True:\n    pass\n');
    assert.equal(timedOutRun.allPassed, false);
    assert.equal(timedOutRun.timedOut, true);
  });
});
