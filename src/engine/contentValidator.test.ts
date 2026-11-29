import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContentBundle, validateSingleLessonDraft } from './contentValidator';
import { COURSES } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';
import { BlockType, InteractiveVizId } from '../types/academy';

test('live repository content bundle passes validateContentBundle with zero errors and zero warnings', () => {
  const issues = validateContentBundle({
    courses: COURSES,
    lessonsBySlug: LESSONS,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  });
  assert.deepEqual(issues, []);
});

test('validator detects duplicate IDs, missing translations, broken references, unsupported blocks, invalid https refs, and cycles', () => {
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
      references: [{ title: { ar: 'رابط غير آمن', en: 'Insecure link' }, url: 'http://example.com' }],
      blocks: [
        ...baseLesson.blocks,
        {
          id: 'bad-block-1',
          type: 'video_embed' as unknown as BlockType,
          title: { ar: '', en: 'Missing Arabic' },
        },
        {
          id: 'bad-viz-1',
          type: 'interactive_viz' as const,
          title: { ar: 'تجربة', en: 'Viz' },
          interactiveVizConfig: {
            vizId: 'unknown-viz' as unknown as InteractiveVizId,
            goal: { ar: 'هدف', en: 'Goal' },
          },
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

test('validateSingleLessonDraft validates standalone v2 drafts for Author Preview Studio', () => {
  const sample = LESSONS['aib-100-python-toolchains'];
  const okIssues = validateSingleLessonDraft(sample, {
    courses: COURSES,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  });
  assert.equal(okIssues.filter((i) => i.severity === 'error').length, 0);

  const badIssues = validateSingleLessonDraft(
    { ...sample, title: { ar: '', en: '' } },
    {
      courses: COURSES,
      questionsById: QUIZ_QUESTIONS,
      exercisesById: TERMINAL_EXERCISES,
      projects: PROJECTS,
    }
  );
  assert.ok(badIssues.some((i) => i.category === 'missing_translation' && i.path === 'title / subtitle'));

  const ctx = {
    courses: COURSES,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  };

  // Rejects arrays / primitives cleanly
  const arrayIssues = validateSingleLessonDraft([], ctx);
  assert.ok(arrayIssues.some((i) => i.severity === 'error' && i.path === 'root'));

  // Rejects empty blocks[], invalid courseCode/courseSlug, malformed references, and invalid nextLabSlug
  const malformedDraft = {
    ...sample,
    courseCode: 'NOPE-999',
    courseSlug: 'missing-course',
    nextLabSlug: 'unknown-lab',
    references: [{ title: { ar: '', en: 'Doc' }, url: 'http://insecure.local' }],
    blocks: [],
  };
  const malformedIssues = validateSingleLessonDraft(malformedDraft, ctx);
  assert.ok(malformedIssues.some((i) => i.category === 'missing_pedagogy' && i.path === 'blocks'));
  assert.ok(malformedIssues.some((i) => i.category === 'invalid_reference' && i.path === 'courseCode'));
  assert.ok(malformedIssues.some((i) => i.category === 'invalid_reference' && i.path === 'courseSlug'));
  assert.ok(malformedIssues.some((i) => i.category === 'invalid_reference' && i.path === 'nextLabSlug'));
  assert.ok(malformedIssues.some((i) => i.category === 'missing_source' && i.path === 'references[0]'));
});

test('Schema v3 validator catches missing Windows variants on osAdaptive lessons', () => {
  const baseLesson = LESSONS['aib-100-linux-files-terminal'];
  const strippedLesson = {
    ...baseLesson,
    osAdaptive: true,
    osVariants: undefined,
    blocks: baseLesson.blocks.map((b) => ({ ...b, osVariants: undefined })),
  };
  const issues = validateSingleLessonDraft(strippedLesson, {
    courses: COURSES,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  });
  assert.ok(issues.some((i) => i.category === 'missing_translation' && (i.path ?? '').includes('osVariants')));
});


