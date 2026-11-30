import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';
import { DEFAULT_LEARNER_STATE } from '../state/learnerStore';
import {
  getAcademyProgressSummary,
  getPublishedCourses,
  isCoursePublished,
} from './masteryEngine';
import { evaluateCurriculumGraph } from './prerequisites';
import { validateContentBundle } from './contentValidator';
import { searchCurriculum } from '../ai/retriever/curriculumIndex';
import { CourseReleaseStatus } from '../types/academy';

test('M4 course release lifecycle cleanly separates 11 published core courses from 5 catalog_only Semester 4 courses', () => {
  const published = getPublishedCourses(COURSES);
  const catalogOnly = COURSES.filter((c) => c.releaseStatus === 'catalog_only');

  assert.equal(COURSES.length, 16);
  assert.equal(published.length, 11);
  assert.equal(catalogOnly.length, 5);

  const expectedPublishedCodes = [
    'AIB-100',
    'AIB-101',
    'AIB-102',
    'AIB-110',
    'AIB-111',
    'AIB-120',
    'AIB-201',
    'AIB-202',
    'AIB-203',
    'AIB-301',
    'AIB-302',
  ];
  assert.deepEqual(
    published.map((c) => c.code),
    expectedPublishedCodes
  );

  const expectedCatalogOnlyCodes = ['AIB-303', 'AIB-304', 'AIB-401', 'AIB-402', 'AIB-490'];
  assert.deepEqual(
    catalogOnly.map((c) => c.code),
    expectedCatalogOnlyCodes
  );

  for (const c of catalogOnly) {
    assert.equal(isCoursePublished(c), false);
  }
});

test('getAcademyProgressSummary excludes catalog_only courses from completion denominator', () => {
  const baseline = getAcademyProgressSummary(COURSES, DEFAULT_LEARNER_STATE, LESSONS, QUIZ_QUESTIONS);
  assert.equal(baseline.publishedCoursesCount, 11);
  assert.equal(baseline.catalogOnlyCoursesCount, 5);
  assert.equal(baseline.totalCatalogCount, 16);
  assert.equal(baseline.totalPublishedLessonsCount, 26);
  assert.equal(baseline.overallPublishedPct, 0);

  // Complete every required block of all 26 published lessons -> must reach 100% without touching catalog_only courses
  const completedBlockIds: Record<string, string[]> = {};
  for (const lesson of Object.values(LESSONS)) {
    completedBlockIds[lesson.slug] = lesson.blocks
      .filter((b) => b.tier !== 'enrichment')
      .map((b) => b.id);
  }

  const allPublishedDone = getAcademyProgressSummary(
    COURSES,
    { ...DEFAULT_LEARNER_STATE, completedBlockIds },
    LESSONS,
    QUIZ_QUESTIONS
  );
  assert.equal(allPublishedDone.completedCoursesCount, 11);
  assert.equal(allPublishedDone.completedLessonsCount, 26);
  assert.equal(allPublishedDone.overallPublishedPct, 100);
});

