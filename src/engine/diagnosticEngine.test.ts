import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AIB100_DIAGNOSTIC_PASS_THRESHOLD,
  AIB100_DIAGNOSTIC_QUESTIONS,
  evaluateDiagnosticAnswers,
  getDiagnosticOptions,
  getDiagnosticPrompt,
} from './diagnosticEngine';
import { evaluateCurriculumGraph } from './prerequisites';
import { COURSES } from '../data/curriculum';
import { LESSONS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { createDefaultLearnerState } from '../state/learnerStore';

describe('Diagnostic Placement Check engine', () => {
  it('passes at >= 5/6 and fails at 4/6', () => {
    const fiveCorrect: Record<string, number> = {};
    AIB100_DIAGNOSTIC_QUESTIONS.forEach((q, idx) => {
      fiveCorrect[q.id] = idx < AIB100_DIAGNOSTIC_PASS_THRESHOLD ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
    });
    const passRes = evaluateDiagnosticAnswers(fiveCorrect);
    assert.equal(passRes.score, 5);
    assert.equal(passRes.passed, true);
    assert.equal(passRes.weakSkillIds.length, 1);

    const fourCorrect: Record<string, number> = {};
    AIB100_DIAGNOSTIC_QUESTIONS.forEach((q, idx) => {
      fourCorrect[q.id] = idx < 4 ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
    });
    const failRes = evaluateDiagnosticAnswers(fourCorrect);
    assert.equal(failRes.score, 4);
    assert.equal(failRes.passed, false);
  });

  it('unlocks AIB-101 in the prerequisite graph when AIB-100 diagnostic is passed', () => {
    const fresh = createDefaultLearnerState(true);
    const before = evaluateCurriculumGraph(COURSES, fresh, LESSONS, QUIZ_QUESTIONS);
    assert.equal(before['AIB-101'].status, 'locked');

    fresh.diagnosticResults = {
      'AIB-100': {
        courseCode: 'AIB-100',
        score: 5,
        total: 6,
        passed: true,
        completedAt: Date.now(),
      },
    };
    const after = evaluateCurriculumGraph(COURSES, fresh, LESSONS, QUIZ_QUESTIONS);
    assert.equal(after['AIB-100'].status, 'practiced');
    assert.notEqual(after['AIB-101'].status, 'locked');
  });

  it('adapts prompts and options for Windows learners', () => {
    const q1 = AIB100_DIAGNOSTIC_QUESTIONS[0];
    const q3 = AIB100_DIAGNOSTIC_QUESTIONS[2];
    assert.ok(getDiagnosticPrompt(q1, 'windows').en.includes('C:\\Users'));
    assert.ok(getDiagnosticOptions(q3, 'windows')[0].en.includes('Select-String'));
    assert.ok(getDiagnosticOptions(q3, 'linux')[0].en.includes('grep'));
  });
});
