import { LearnerState, LocalizedText, QuizQuestion } from '../types/academy';
import { getAttemptFsrsSnapshot } from './fsrsEngine';

export type SkillDomainStatus = 'untested' | 'needs_review' | 'hint_assisted' | 'mastered_independent';

export interface SkillDomainNode {
  id: string;
  label: LocalizedText;
  courseCode: string;
  lessonSlug: string;
  exerciseId?: string;
  matchTags: string[];
}

export interface SkillNodeEvaluation {
  domain: SkillDomainNode;
  status: SkillDomainStatus;
  masteryPct: number;
  independentCount: number;
  hintAssistedCount: number;
  totalChecks: number;
  avgRetrievabilityPct: number | null;
  exerciseDone: boolean;
}

export const AIB100_SKILL_DOMAINS: SkillDomainNode[] = [
  {
    id: 'os.filesystem_paths',
    label: { ar: 'نظام الملفات والمسارات (POSIX / Windows)', en: 'Filesystem & Paths (POSIX / Windows)' },
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-linux-files-terminal',
    exerciseId: 'ex-aib100-nav-tree',
    matchTags: ['paths', 'filesystem', 'navigation', 'dotfiles', 'cli'],
  },
  {
    id: 'secrets.env_hygiene',
    label: { ar: 'أمان الأسرار ومتغيرات البيئة (.env)', en: 'Secret Hygiene & Env Vars (.env)' },
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-files-env-secrets',
    exerciseId: 'ex-aib100-env-config',
    matchTags: ['env', 'secrets', 'gitignore', 'redirection'],
  },
  {
    id: 'permissions.pipes_logs',
    label: { ar: 'الصلاحيات والأنابيب وتحليل السجلات', en: 'Permissions, Pipes & Log Triage' },
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-permissions-pipes-logs',
    exerciseId: 'ex-aib100-logs-perms',
    matchTags: ['permissions', 'chmod', 'pipes', 'logs', 'processes'],
  },
  {
    id: 'python.venv_uv',
    label: { ar: 'عزل بيئات Python و uv و lockfiles', en: 'Python Isolation, uv & Lockfiles' },
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-python-toolchains',
    matchTags: ['python', 'venv', 'uv', 'toolchain', 'packaging'],
  },
  {
    id: 'gpu.cuda_vram',
    label: { ar: 'عتاد GPU و CUDA وحساب VRAM', en: 'GPU, CUDA & VRAM Budgeting' },
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-cpu-gpu-pytorch',
    matchTags: ['gpu', 'cuda', 'pytorch', 'vram', 'device'],
  },
  {
    id: 'docker.infra_debug',
    label: { ar: 'Docker ومكدس الخدمات المحلي وتشخيص 503', en: 'Docker, Local AI Stack & 503 Debug' },
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-local-ai-stack-debug',
    exerciseId: 'ex-aib100-debug-crash',
    matchTags: ['docker', 'volumes', 'ollama', 'pgvector', 'ports', 'debugging'],
  },
];

/**
 * Pure aggregator building the learner's Skill Knowledge Graph heatmap.
 * Strictly separates independent recall (0 hints) from hint-assisted attempts and decaying memory.
 */
export function evaluateSkillKnowledgeGraph(
  learner: LearnerState,
  questionsById: Record<string, QuizQuestion>,
  now: number = Date.now()
): SkillNodeEvaluation[] {
  const allQuestions = Object.values(questionsById);
  const testedOutAib100 = Boolean(learner.diagnosticResults?.['AIB-100']?.passed);

  return AIB100_SKILL_DOMAINS.map((domain) => {
    const matchedQuestions = allQuestions.filter(
      (q) =>
        q.lessonId === domain.lessonSlug ||
        q.skillTags.some((t) => domain.matchTags.includes(t.toLowerCase()))
    );

    const exerciseDone = domain.exerciseId ? learner.completedExercises.includes(domain.exerciseId) : false;
    const completedLessonBlocks = (learner.completedBlockIds[domain.lessonSlug] ?? []).length;

    let independentCount = 0;
    let hintAssistedCount = 0;
    let incorrectOrDueCount = 0;
    const retrievabilities: number[] = [];

    for (const q of matchedQuestions) {
      const attempt = learner.attempts[q.id];
      if (!attempt || attempt.isDemo) continue;
      const snap = getAttemptFsrsSnapshot(attempt, now);
      retrievabilities.push(snap.retrievabilityPct);

      if (attempt.correctness === 'incorrect' || attempt.correctness === 'partial' || attempt.nextReviewAt <= now) {
        incorrectOrDueCount += 1;
      } else if (attempt.hintCount === 0) {
        independentCount += 1;
      } else {
        hintAssistedCount += 1;
      }
    }

    const totalChecks = Math.max(1, matchedQuestions.length + (domain.exerciseId ? 1 : 0));
    const weightedPoints = independentCount + hintAssistedCount * 0.65 + (exerciseDone ? 1 : 0);
    let masteryPct = Math.min(100, Math.round((weightedPoints / totalChecks) * 100));

    if (masteryPct === 0 && completedLessonBlocks > 0) {
      masteryPct = Math.min(25, completedLessonBlocks * 5);
    }
    if (testedOutAib100 && masteryPct < 85) {
      masteryPct = 85;
    }

    const avgRetrievabilityPct =
      retrievabilities.length > 0
        ? Math.round(retrievabilities.reduce((a, b) => a + b, 0) / retrievabilities.length)
        : null;

    let status: SkillDomainStatus;
    if (testedOutAib100 && incorrectOrDueCount === 0) {
      status = 'mastered_independent';
    } else if (incorrectOrDueCount > 0) {
      status = 'needs_review';
    } else if (independentCount > 0 && independentCount >= matchedQuestions.length && (!domain.exerciseId || exerciseDone)) {
      status = 'mastered_independent';
    } else if (hintAssistedCount > 0 || exerciseDone || independentCount > 0 || completedLessonBlocks > 0) {
      status = 'hint_assisted';
    } else {
      status = 'untested';
    }

    return {
      domain,
      status,
      masteryPct,
      independentCount,
      hintAssistedCount,
      totalChecks,
      avgRetrievabilityPct,
      exerciseDone,
    };
  });
}
