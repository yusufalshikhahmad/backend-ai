import {
  BlockType,
  Course,
  LearnerState,
  Lesson,
  LessonMasteryLevel,
  QuizQuestion,
} from '../types/academy';

export const ACTIVE_PRACTICE_BLOCK_TYPES: ReadonlySet<BlockType> = new Set([
  'prediction',
  'code_trace',
  'interactive_viz',
  'terminal_sim',
  'quiz',
  'matching',
  'flashcards',
]);

export interface LessonMasterySummary {
  slug: string;
  level: LessonMasteryLevel;
  requiredBlocksTotal: number;
  requiredBlocksDone: number;
  enrichmentBlocksTotal: number;
  enrichmentBlocksDone: number;
  activeBlocksTotal: number;
  activeBlocksDone: number;
  objectiveQuestionsTotal: number;
  objectiveQuestionsPassed: number;
  independentQuestionsPassed: number;
  hintAssistedQuestionsPassed: number;
  regressedQuestionIds: string[];
  linkedExercisesTotal: number;
  linkedExercisesPassed: number;
  pct: number;
}

export function getLessonMasterySummary(
  lesson: Lesson,
  learner: LearnerState,
  questionsById: Record<string, QuizQuestion>
): LessonMasterySummary {
  const doneIds = new Set(learner.completedBlockIds[lesson.slug] ?? []);
  const isOpened = Boolean(
    learner.openedLessons?.[lesson.slug] ||
      learner.lastVisitedBlockIndex?.[lesson.slug] !== undefined ||
      doneIds.size > 0
  );

  // Enrichment blocks are optional deep dives and never block core completion
  const requiredBlocks = lesson.blocks.filter((b) => b.tier !== 'enrichment');
  const enrichmentBlocks = lesson.blocks.filter((b) => b.tier === 'enrichment');

  const requiredBlocksDone = requiredBlocks.filter((b) => doneIds.has(b.id)).length;
  const enrichmentBlocksDone = enrichmentBlocks.filter((b) => doneIds.has(b.id)).length;

  const conceptualBlocks = requiredBlocks.filter((b) => !ACTIVE_PRACTICE_BLOCK_TYPES.has(b.type));
  const conceptualDone = conceptualBlocks.filter((b) => doneIds.has(b.id)).length;

  const activeBlocks = requiredBlocks.filter((b) => ACTIVE_PRACTICE_BLOCK_TYPES.has(b.type));
  const activeDone = activeBlocks.filter((b) => doneIds.has(b.id)).length;

  const linkedExerciseIds = requiredBlocks
    .map((b) => b.terminalConfig?.exerciseId)
    .filter((id): id is string => Boolean(id));
  const linkedExercisesPassed = linkedExerciseIds.filter((id) =>
    learner.completedExercises.includes(id)
  ).length;

  const quizIdsFromBlocks = requiredBlocks
    .map((b) => b.quizQuestionId)
    .filter((id): id is string => Boolean(id));
  const lessonObjectiveQuestions = Object.values(questionsById).filter(
    (q) =>
      (q.lessonId === lesson.slug || quizIdsFromBlocks.includes(q.id)) &&
      q.type !== 'short_answer'
  );

  let objectiveQuestionsPassed = 0;
  let independentQuestionsPassed = 0;
  let hintAssistedQuestionsPassed = 0;
  const regressedQuestionIds: string[] = [];

  for (const q of lessonObjectiveQuestions) {
    const a = learner.attempts[q.id];
    if (a && !a.isDemo && a.correctness === 'correct') {
      objectiveQuestionsPassed += 1;
      if (a.hintCount === 0) {
        independentQuestionsPassed += 1;
      } else {
        hintAssistedQuestionsPassed += 1;
      }
    } else if (a && !a.isDemo && (a.correctness === 'incorrect' || a.correctness === 'partial')) {
      const hadPriorPass = learner.attemptHistory.some(
        (h) => !h.isDemo && h.questionId === q.id && h.correctness === 'correct'
      );
      if (hadPriorPass) {
        regressedQuestionIds.push(q.id);
      }
    }
  }

  const allRequiredDone =
    requiredBlocks.length > 0 && requiredBlocksDone === requiredBlocks.length;
  // Mastery requires unassisted (0 hints) recall on all objective checkpoints and zero regressed concepts
  const allObjectiveMastered =
    lessonObjectiveQuestions.length === 0 ||
    (independentQuestionsPassed === lessonObjectiveQuestions.length &&
      regressedQuestionIds.length === 0);
  const allExercisesPassed =
    linkedExerciseIds.length === 0 || linkedExercisesPassed === linkedExerciseIds.length;

  let level: LessonMasteryLevel = 'not_started';
  if (allRequiredDone && allObjectiveMastered && allExercisesPassed) {
    level = 'mastered';
  } else if (allRequiredDone) {
    level = 'completed';
  } else if (activeDone > 0 || linkedExercisesPassed > 0 || objectiveQuestionsPassed > 0) {
    level = 'practiced';
  } else if (
    requiredBlocksDone >= 2 ||
    (conceptualBlocks.length > 0 && conceptualDone >= Math.ceil(conceptualBlocks.length / 2))
  ) {
    level = 'studied';
  } else if (isOpened || requiredBlocksDone > 0) {
    level = 'opened';
  }

  return {
    slug: lesson.slug,
    level,
    requiredBlocksTotal: requiredBlocks.length,
    requiredBlocksDone,
    enrichmentBlocksTotal: enrichmentBlocks.length,
    enrichmentBlocksDone,
    activeBlocksTotal: activeBlocks.length,
    activeBlocksDone: activeDone,
    objectiveQuestionsTotal: lessonObjectiveQuestions.length,
    objectiveQuestionsPassed,
    independentQuestionsPassed,
    hintAssistedQuestionsPassed,
    regressedQuestionIds,
    linkedExercisesTotal: linkedExerciseIds.length,
    linkedExercisesPassed,
    pct:
      requiredBlocks.length > 0
        ? Math.round((requiredBlocksDone / requiredBlocks.length) * 100)
        : 0,
  };
}

