import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { gradeQuestionAttempt, computeNextAttempt, getDueReviewAttempts } from './quizGrader';

test('single_choice grades objectively', () => {
  const q = QUIZ_QUESTIONS['q-aib100-pwd-vs-ls'];
  const ok = gradeQuestionAttempt(q, {
    selectedSingle: 1,
    selectedMulti: [],
    orderIndices: [],
    rubricChecked: [],
  });
  assert.equal(ok.correctness, 'correct');
  assert.equal(ok.assessmentMode, 'objective');

  const wrong = gradeQuestionAttempt(q, {
    selectedSingle: 0,
    selectedMulti: [],
    orderIndices: [],
    rubricChecked: [],
  });
  assert.equal(wrong.correctness, 'incorrect');
});

test('multiple_select distinguishes exact, partial, and incorrect', () => {
  const q = QUIZ_QUESTIONS['q-aib100-relative-absolute'];
  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [0, 1, 2],
      orderIndices: [],
      rubricChecked: [],
    }).correctness,
    'correct'
  );
  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [0, 1],
      orderIndices: [],
      rubricChecked: [],
    }).correctness,
    'partial'
  );
  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [3],
      orderIndices: [],
      rubricChecked: [],
    }).correctness,
    'incorrect'
  );
});

test('ordering distinguishes exact match, partial alignment, and incorrect order', () => {
  const q = QUIZ_QUESTIONS['q-aib100-project-scaffold-order'];
  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [],
      orderIndices: [0, 1, 2, 3],
      rubricChecked: [],
    }).correctness,
    'correct'
  );
  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [],
      orderIndices: [0, 1, 3, 2],
      rubricChecked: [],
    }).correctness,
    'partial'
  );
  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [],
      orderIndices: [3, 2, 1, 0],
      rubricChecked: [],
    }).correctness,
    'incorrect'
  );
});

test('matching grades exact, partial, and incorrect objectively', () => {
  const q = QUIZ_QUESTIONS['q-aib100-permissions-match'];
  const pairs = q.matchingPairs ?? [];
  assert.ok(pairs.length >= 3);

  const exactAnswers = Object.fromEntries(pairs.map((p) => [p.id, p.id]));
  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [],
      orderIndices: [],
      matchingAnswers: exactAnswers,
      rubricChecked: [],
    }).correctness,
    'correct'
  );

  const partialAnswers = {
    [pairs[0].id]: pairs[0].id,
    [pairs[1].id]: pairs[1].id,
    [pairs[2].id]: pairs[0].id,
  };
  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [],
      orderIndices: [],
      matchingAnswers: partialAnswers,
      rubricChecked: [],
    }).correctness,
    'partial'
  );

  assert.equal(
    gradeQuestionAttempt(q, {
      selectedSingle: null,
      selectedMulti: [],
      orderIndices: [],
      matchingAnswers: {},
      rubricChecked: [],
    }).correctness,
    'incorrect'
  );
});

test('short_answer explicitly returns self_rubric assessmentMode across rubric counts', () => {
  const q = QUIZ_QUESTIONS['q-aib302-rag-grounding'];
  const partialRes = gradeQuestionAttempt(q, {
    selectedSingle: null,
    selectedMulti: [],
    orderIndices: [],
    rubricChecked: [0, 1],
  });
  assert.equal(partialRes.assessmentMode, 'self_rubric');
  assert.equal(partialRes.correctness, 'partial');

  const fullRes = gradeQuestionAttempt(q, {
    selectedSingle: null,
    selectedMulti: [],
    orderIndices: [],
    rubricChecked: [0, 1, 2],
  });
  assert.equal(fullRes.assessmentMode, 'self_rubric');
  assert.equal(fullRes.correctness, 'correct');

  const zeroRes = gradeQuestionAttempt(q, {
    selectedSingle: null,
    selectedMulti: [],
    orderIndices: [],
    rubricChecked: [],
  });
  assert.equal(zeroRes.assessmentMode, 'self_rubric');
  assert.equal(zeroRes.correctness, 'incorrect');
});

test('review scheduler marks wrong answers due immediately, caps hint-assisted to 1d, and expands clean recall', () => {
  const now = 1_700_000_000_000;
  const wrong = computeNextAttempt('q1', 'incorrect', 0, undefined, 'objective', now);
  assert.equal(wrong.intervalDays, 0);
  assert.equal(wrong.nextReviewAt, now);

  const hinted = computeNextAttempt('q3', 'correct', 1, undefined, 'objective', now);
  assert.equal(hinted.intervalDays, 1);

  const clean1 = computeNextAttempt('q2', 'correct', 0, undefined, 'objective', now);
  assert.equal(clean1.intervalDays, 3);
  assert.ok(clean1.nextReviewAt > now);

  const clean2 = computeNextAttempt('q2', 'correct', 0, clean1, 'objective', now + 1000);
  assert.equal(clean2.intervalDays, 6);

  const due = getDueReviewAttempts({ q1: wrong, q2: clean1 }, now + 1000);
  assert.deepEqual(due.map((d) => d.questionId), ['q1']);
});

test('every question in QUIZ_QUESTIONS meets Stage 3 bilingual and pedagogical invariants', () => {
  const all = Object.values(QUIZ_QUESTIONS);
  assert.ok(all.length >= 18);
  for (const q of all) {
    assert.ok(q.prompt.ar.trim().length > 0);
    assert.ok(q.prompt.en.trim().length > 0);
    assert.ok(q.hints[0].ar.trim().length > 0 && q.hints[0].en.trim().length > 0);
    assert.ok(q.hints[1].ar.trim().length > 0 && q.hints[1].en.trim().length > 0);
    assert.ok(q.explanation.ar.trim().length > 0 && q.explanation.en.trim().length > 0);
    assert.ok(q.misconceptionNote.ar.trim().length > 0 && q.misconceptionNote.en.trim().length > 0);
  }
});
