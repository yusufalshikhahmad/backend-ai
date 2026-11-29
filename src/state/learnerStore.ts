import {
  AttemptHistoryEntry,
  Course,
  CourseEvaluation,
  LearnerOsProfile,
  LearnerState,
} from '../types/academy';
import { COURSES } from '../data/curriculum';
import { LESSONS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { evaluateCurriculumGraph } from '../engine/prerequisites';
import {
  computeNextAttempt,
  createAttemptHistoryEntry,
  DEFAULT_REVIEW_CONFIG,
  sanitizeReviewConfig,
} from '../engine/reviewEngine';

export { computeNextAttempt, createAttemptHistoryEntry, DEFAULT_REVIEW_CONFIG };

export const STORAGE_KEY = 'ai_eng_academy_state_v1';
export const PREFERENCE_STORAGE_KEYS = [
  'ai_eng_lang',
  'ai_eng_theme',
  'ai_eng_reduced_motion',
  'ai_eng_os_track',
] as const;
export const CURRENT_SCHEMA_VERSION = 4;

export function createDefaultOsProfile(onboardingCompleted = false): LearnerOsProfile {
  return {
    track: 'linux',
    windowsMode: 'powershell_with_wsl_bridge',
    onboardingCompleted,
    selectedAt: null,
  };
}

export function createDefaultLearnerState(onboardingCompleted = false): LearnerState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    osProfile: createDefaultOsProfile(onboardingCompleted),
    completedBlockIds: {},
    openedLessons: {},
    lastVisitedLessonSlug: 'aib-100-linux-files-terminal',
    lastVisitedBlockIndex: {},
    reflections: {},
    attempts: {},
    attemptHistory: [],
    reviewConfig: { ...DEFAULT_REVIEW_CONFIG },
    completedLabs: [],
    completedExercises: [],
    completedPythonChallenges: [],
    completedIncidents: {},
    diagnosticResults: {},
    projects: {},
    demoReviewLoaded: false,
  };
}

export const DEFAULT_LEARNER_STATE: LearnerState = createDefaultLearnerState(false);

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Pure schema validator & migrator (v1/v2/v3 -> v4 versioned with OS profile).
 * Existing v1-v3 learners keep their progress seamlessly with onboardingCompleted=true
 * (so we never abruptly interrupt returning students), while fresh profiles start with onboardingCompleted=false.
 */