test('Semesters 2-3 prerequisite DAG unlocks AIB-111 -> AIB-201 -> AIB-202 -> AIB-203 cleanly', () => {
  const initialEvals = evaluateCurriculumGraph(COURSES, DEFAULT_LEARNER_STATE, LESSONS, QUIZ_QUESTIONS);
  assert.equal(initialEvals['AIB-110'].status, 'available');
  assert.equal(initialEvals['AIB-111'].status, 'locked');
  assert.deepEqual(initialEvals['AIB-111'].missingRequiredPrereqs, ['AIB-110']);
  assert.equal(initialEvals['AIB-201'].status, 'locked');
  assert.deepEqual(initialEvals['AIB-201'].missingRequiredPrereqs, ['AIB-111', 'AIB-120']);
  assert.equal(initialEvals['AIB-202'].status, 'locked');
  assert.equal(initialEvals['AIB-203'].status, 'locked');
  assert.equal(initialEvals['AIB-303'].releaseStatus, 'catalog_only');
  assert.equal(initialEvals['AIB-303'].hasPublishedContent, false);

  // Satisfy AIB-111 and AIB-120 via objective quiz attempts -> unlocks AIB-201
  const unlocked201State = {
    ...DEFAULT_LEARNER_STATE,
    attempts: {
      'q-aib111-bayes-base-rate': {
        questionId: 'q-aib111-bayes-base-rate',
        correctness: 'correct' as const,
        assessmentMode: 'objective' as const,
        hintCount: 0,
        timestamp: 1000,
        nextReviewAt: 9999999999999,
        intervalDays: 3,
      },
      'q-aib120-parquet-vs-csv': {
        questionId: 'q-aib120-parquet-vs-csv',
        correctness: 'correct' as const,
        assessmentMode: 'objective' as const,
        hintCount: 0,
        timestamp: 1000,
        nextReviewAt: 9999999999999,
        intervalDays: 3,
      },
    },
  };
  const evals201 = evaluateCurriculumGraph(COURSES, unlocked201State, LESSONS, QUIZ_QUESTIONS);
  assert.equal(evals201['AIB-111'].status, 'practiced');
  assert.equal(evals201['AIB-120'].status, 'practiced');
  assert.equal(evals201['AIB-201'].status, 'available');
  assert.equal(evals201['AIB-202'].status, 'locked');

  // Satisfy AIB-201 and AIB-202 -> unlocks AIB-203
  const unlocked203State = {
    ...unlocked201State,
    attempts: {
      ...unlocked201State.attempts,
      'q-aib201-pr-auc-imbalanced': {
        questionId: 'q-aib201-pr-auc-imbalanced',
        correctness: 'correct' as const,
        assessmentMode: 'objective' as const,
        hintCount: 0,
        timestamp: 1000,
        nextReviewAt: 9999999999999,
        intervalDays: 3,
      },
      'q-aib202-zero-grad-bug': {
        questionId: 'q-aib202-zero-grad-bug',
        correctness: 'correct' as const,
        assessmentMode: 'objective' as const,
        hintCount: 0,
        timestamp: 1000,
        nextReviewAt: 9999999999999,
        intervalDays: 3,
      },
    },
  };
  const evals203 = evaluateCurriculumGraph(COURSES, unlocked203State, LESSONS, QUIZ_QUESTIONS);
  assert.equal(evals203['AIB-201'].status, 'practiced');
  assert.equal(evals203['AIB-202'].status, 'practiced');
  assert.equal(evals203['AIB-203'].status, 'available');
  assert.equal(evals203['AIB-203'].hasPublishedContent, true);
});

test('contentValidator enforces releaseStatus schema and rejects published courses missing lessons or verifiedSource', () => {
  const brokenCourses = COURSES.map((c) => {
    if (c.code === 'AIB-304') {
      return {
        ...c,
        releaseStatus: 'published' as CourseReleaseStatus,
        verifiedSource: false,
      };
    }
    if (c.code === 'AIB-401') {
      return {
        ...c,
        releaseStatus: 'beta_unknown' as unknown as CourseReleaseStatus,
      };
    }
    return c;
  });

  const issues = validateContentBundle({
    courses: brokenCourses,
    lessonsBySlug: LESSONS,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  });

  assert.ok(
    issues.some((i) => i.code === 'AIB-304' && i.category === 'missing_source'),
    'Expected published course without verifiedSource to fail validation'
  );
  assert.ok(
    issues.some((i) => i.code === 'AIB-304' && i.category === 'invalid_reference'),
    'Expected published course without lessons to fail validation'
  );
  assert.ok(
    issues.some((i) => i.code === 'AIB-401' && i.category === 'schema_version'),
    'Expected unknown releaseStatus to fail validation'
  );
});

test('404 Found AI local retriever automatically indexes and retrieves all 5 new M4 Semesters 2-3 courses (AR & EN)', () => {
  const probes: Array<{ query: string; expectedCourse: string }> = [
    { query: 'كيف نطبق مبرهنة بايز و Bootstrap CI و Perplexity في AIB-111؟', expectedCourse: 'AIB-111' },
    { query: 'Why is Apache Parquet faster than CSV and how to clean Arabic Tatweel without data leakage?', expectedCourse: 'AIB-120' },
    { query: 'لماذا يتفوق PR-AUC على ROC-AUC ولماذا pickle خطير أمنياً في تعلم الآلة؟', expectedCourse: 'AIB-201' },
    { query: 'Why does forgetting optimizer.zero_grad break PyTorch and why LayerNorm vs BatchNorm?', expectedCourse: 'AIB-202' },
    { query: 'اشرح خصوبة التقطيع BPE للعربية والقناع السببي وذاكرة KV Cache و LoRA في Mini-GPT', expectedCourse: 'AIB-203' },
  ];

  for (const probe of probes) {
    const hits = searchCurriculum({
      query: probe.query,
      topK: 4,
    });
    assert.ok(
      hits.some((h) => h.courseCode === probe.expectedCourse),
      `Expected top-4 retrieval for "${probe.query}" to include ${probe.expectedCourse}, got: ${hits.map((h) => h.courseCode).join(', ')}`
    );
  }
});
