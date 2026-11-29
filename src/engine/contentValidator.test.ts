import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContentBundle } from './contentValidator';
import { COURSES } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';
import { BlockType } from '../types/academy';

test('live repository content bundle passes validateContentBundle with zero errors', () => {
  const issues = validateContentBundle({
    courses: COURSES,
    lessonsBySlug: LESSONS,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  });
  const errors = issues.filter((i) => i.severity === 'error');
  assert.deepEqual(errors, []);
});

test('validator detects duplicate IDs, missing translations, broken references, unsupported blocks, and cycles', () => {
  const brokenCourses = [
    { ...COURSES[0], prerequisitesRequired: ['AIB-101'] },
    { ...COURSES[1], prerequisitesRequired: ['AIB-100'] },
    { ...COURSES[2], slug: 'dup-slug-only' },
    { ...COURSES[2], slug: 'dup-slug-two' }, // duplicate id & code without touching AIB-100/AIB-101
  ];

  const baseLesson = LESSONS['aib-100-linux-files-terminal'];
  const brokenLessons = {
    ...LESSONS,
    [baseLesson.slug]: {
      ...baseLesson,
      sourceRef: { ar: '', en: '' },
      blocks: [
        ...baseLesson.blocks,
        {
          id: 'bad-block-1',
          type: 'video_embed' as unknown as BlockType,
          title: { ar: '', en: 'Missing Arabic' },
        },
        {
          id: 'bad-quiz-ref',
          type: 'quiz' as const,
          title: { ar: 'اختبار', en: 'Quiz' },
          quizQuestionId: 'non-existent-qid',
        },
      ],
    },
  };

  const issues = validateContentBundle({
    courses: brokenCourses,
    lessonsBySlug: brokenLessons,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  });

  const categories = new Set(issues.map((i) => i.category));
  assert.ok(categories.has('duplicate_id'));
  assert.ok(categories.has('prerequisite_graph'));
  assert.ok(categories.has('missing_source'));
  assert.ok(categories.has('unsupported_block'));
  assert.ok(categories.has('missing_translation'));
  assert.ok(categories.has('invalid_reference'));
});
