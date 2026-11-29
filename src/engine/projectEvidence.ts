import {
  LearnerState,
  Lesson,
  ProjectBrief,
  ProjectProgress,
} from '../types/academy';
import { AIB100_LAB_EXERCISES_ORDER } from '../data/terminalExercises';

export const AIB100_LESSON_SLUGS_ORDER: readonly string[] = [
  'aib-100-linux-files-terminal',
  'aib-100-files-env-secrets',
  'aib-100-permissions-pipes-logs',
  'aib-100-python-toolchains',
  'aib-100-cpu-gpu-pytorch',
  'aib-100-local-ai-stack-debug',
];

export interface Aib100ProgressSummary {
  totalLessons: number;
  completedLessons: number;
  totalBlocks: number;
  completedBlocks: number;
  pct: number;
  completedExercises: number;
  totalExercises: number;
  activeLessonSlug: string;
}

export function isLessonCompleted(lesson: Lesson, learner: LearnerState): boolean {
  const doneIds = new Set(learner.completedBlockIds[lesson.slug] ?? []);
  const requiredBlocks = lesson.blocks.filter((b) => b.tier !== 'enrichment');
  const targets = requiredBlocks.length > 0 ? requiredBlocks : lesson.blocks;
  return targets.length > 0 && targets.every((b) => doneIds.has(b.id));
}

export function getAib100ProgressSummary(
  learner: LearnerState,
  lessonsBySlug: Record<string, Lesson>
): Aib100ProgressSummary {
  let completedLessons = 0;
  let totalBlocks = 0;
  let completedBlocks = 0;
  let firstIncompleteSlug: string | null = null;
  let availableLessons = 0;

  for (const slug of AIB100_LESSON_SLUGS_ORDER) {
    const lesson = lessonsBySlug[slug];
    if (!lesson) continue;
    availableLessons += 1;
    const doneIds = new Set(learner.completedBlockIds[slug] ?? []);
    const requiredBlocks = lesson.blocks.filter((b) => b.tier !== 'enrichment');
    const targets = requiredBlocks.length > 0 ? requiredBlocks : lesson.blocks;
    const doneCount = targets.filter((b) => doneIds.has(b.id)).length;
    totalBlocks += targets.length;
    completedBlocks += doneCount;

    if (doneCount === targets.length && targets.length > 0) {
      completedLessons += 1;
    } else if (!firstIncompleteSlug) {
      firstIncompleteSlug = slug;
    }
  }

  const lastSlug = learner.lastVisitedLessonSlug;
  const lastIsIncompleteAib100 =
    AIB100_LESSON_SLUGS_ORDER.includes(lastSlug) &&
    lessonsBySlug[lastSlug] &&
    !isLessonCompleted(lessonsBySlug[lastSlug], learner);

  const activeLessonSlug = lastIsIncompleteAib100
    ? lastSlug
    : firstIncompleteSlug ??
      (lessonsBySlug[lastSlug] ? lastSlug : AIB100_LESSON_SLUGS_ORDER[0]);

  const completedExercises = AIB100_LAB_EXERCISES_ORDER.filter((id) =>
    learner.completedExercises.includes(id)
  ).length;

  return {
    totalLessons: availableLessons,
    completedLessons,
    totalBlocks,
    completedBlocks,
    pct: totalBlocks > 0 ? Math.round((completedBlocks / totalBlocks) * 100) : 0,
    completedExercises,
    totalExercises: AIB100_LAB_EXERCISES_ORDER.length,
    activeLessonSlug,
  };
}

export interface MilestoneEvidenceStatus {
  id: string;
  lessonRequired: boolean;
  lessonCompleted: boolean;
  completedExercisesCount: number;
  totalExercisesCount: number;
  completedDeliverablesCount: number;
  totalDeliverablesCount: number;
  isEvidenceMet: boolean;
}