export interface CourseMasterySummary {
  courseCode: string;
  lessons: LessonMasterySummary[];
  countsByLevel: Record<LessonMasteryLevel, number>;
  completedOrMasteredCount: number;
  masteredCount: number;
  totalLessons: number;
  overallPct: number;
}

export function getCourseMasterySummary(
  course: Course,
  learner: LearnerState,
  lessonsBySlug: Record<string, Lesson>,
  questionsById: Record<string, QuizQuestion>
): CourseMasterySummary {
  const slugs = new Set<string>();
  if (course.primaryLessonSlug) slugs.add(course.primaryLessonSlug);
  for (const mod of course.modules) {
    if (mod.lessonSlug) slugs.add(mod.lessonSlug);
  }

  const countsByLevel: Record<LessonMasteryLevel, number> = {
    not_started: 0,
    opened: 0,
    studied: 0,
    practiced: 0,
    completed: 0,
    mastered: 0,
  };

  const lessons: LessonMasterySummary[] = [];
  let reqTotal = 0;
  let reqDone = 0;

  for (const slug of slugs) {
    const lesson = lessonsBySlug[slug];
    if (!lesson) continue;
    const summary = getLessonMasterySummary(lesson, learner, questionsById);
    lessons.push(summary);
    countsByLevel[summary.level] += 1;
    reqTotal += summary.requiredBlocksTotal;
    reqDone += summary.requiredBlocksDone;
  }

  return {
    courseCode: course.code,
    lessons,
    countsByLevel,
    completedOrMasteredCount: countsByLevel.completed + countsByLevel.mastered,
    masteredCount: countsByLevel.mastered,
    totalLessons: lessons.length,
    overallPct: reqTotal > 0 ? Math.round((reqDone / reqTotal) * 100) : 0,
  };
}

