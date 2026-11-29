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
});