export interface ProjectReadinessReport {
  milestones: MilestoneEvidenceStatus[];
  completedMilestonesCount: number;
  totalMilestonesCount: number;
  completedDeliverablesCount: number;
  totalDeliverablesCount: number;
  completedExercisesCount: number;
  totalExercisesCount: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  hasValidArtifactUrl: boolean;
  hasReflectionNote: boolean;
  isSubmitted: boolean;
  isEvidenceReady: boolean;
  status: 'not_started' | 'in_progress' | 'evidence_ready';
}

export function isValidArtifactUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.length < 12) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      parsed.hostname.includes('.') &&
      !parsed.hostname.startsWith('.') &&
      !parsed.hostname.endsWith('.')
    );
  } catch {
    return false;
  }
}

export function evaluateProjectReadiness(
  project: ProjectBrief,
  learner: LearnerState,
  lessonsBySlug: Record<string, Lesson>
): ProjectReadinessReport {
  const progress: ProjectProgress = learner.projects[project.slug] ?? {
    completedMilestones: [],
    completedDeliverables: [],
    artifactUrl: '',
    reflectionNote: '',
  };

  let completedDeliverablesCount = 0;
  let totalDeliverablesCount = 0;
  let completedExercisesCount = 0;
  let totalExercisesCount = 0;
  let completedLessonsCount = 0;
  let totalLessonsCount = 0;
  let completedMilestonesCount = 0;

  const milestones: MilestoneEvidenceStatus[] = project.milestones.map((ms) => {
    const linkedLesson = ms.linkedLessonSlug ? lessonsBySlug[ms.linkedLessonSlug] : undefined;
    const lessonRequired = Boolean(linkedLesson);
    const lessonCompleted = linkedLesson ? isLessonCompleted(linkedLesson, learner) : true;
    if (lessonRequired) {
      totalLessonsCount += 1;
      if (lessonCompleted) completedLessonsCount += 1;
    }

    const reqExercises = ms.linkedExerciseIds ?? [];
    const doneExercises = reqExercises.filter((id) => learner.completedExercises.includes(id)).length;
    totalExercisesCount += reqExercises.length;
    completedExercisesCount += doneExercises;

    const delivTotal = ms.deliverables.length;
    const delivDone = ms.deliverables.filter((_, idx) =>
      progress.completedDeliverables.includes(`${ms.id}-${idx}`)
    ).length;
    totalDeliverablesCount += delivTotal;
    completedDeliverablesCount += delivDone;

    const isEvidenceMet =
      lessonCompleted &&
      doneExercises === reqExercises.length &&
      delivDone === delivTotal;

    if (isEvidenceMet) {
      completedMilestonesCount += 1;
    }

    return {
      id: ms.id,
      lessonRequired,
      lessonCompleted,
      completedExercisesCount: doneExercises,
      totalExercisesCount: reqExercises.length,
      completedDeliverablesCount: delivDone,
      totalDeliverablesCount: delivTotal,
      isEvidenceMet,
    };
  });

  const hasValidArtifactUrl = isValidArtifactUrl(progress.artifactUrl);
  const hasReflectionNote = progress.reflectionNote.trim().length >= 15;
  const isSubmitted = Boolean(progress.submittedAt);

  const isEvidenceReady =
    milestones.length > 0 &&
    completedMilestonesCount === milestones.length &&
    hasValidArtifactUrl &&
    hasReflectionNote;

  let status: ProjectReadinessReport['status'] = 'not_started';
  if (isEvidenceReady && isSubmitted) {
    status = 'evidence_ready';
  } else if (
    completedDeliverablesCount > 0 ||
    completedExercisesCount > 0 ||
    completedLessonsCount > 0 ||
    progress.artifactUrl.trim().length > 0 ||
    progress.reflectionNote.trim().length > 0
  ) {
    status = 'in_progress';
  }

  return {
    milestones,
    completedMilestonesCount,
    totalMilestonesCount: milestones.length,
    completedDeliverablesCount,
    totalDeliverablesCount,
    completedExercisesCount,
    totalExercisesCount,
    completedLessonsCount,
    totalLessonsCount,
    hasValidArtifactUrl,
    hasReflectionNote,
    isSubmitted,
    isEvidenceReady,
    status,
  };
}