/**
 * Returns true only for courses that have published or approved instructional content.
 * Courses marked 'catalog_only' (or legacy unverified stubs without releaseStatus) are excluded
 * from learner completion denominators so unfinished catalog entries never distort progress.
 */
export function isCoursePublished(course: Course): boolean {
  if (course.releaseStatus) {
    return course.releaseStatus === 'published' || course.releaseStatus === 'approved';
  }
  return Boolean(course.verifiedSource && course.primaryLessonSlug);
}

export function getCoreCourses(courses: Course[]): Course[] {
  return courses.filter((c) => (c.track ?? 'core') === 'core');
}

export function getSpecializationCourses(
  courses: Course[],
  track: 'advanced_nlp' = 'advanced_nlp'
): Course[] {
  return courses.filter((c) => c.track === track);
}

export function getPublishedCourses(courses: Course[]): Course[] {
  return courses.filter(isCoursePublished);
}

export interface AcademyProgressSummary {
  publishedCoursesCount: number;
  catalogOnlyCoursesCount: number;
  totalCatalogCount: number;
  completedCoursesCount: number;
  masteredCoursesCount: number;
  completedLessonsCount: number;
  totalPublishedLessonsCount: number;
  overallPublishedPct: number;
  specializationCoursesCount: number;
  specializationCompletedLessonsCount: number;
  specializationTotalLessonsCount: number;
}

export function getAcademyProgressSummary(
  courses: Course[],
  learner: LearnerState,
  lessonsBySlug: Record<string, Lesson>,
  questionsById: Record<string, QuizQuestion>
): AcademyProgressSummary {
  const coreCourses = getCoreCourses(courses);
  const published = getPublishedCourses(coreCourses);
  const catalogOnlyCount = coreCourses.length - published.length;

  let completedCoursesCount = 0;
  let masteredCoursesCount = 0;
  let completedLessonsCount = 0;
  let totalPublishedLessonsCount = 0;
  let reqBlocksTotal = 0;
  let reqBlocksDone = 0;

  for (const course of published) {
    const summary = getCourseMasterySummary(course, learner, lessonsBySlug, questionsById);
    totalPublishedLessonsCount += summary.totalLessons;
    completedLessonsCount += summary.completedOrMasteredCount;

    if (summary.totalLessons > 0 && summary.completedOrMasteredCount === summary.totalLessons) {
      completedCoursesCount += 1;
    }
    if (summary.totalLessons > 0 && summary.masteredCount === summary.totalLessons) {
      masteredCoursesCount += 1;
    }

    for (const l of summary.lessons) {
      reqBlocksTotal += l.requiredBlocksTotal;
      reqBlocksDone += l.requiredBlocksDone;
    }
  }

  const specPublished = getPublishedCourses(getSpecializationCourses(courses, 'advanced_nlp'));
  let specializationCompletedLessonsCount = 0;
  let specializationTotalLessonsCount = 0;
  for (const course of specPublished) {
    const summary = getCourseMasterySummary(course, learner, lessonsBySlug, questionsById);
    specializationTotalLessonsCount += summary.totalLessons;
    specializationCompletedLessonsCount += summary.completedOrMasteredCount;
  }

  return {
    publishedCoursesCount: published.length,
    catalogOnlyCoursesCount: catalogOnlyCount,
    totalCatalogCount: coreCourses.length,
    completedCoursesCount,
    masteredCoursesCount,
    completedLessonsCount,
    totalPublishedLessonsCount,
    overallPublishedPct:
      reqBlocksTotal > 0 ? Math.round((reqBlocksDone / reqBlocksTotal) * 100) : 0,
    specializationCoursesCount: specPublished.length,
    specializationCompletedLessonsCount,
    specializationTotalLessonsCount,
  };
}

