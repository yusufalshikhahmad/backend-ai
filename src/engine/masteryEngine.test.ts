import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LEARNER_STATE, computeNextAttempt } from '../state/learnerStore';
import { LESSONS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { getLessonMasterySummary } from './masteryEngine';

test('lesson mastery transitions through not_started -> opened -> studied -> practiced -> completed -> mastered', () => {
  const lesson = LESSONS['aib-100-linux-files-terminal'];
  assert.ok(lesson);

  const requiredBlocks = lesson.blocks.filter((b) => b.tier !== 'enrichment');
  const enrichmentBlocks = lesson.blocks.filter((b) => b.tier === 'enrichment');
  const conceptualBlocks = requiredBlocks.filter(
    (b) =>
      b.type !== 'prediction' &&
      b.type !== 'code_trace' &&
      b.type !== 'interactive_viz' &&
      b.type !== 'terminal_sim' &&
      b.type !== 'quiz' &&
      b.type !== 'matching' &&
      b.type !== 'flashcards'
  );
  const quizIds = requiredBlocks.map((b) => b.quizQuestionId).filter((id): id is string => Boolean(id));
  const exerciseIds = requiredBlocks
    .map((b) => b.terminalConfig?.exerciseId)
    .filter((id): id is string => Boolean(id));

  // 1. not_started
  assert.equal(getLessonMasterySummary(lesson, DEFAULT_LEARNER_STATE, QUIZ_QUESTIONS).level, 'not_started');

  // 2. opened
  const openedState = {
    ...DEFAULT_LEARNER_STATE,
    openedLessons: { [lesson.slug]: Date.now() },
  };
  assert.equal(getLessonMasterySummary(lesson, openedState, QUIZ_QUESTIONS).level, 'opened');

  // 3. studied (reading/conceptual blocks only)
  const studiedState = {
    ...openedState,
    completedBlockIds: {
      [lesson.slug]: conceptualBlocks.slice(0, 2).map((b) => b.id),
    },
  };
  assert.equal(getLessonMasterySummary(lesson, studiedState, QUIZ_QUESTIONS).level, 'studied');

  // 4. practiced (active practice block completed)
  const activeBlock = requiredBlocks.find((b) => b.type === 'prediction' || b.type === 'interactive_viz');
  assert.ok(activeBlock);
  const practicedState = {
    ...studiedState,
    completedBlockIds: {
      [lesson.slug]: [...studiedState.completedBlockIds[lesson.slug], activeBlock.id],
    },
  };
  assert.equal(getLessonMasterySummary(lesson, practicedState, QUIZ_QUESTIONS).level, 'practiced');

  // 5. completed (all required blocks done, WITHOUT needing enrichment blocks, objective quiz still missing)
  const completedState = {
    ...openedState,
    completedBlockIds: {
      [lesson.slug]: requiredBlocks.map((b) => b.id),
    },
  };
  const completedSummary = getLessonMasterySummary(lesson, completedState, QUIZ_QUESTIONS);
  assert.equal(completedSummary.level, 'completed');
  assert.equal(completedSummary.enrichmentBlocksDone, 0);
  if (enrichmentBlocks.length > 0) {
    assert.ok(completedSummary.enrichmentBlocksTotal >= 1);
  }

  // 6. mastered (all required blocks + all objective quizzes + linked terminal exercises, still 0 enrichment)
  const attempts: typeof DEFAULT_LEARNER_STATE.attempts = {};
  for (const q of Object.values(QUIZ_QUESTIONS)) {
    if ((q.lessonId === lesson.slug || quizIds.includes(q.id)) && q.type !== 'short_answer') {
      attempts[q.id] = computeNextAttempt(q.id, 'correct', 0);
    }
  }
  const masteredState = {
    ...completedState,
    attempts,
    completedExercises: exerciseIds,
  };
  const masteredSummary = getLessonMasterySummary(lesson, masteredState, QUIZ_QUESTIONS);
  assert.equal(masteredSummary.level, 'mastered');
  assert.equal(masteredSummary.pct, 100);
  assert.equal(masteredSummary.independentQuestionsPassed, masteredSummary.objectiveQuestionsTotal);
  assert.equal(masteredSummary.hintAssistedQuestionsPassed, 0);
  assert.deepEqual(masteredSummary.regressedQuestionIds, []);
});

test('hint-assisted passes cap mastery at completed and regression demotes mastered', () => {
  const lesson = LESSONS['aib-100-linux-files-terminal'];
  assert.ok(lesson);

  const requiredBlocks = lesson.blocks.filter((b) => b.tier !== 'enrichment');
  const quizIds = requiredBlocks.map((b) => b.quizQuestionId).filter((id): id is string => Boolean(id));
  const exerciseIds = requiredBlocks
    .map((b) => b.terminalConfig?.exerciseId)
    .filter((id): id is string => Boolean(id));

  const objectiveQuestions = Object.values(QUIZ_QUESTIONS).filter(
    (q) => (q.lessonId === lesson.slug || quizIds.includes(q.id)) && q.type !== 'short_answer'
  );
  assert.ok(objectiveQuestions.length >= 2);

  // Use 1 hint on the first objective question -> should stay 'completed', not 'mastered'
  const hintAttempts: typeof DEFAULT_LEARNER_STATE.attempts = {};
  objectiveQuestions.forEach((q, idx) => {
    hintAttempts[q.id] = computeNextAttempt(q.id, 'correct', idx === 0 ? 1 : 0);
  });

  const hintAssistedState = {
    ...DEFAULT_LEARNER_STATE,
    openedLessons: { [lesson.slug]: Date.now() },
    completedBlockIds: {
      [lesson.slug]: requiredBlocks.map((b) => b.id),
    },
    attempts: hintAttempts,
    completedExercises: exerciseIds,
  };

  const hintSummary = getLessonMasterySummary(lesson, hintAssistedState, QUIZ_QUESTIONS);
  assert.equal(hintSummary.level, 'completed');
  assert.equal(hintSummary.hintAssistedQuestionsPassed, 1);
  assert.equal(hintSummary.independentQuestionsPassed, objectiveQuestions.length - 1);

  // Regression: prior clean pass in attemptHistory, latest attempt is incorrect
  const regressedQ = objectiveQuestions[0];
  const regressedAttempts = {
    ...hintAttempts,
    [regressedQ.id]: computeNextAttempt(regressedQ.id, 'incorrect', 0),
  };
  const regressedState = {
    ...hintAssistedState,
    attempts: regressedAttempts,
    attemptHistory: [
      {
        id: 'prior-pass',
        questionId: regressedQ.id,
        correctness: 'correct' as const,
        assessmentMode: 'objective' as const,
        hintCount: 0,
        timestamp: Date.now() - 5000,
        intervalDays: 3,
      },
    ],
  };

  const regressedSummary = getLessonMasterySummary(lesson, regressedState, QUIZ_QUESTIONS);
  assert.equal(regressedSummary.level, 'completed');
  assert.deepEqual(regressedSummary.regressedQuestionIds, [regressedQ.id]);
});

