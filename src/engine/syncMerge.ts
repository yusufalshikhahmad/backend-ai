import type {
  AttemptHistoryEntry,
  AttemptRecord,
  DiagnosticResultRecord,
  IncidentCompletionRecord,
  LearnerOsProfile,
  LearnerState,
  ProjectProgress,
  ReviewSchedulerConfig,
} from '../types/academy.ts';

const CURRENT_SCHEMA_VERSION = 4;

const DEFAULT_REVIEW_CONFIG: ReviewSchedulerConfig = {
  incorrectIntervalDays: 0,
  hintAssistedIntervalDays: 1,
  cleanBaseDays: 3,
  maxIntervalDays: 14,
  prioritizeFailed: true,
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const FORBIDDEN_RECORD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isSafeRecordKey(key: string): boolean {
  return key.length > 0 && key.length <= 160 && !FORBIDDEN_RECORD_KEYS.has(key);
}

const ACCIDENTAL_SECRET_PATTERNS: readonly RegExp[] = [
  /AIza[0-9A-Za-z_-]{20,}/g,
  /sk-ant-[0-9A-Za-z_-]{12,}/g,
  /sk-or-v1-[0-9A-Za-z_-]{12,}/g,
  /sk-proj-[0-9A-Za-z_-]{12,}/g,
  /sk-[0-9A-Za-z_-]{16,}/g,
  /gsk_[0-9A-Za-z_-]{16,}/g,
  /ghp_[0-9A-Za-z]{20,}/g,
  /github_pat_[0-9A-Za-z_]{20,}/g,
  /hf_[0-9A-Za-z]{20,}/g,
];

function scrubAccidentalSecrets(text: string): string {
  let clean = text;
  for (const pat of ACCIDENTAL_SECRET_PATTERNS) {
    clean = clean.replace(pat, '[REDACTED_SECRET]');
  }
  return clean;
}

function sanitizeReviewConfigLocal(
  raw?: Partial<ReviewSchedulerConfig>
): ReviewSchedulerConfig {
  const incorrect =
    typeof raw?.incorrectIntervalDays === 'number' && Number.isFinite(raw.incorrectIntervalDays)
      ? Math.max(0, Math.min(3, Math.floor(raw.incorrectIntervalDays)))
      : DEFAULT_REVIEW_CONFIG.incorrectIntervalDays;

  const hinted =
    typeof raw?.hintAssistedIntervalDays === 'number' && Number.isFinite(raw.hintAssistedIntervalDays)
      ? Math.max(0, Math.min(7, Math.floor(raw.hintAssistedIntervalDays)))
      : DEFAULT_REVIEW_CONFIG.hintAssistedIntervalDays;

  const cleanBase =
    typeof raw?.cleanBaseDays === 'number' && Number.isFinite(raw.cleanBaseDays)
      ? Math.max(1, Math.min(14, Math.floor(raw.cleanBaseDays)))
      : DEFAULT_REVIEW_CONFIG.cleanBaseDays;

  const maxInterval =
    typeof raw?.maxIntervalDays === 'number' && Number.isFinite(raw.maxIntervalDays)
      ? Math.max(cleanBase, Math.min(60, Math.floor(raw.maxIntervalDays)))
      : Math.max(cleanBase, DEFAULT_REVIEW_CONFIG.maxIntervalDays);

  return {
    incorrectIntervalDays: incorrect,
    hintAssistedIntervalDays: hinted,
    cleanBaseDays: cleanBase,
    maxIntervalDays: maxInterval,
    prioritizeFailed:
      typeof raw?.prioritizeFailed === 'boolean'
        ? raw.prioritizeFailed
        : DEFAULT_REVIEW_CONFIG.prioritizeFailed,
  };
}

function createEmptyLearnerState(onboardingCompleted = false): LearnerState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    osProfile: {
      track: 'linux',
      windowsMode: 'powershell_with_wsl_bridge',
      onboardingCompleted,
      selectedAt: null,
    },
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

/**
 * Pure server-safe sanitizer for incoming LearnerState JSON objects.
 */
export function sanitizeIncomingLearnerState(raw: unknown): LearnerState {
  if (!isPlainObject(raw)) return createEmptyLearnerState(false);

  const completedBlockIds: Record<string, string[]> = {};
  if (isPlainObject(raw.completedBlockIds)) {
    for (const [slug, ids] of Object.entries(raw.completedBlockIds)) {
      if (isSafeRecordKey(slug) && Array.isArray(ids)) {
        completedBlockIds[slug] = ids.filter((x): x is string => typeof x === 'string');
      }
    }
  }

  const openedLessons: Record<string, number> = {};
  if (isPlainObject(raw.openedLessons)) {
    for (const [slug, ts] of Object.entries(raw.openedLessons)) {
      if (isSafeRecordKey(slug) && typeof ts === 'number' && Number.isFinite(ts) && ts > 0) {
        openedLessons[slug] = ts;
      }
    }
  }

  const lastVisitedBlockIndex: Record<string, number> = {};
  if (isPlainObject(raw.lastVisitedBlockIndex)) {
    for (const [slug, idx] of Object.entries(raw.lastVisitedBlockIndex)) {
      if (isSafeRecordKey(slug) && typeof idx === 'number' && Number.isFinite(idx) && idx >= 0) {
        lastVisitedBlockIndex[slug] = Math.floor(idx);
      }
    }
  }

  const reflections: Record<string, string> = {};
  if (isPlainObject(raw.reflections)) {
    for (const [slug, text] of Object.entries(raw.reflections)) {
      if (isSafeRecordKey(slug) && typeof text === 'string') {
        reflections[slug] = scrubAccidentalSecrets(text.slice(0, 8000));
      }
    }
  }

  const attempts: LearnerState['attempts'] = {};
  if (isPlainObject(raw.attempts)) {
    for (const [qid, rec] of Object.entries(raw.attempts)) {
      if (!isSafeRecordKey(qid)) continue;
      if (
        isPlainObject(rec) &&
        typeof rec.questionId === 'string' &&
        (rec.correctness === 'correct' ||
          rec.correctness === 'partial' ||
          rec.correctness === 'incorrect') &&
        typeof rec.timestamp === 'number' &&
        typeof rec.nextReviewAt === 'number'
      ) {
        let fsrs: AttemptRecord['fsrs'] = undefined;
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
          assessmentMode: rec.assessmentMode === 'self_rubric' ? 'self_rubric' : 'objective',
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
  if (Array.isArray(raw.attemptHistory)) {
    for (const item of raw.attemptHistory.slice(0, 100)) {
      if (
        isPlainObject(item) &&
        typeof item.id === 'string' &&
        typeof item.questionId === 'string' &&
        (item.correctness === 'correct' ||
          item.correctness === 'partial' ||
          item.correctness === 'incorrect') &&
        typeof item.timestamp === 'number'
      ) {
        attemptHistory.push({
          id: item.id,
          questionId: item.questionId,
          correctness: item.correctness,
          assessmentMode: item.assessmentMode === 'self_rubric' ? 'self_rubric' : 'objective',
          hintCount: typeof item.hintCount === 'number' ? item.hintCount : 0,
          timestamp: item.timestamp,
          intervalDays: typeof item.intervalDays === 'number' ? item.intervalDays : 0,
          isDemo: Boolean(item.isDemo),
        });
      }
    }
  }

  const completedLabs = Array.isArray(raw.completedLabs)
    ? raw.completedLabs.filter((x): x is string => typeof x === 'string')
    : [];
  const completedExercises = Array.isArray(raw.completedExercises)
    ? raw.completedExercises.filter((x): x is string => typeof x === 'string')
    : [];
  const completedPythonChallenges = Array.isArray(raw.completedPythonChallenges)
    ? raw.completedPythonChallenges.filter((x): x is string => typeof x === 'string')
    : [];

  const completedIncidents: Record<string, IncidentCompletionRecord> = {};
  if (isPlainObject(raw.completedIncidents)) {
    for (const [id, rec] of Object.entries(raw.completedIncidents)) {
      if (
        isSafeRecordKey(id) &&
        isPlainObject(rec) &&
        typeof rec.incidentId === 'string' &&
        typeof rec.solvedAt === 'number' &&
        typeof rec.rootCauseId === 'string' &&
        typeof rec.postmortem === 'string'
      ) {
        completedIncidents[id] = {
          incidentId: rec.incidentId,
          solvedAt: rec.solvedAt,
          rootCauseId: rec.rootCauseId,
          postmortem: scrubAccidentalSecrets(rec.postmortem.slice(0, 4000)),
        };
      }
    }
  }

  const diagnosticResults: Record<string, DiagnosticResultRecord> = {};
  if (isPlainObject(raw.diagnosticResults)) {
    for (const [code, rec] of Object.entries(raw.diagnosticResults)) {
      if (
        isSafeRecordKey(code) &&
        isPlainObject(rec) &&
        typeof rec.courseCode === 'string' &&
        typeof rec.score === 'number' &&
        typeof rec.total === 'number' &&
        typeof rec.passed === 'boolean' &&
        typeof rec.completedAt === 'number'
      ) {
        diagnosticResults[code] = {
          courseCode: rec.courseCode,
          score: rec.score,
          total: rec.total,
          passed: rec.passed,
          completedAt: rec.completedAt,
        };
      }
    }
  }

  const projects: Record<string, ProjectProgress> = {};
  if (isPlainObject(raw.projects)) {
    for (const [slug, p] of Object.entries(raw.projects)) {
      if (isSafeRecordKey(slug) && isPlainObject(p)) {
        projects[slug] = {
          completedMilestones: Array.isArray(p.completedMilestones)
            ? p.completedMilestones.filter((x): x is string => typeof x === 'string')
            : [],
          completedDeliverables: Array.isArray(p.completedDeliverables)
            ? p.completedDeliverables.filter((x): x is string => typeof x === 'string')
            : [],
          artifactUrl:
            typeof p.artifactUrl === 'string'
              ? scrubAccidentalSecrets(p.artifactUrl.slice(0, 500))
              : '',
          reflectionNote:
            typeof p.reflectionNote === 'string'
              ? scrubAccidentalSecrets(p.reflectionNote.slice(0, 8000))
              : '',
          submittedAt: typeof p.submittedAt === 'number' ? p.submittedAt : undefined,
        };
      }
    }
  }

  const rawOs = isPlainObject(raw.osProfile) ? raw.osProfile : null;
  const osProfile: LearnerOsProfile = {
    track: rawOs?.track === 'windows' ? 'windows' : 'linux',
    windowsMode:
      rawOs?.windowsMode === 'wsl2_ubuntu' ? 'wsl2_ubuntu' : 'powershell_with_wsl_bridge',
    onboardingCompleted:
      typeof rawOs?.onboardingCompleted === 'boolean' ? rawOs.onboardingCompleted : true,
    selectedAt:
      typeof rawOs?.selectedAt === 'number' && Number.isFinite(rawOs.selectedAt)
        ? rawOs.selectedAt
        : null,
  };

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    osProfile,
    completedBlockIds,
    openedLessons,
    lastVisitedLessonSlug:
      typeof raw.lastVisitedLessonSlug === 'string'
        ? raw.lastVisitedLessonSlug
        : 'aib-100-linux-files-terminal',
    lastVisitedBlockIndex,
    reflections,
    attempts,
    attemptHistory,
    reviewConfig: sanitizeReviewConfigLocal(
      isPlainObject(raw.reviewConfig) ? (raw.reviewConfig as Partial<ReviewSchedulerConfig>) : undefined
    ),
    completedLabs,
    completedExercises,
    completedPythonChallenges,
    completedIncidents,
    diagnosticResults,
    projects,
    demoReviewLoaded: Boolean(raw.demoReviewLoaded),
  };
}

function uniqueStrings(a: readonly string[] = [], b: readonly string[] = []): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of [...a, ...b]) {
    if (typeof item === 'string' && item.length > 0 && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

function mergeOsProfiles(local: LearnerOsProfile, cloud: LearnerOsProfile): LearnerOsProfile {
  const localTs = local.selectedAt ?? 0;
  const cloudTs = cloud.selectedAt ?? 0;
  const winner = localTs >= cloudTs ? local : cloud;
  return {
    track: winner.track === 'windows' ? 'windows' : 'linux',
    windowsMode:
      winner.windowsMode === 'wsl2_ubuntu' ? 'wsl2_ubuntu' : 'powershell_with_wsl_bridge',
    onboardingCompleted: Boolean(local.onboardingCompleted || cloud.onboardingCompleted),
    selectedAt: Math.max(localTs, cloudTs) || null,
  };
}

function mergeAttemptRecord(a?: AttemptRecord, b?: AttemptRecord): AttemptRecord | undefined {
  if (!a) return b;
  if (!b) return a;
  if (a.isDemo && !b.isDemo) return b;
  if (b.isDemo && !a.isDemo) return a;
  return a.timestamp >= b.timestamp ? a : b;
}

function mergeProjectProgress(a?: ProjectProgress, b?: ProjectProgress): ProjectProgress {
  const local = a ?? {
    completedMilestones: [],
    completedDeliverables: [],
    artifactUrl: '',
    reflectionNote: '',
  };
  const cloud = b ?? {
    completedMilestones: [],
    completedDeliverables: [],
    artifactUrl: '',
    reflectionNote: '',
  };

  const submittedAt =
    local.submittedAt && cloud.submittedAt
      ? Math.max(local.submittedAt, cloud.submittedAt)
      : local.submittedAt ?? cloud.submittedAt;

  return {
    completedMilestones: uniqueStrings(local.completedMilestones, cloud.completedMilestones),
    completedDeliverables: uniqueStrings(local.completedDeliverables, cloud.completedDeliverables),
    artifactUrl: local.artifactUrl.trim() || cloud.artifactUrl.trim(),
    reflectionNote:
      local.reflectionNote.trim().length >= cloud.reflectionNote.trim().length
        ? local.reflectionNote
        : cloud.reflectionNote,
    ...(submittedAt ? { submittedAt } : {}),
  };
}

/**
 * Non-destructive union + last-write-wins merge between local browser state and cloud state.
 * Guarantees that signing in from any device never erases prior guest progress.
 */
export function mergeLearnerStates(
  local: LearnerState,
  cloud: LearnerState | null | undefined
): LearnerState {
  if (!cloud) {
    return {
      ...createEmptyLearnerState(local.osProfile?.onboardingCompleted ?? false),
      ...local,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      reviewConfig: sanitizeReviewConfigLocal(local.reviewConfig),
    };
  }

  const completedBlockIds: Record<string, string[]> = {};
  const allBlockSlugs = new Set([
    ...Object.keys(local.completedBlockIds ?? {}),
    ...Object.keys(cloud.completedBlockIds ?? {}),
  ]);
  for (const slug of allBlockSlugs) {
    completedBlockIds[slug] = uniqueStrings(
      local.completedBlockIds?.[slug],
      cloud.completedBlockIds?.[slug]
    );
  }

  const openedLessons: Record<string, number> = {};
  const allOpenSlugs = new Set([
    ...Object.keys(local.openedLessons ?? {}),
    ...Object.keys(cloud.openedLessons ?? {}),
  ]);
  for (const slug of allOpenSlugs) {
    const lTs = local.openedLessons?.[slug];
    const cTs = cloud.openedLessons?.[slug];
    if (lTs && cTs) openedLessons[slug] = Math.min(lTs, cTs);
    else if (lTs) openedLessons[slug] = lTs;
    else if (cTs) openedLessons[slug] = cTs;
  }

  const lastVisitedBlockIndex: Record<string, number> = {};
  const allIndexSlugs = new Set([
    ...Object.keys(local.lastVisitedBlockIndex ?? {}),
    ...Object.keys(cloud.lastVisitedBlockIndex ?? {}),
  ]);
  for (const slug of allIndexSlugs) {
    const lIdx = local.lastVisitedBlockIndex?.[slug] ?? 0;
    const cIdx = cloud.lastVisitedBlockIndex?.[slug] ?? 0;
    lastVisitedBlockIndex[slug] = Math.max(lIdx, cIdx);
  }

  const reflections: Record<string, string> = {};
  const allReflectionSlugs = new Set([
    ...Object.keys(local.reflections ?? {}),
    ...Object.keys(cloud.reflections ?? {}),
  ]);
  for (const slug of allReflectionSlugs) {
    const lRef = local.reflections?.[slug] ?? '';
    const cRef = cloud.reflections?.[slug] ?? '';
    reflections[slug] = lRef.trim().length >= cRef.trim().length ? lRef : cRef;
  }

  const attempts: Record<string, AttemptRecord> = {};
  const allQids = new Set([
    ...Object.keys(local.attempts ?? {}),
    ...Object.keys(cloud.attempts ?? {}),
  ]);
  for (const qid of allQids) {
    const merged = mergeAttemptRecord(local.attempts?.[qid], cloud.attempts?.[qid]);
    if (merged) attempts[qid] = merged;
  }

  const historyMap = new Map<string, AttemptHistoryEntry>();
  for (const entry of [...(cloud.attemptHistory ?? []), ...(local.attemptHistory ?? [])]) {
    if (entry && typeof entry.id === 'string') {
      historyMap.set(entry.id, entry);
    }
  }
  const attemptHistory = Array.from(historyMap.values())
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 100);

  const completedIncidents: Record<string, IncidentCompletionRecord> = {};
  const allIncidentIds = new Set([
    ...Object.keys(local.completedIncidents ?? {}),
    ...Object.keys(cloud.completedIncidents ?? {}),
  ]);
  for (const id of allIncidentIds) {
    const lInc = local.completedIncidents?.[id];
    const cInc = cloud.completedIncidents?.[id];
    if (lInc && cInc) {
      completedIncidents[id] = lInc.solvedAt >= cInc.solvedAt ? lInc : cInc;
    } else if (lInc) {
      completedIncidents[id] = lInc;
    } else if (cInc) {
      completedIncidents[id] = cInc;
    }
  }

  const diagnosticResults: Record<string, DiagnosticResultRecord> = {};
  const allDiagCourses = new Set([
    ...Object.keys(local.diagnosticResults ?? {}),
    ...Object.keys(cloud.diagnosticResults ?? {}),
  ]);
  for (const code of allDiagCourses) {
    const lDiag = local.diagnosticResults?.[code];
    const cDiag = cloud.diagnosticResults?.[code];
    if (lDiag && cDiag) {
      diagnosticResults[code] = lDiag.completedAt >= cDiag.completedAt ? lDiag : cDiag;
    } else if (lDiag) {
      diagnosticResults[code] = lDiag;
    } else if (cDiag) {
      diagnosticResults[code] = cDiag;
    }
  }

  const projects: Record<string, ProjectProgress> = {};
  const allProjectSlugs = new Set([
    ...Object.keys(local.projects ?? {}),
    ...Object.keys(cloud.projects ?? {}),
  ]);
  for (const slug of allProjectSlugs) {
    projects[slug] = mergeProjectProgress(local.projects?.[slug], cloud.projects?.[slug]);
  }

  const hasDemoAttempts = Object.values(attempts).some((a) => a.isDemo);

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    osProfile: mergeOsProfiles(local.osProfile, cloud.osProfile),
    completedBlockIds,
    openedLessons,
    lastVisitedLessonSlug: local.lastVisitedLessonSlug || cloud.lastVisitedLessonSlug,
    lastVisitedBlockIndex,
    reflections,
    attempts,
    attemptHistory,
    reviewConfig: sanitizeReviewConfigLocal(local.reviewConfig ?? cloud.reviewConfig),
    completedLabs: uniqueStrings(local.completedLabs, cloud.completedLabs),
    completedExercises: uniqueStrings(local.completedExercises, cloud.completedExercises),
    completedPythonChallenges: uniqueStrings(
      local.completedPythonChallenges,
      cloud.completedPythonChallenges
    ),
    completedIncidents,
    diagnosticResults,
    projects,
    demoReviewLoaded: hasDemoAttempts,
  };
}