export function parseAndMigrateLearnerState(raw: string | null): LearnerState {
  if (!raw) return createDefaultLearnerState(false);
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) {
      return createDefaultLearnerState(false);
    }

    const completedBlockIds: Record<string, string[]> = {};
    if (isPlainObject(parsed.completedBlockIds)) {
      for (const [slug, ids] of Object.entries(parsed.completedBlockIds)) {
        if (Array.isArray(ids)) {
          completedBlockIds[slug] = ids.filter((x): x is string => typeof x === 'string');
        }
      }
    }

    const openedLessons: Record<string, number> = {};
    if (isPlainObject(parsed.openedLessons)) {
      for (const [slug, ts] of Object.entries(parsed.openedLessons)) {
        if (typeof ts === 'number' && Number.isFinite(ts) && ts > 0) {
          openedLessons[slug] = ts;
        }
      }
    }

    const lastVisitedBlockIndex: Record<string, number> = {};
    if (isPlainObject(parsed.lastVisitedBlockIndex)) {
      for (const [slug, idx] of Object.entries(parsed.lastVisitedBlockIndex)) {
        if (typeof idx === 'number' && Number.isFinite(idx) && idx >= 0) {
          lastVisitedBlockIndex[slug] = Math.floor(idx);
        }
      }
    }

    const reflections: Record<string, string> = {};
    if (isPlainObject(parsed.reflections)) {
      for (const [slug, text] of Object.entries(parsed.reflections)) {
        if (typeof text === 'string') reflections[slug] = text;
      }
    }

    const attempts: LearnerState['attempts'] = {};
    if (isPlainObject(parsed.attempts)) {
      for (const [qid, rec] of Object.entries(parsed.attempts)) {
        if (
          isPlainObject(rec) &&
          typeof rec.questionId === 'string' &&
          (rec.correctness === 'correct' || rec.correctness === 'partial' || rec.correctness === 'incorrect') &&
          typeof rec.timestamp === 'number' &&
          typeof rec.nextReviewAt === 'number'
        ) {
          let fsrs: LearnerState['attempts'][string]['fsrs'] = undefined;
          if (
            isPlainObject(rec.fsrs) &&
            typeof rec.fsrs.stability === 'number' &&
            typeof rec.fsrs.difficulty === 'number' &&
            typeof rec.fsrs.reps === 'number' &&
            typeof rec.fsrs.lapses === 'number' &&
            typeof rec.fsrs.lastReviewAt === 'number' &&
            (rec.fsrs.lastRating === 1 ||
              rec.fsrs.lastRating === 2 ||
              rec.fsrs.lastRating === 3 ||
              rec.fsrs.lastRating === 4)
          ) {
            fsrs = {
              stability: rec.fsrs.stability,
              difficulty: rec.fsrs.difficulty,
              reps: rec.fsrs.reps,
              lapses: rec.fsrs.lapses,
              lastReviewAt: rec.fsrs.lastReviewAt,
              lastRating: rec.fsrs.lastRating,
            };
          }

          attempts[qid] = {
            questionId: rec.questionId,
            correctness: rec.correctness,
            assessmentMode:
              rec.assessmentMode === 'self_rubric' || rec.assessmentMode === 'objective'
                ? rec.assessmentMode
                : 'objective',
            hintCount: typeof rec.hintCount === 'number' ? rec.hintCount : 0,
            timestamp: rec.timestamp,
            nextReviewAt: rec.nextReviewAt,
            intervalDays: typeof rec.intervalDays === 'number' ? rec.intervalDays : 1,
            isDemo: Boolean(rec.isDemo),
            ...(fsrs ? { fsrs } : {}),
          };
        }
      }
    }

    const attemptHistory: AttemptHistoryEntry[] = [];
    if (Array.isArray(parsed.attemptHistory)) {
      for (const item of parsed.attemptHistory) {
        if (
          isPlainObject(item) &&
          typeof item.id === 'string' &&
          typeof item.questionId === 'string' &&
          (item.correctness === 'correct' || item.correctness === 'partial' || item.correctness === 'incorrect') &&
          typeof item.timestamp === 'number'
        ) {
          attemptHistory.push({
            id: item.id,
            questionId: item.questionId,
            correctness: item.correctness,
            assessmentMode:
              item.assessmentMode === 'self_rubric' ? 'self_rubric' : 'objective',
            hintCount: typeof item.hintCount === 'number' ? item.hintCount : 0,
            timestamp: item.timestamp,
            intervalDays: typeof item.intervalDays === 'number' ? item.intervalDays : 0,
            isDemo: Boolean(item.isDemo),
          });
        }
      }
    }

    const reviewConfig = sanitizeReviewConfig(
      isPlainObject(parsed.reviewConfig) ? (parsed.reviewConfig as Partial<LearnerState['reviewConfig']>) : undefined
    );

    const completedLabs = Array.isArray(parsed.completedLabs)
      ? parsed.completedLabs.filter((x): x is string => typeof x === 'string')
      : [];

    const completedExercises = Array.isArray(parsed.completedExercises)
      ? parsed.completedExercises.filter((x): x is string => typeof x === 'string')
      : [];

    const completedPythonChallenges = Array.isArray(parsed.completedPythonChallenges)
      ? parsed.completedPythonChallenges.filter((x): x is string => typeof x === 'string')
      : [];

    const completedIncidents: NonNullable<LearnerState['completedIncidents']> = {};
    if (isPlainObject(parsed.completedIncidents)) {
      for (const [incId, rec] of Object.entries(parsed.completedIncidents)) {
        if (
          isPlainObject(rec) &&
          typeof rec.incidentId === 'string' &&
          typeof rec.solvedAt === 'number' &&
          typeof rec.rootCauseId === 'string' &&
          typeof rec.postmortem === 'string'
        ) {
          completedIncidents[incId] = {
            incidentId: rec.incidentId,
            solvedAt: rec.solvedAt,
            rootCauseId: rec.rootCauseId,
            postmortem: rec.postmortem,
          };
        }
      }
    }

    const diagnosticResults: NonNullable<LearnerState['diagnosticResults']> = {};
    if (isPlainObject(parsed.diagnosticResults)) {
      for (const [courseCode, rec] of Object.entries(parsed.diagnosticResults)) {
        if (
          isPlainObject(rec) &&
          typeof rec.courseCode === 'string' &&
          typeof rec.score === 'number' &&
          typeof rec.total === 'number' &&
          typeof rec.passed === 'boolean' &&
          typeof rec.completedAt === 'number'
        ) {
          diagnosticResults[courseCode] = {
            courseCode: rec.courseCode,
            score: rec.score,
            total: rec.total,
            passed: rec.passed,
            completedAt: rec.completedAt,
          };
        }
      }
    }

    const projects: LearnerState['projects'] = {};
    if (isPlainObject(parsed.projects)) {
      for (const [slug, p] of Object.entries(parsed.projects)) {
        if (isPlainObject(p)) {
          projects[slug] = {
            completedMilestones: Array.isArray(p.completedMilestones)
              ? p.completedMilestones.filter((x): x is string => typeof x === 'string')
              : [],
            completedDeliverables: Array.isArray(p.completedDeliverables)
              ? p.completedDeliverables.filter((x): x is string => typeof x === 'string')
              : [],
            artifactUrl: typeof p.artifactUrl === 'string' ? p.artifactUrl : '',
            reflectionNote: typeof p.reflectionNote === 'string' ? p.reflectionNote : '',
            submittedAt: typeof p.submittedAt === 'number' ? p.submittedAt : undefined,
          };
        }
      }
    }

    // Parse or migrate osProfile safely
    const rawVersion = typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1;
    let osProfile: LearnerOsProfile;
    if (isPlainObject(parsed.osProfile)) {
      const track = parsed.osProfile.track === 'windows' ? 'windows' : 'linux';
      const windowsMode =
        parsed.osProfile.windowsMode === 'wsl2_ubuntu'
          ? 'wsl2_ubuntu'
          : 'powershell_with_wsl_bridge';
      osProfile = {
        track,
        windowsMode,
        onboardingCompleted:
          typeof parsed.osProfile.onboardingCompleted === 'boolean'
            ? parsed.osProfile.onboardingCompleted
            : true,
        selectedAt:
          typeof parsed.osProfile.selectedAt === 'number' && Number.isFinite(parsed.osProfile.selectedAt)
            ? parsed.osProfile.selectedAt
            : null,
      };
    } else {
      // Legacy v1/v2/v3 record existed in storage -> migrate silently without blocking returning user
      osProfile = createDefaultOsProfile(rawVersion < CURRENT_SCHEMA_VERSION);
    }

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      osProfile,
      completedBlockIds,
      openedLessons,
      lastVisitedLessonSlug:
        typeof parsed.lastVisitedLessonSlug === 'string'
          ? parsed.lastVisitedLessonSlug
          : DEFAULT_LEARNER_STATE.lastVisitedLessonSlug,
      lastVisitedBlockIndex,
      reflections,
      attempts,
      attemptHistory,
      reviewConfig,
      completedLabs,
      completedExercises,
      completedPythonChallenges,
      completedIncidents,
      diagnosticResults,
      projects,
      demoReviewLoaded: Boolean(parsed.demoReviewLoaded),
    };
  } catch {
    return createDefaultLearnerState(false);
  }
}

export function loadLearnerState(): LearnerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const migrated = parseAndMigrateLearnerState(raw);
    if (raw && !raw.includes(`"schemaVersion":${CURRENT_SCHEMA_VERSION}`)) {
      saveLearnerState(migrated);
    }
    return migrated;
  } catch {
    return createDefaultLearnerState(false);
  }
}

export function saveLearnerState(state: LearnerState): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, schemaVersion: CURRENT_SCHEMA_VERSION })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearLearnerState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function deleteAllLocalStorageData(): void {
  clearLearnerState();
  try {
    for (const key of PREFERENCE_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore
  }
}

export function evaluateAllCourses(state: LearnerState): Record<string, CourseEvaluation> {
  return evaluateCurriculumGraph(COURSES, state, LESSONS, QUIZ_QUESTIONS);
}

export function getCourseStatus(course: Course, state: LearnerState) {
  return evaluateAllCourses(state)[course.code]?.status ?? 'not_started';
}
