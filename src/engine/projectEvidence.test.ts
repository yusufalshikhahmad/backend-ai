import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LEARNER_STATE } from '../state/learnerStore';
import { LESSONS, PROJECTS } from '../data/lessonsAndProjects';
import { AIB100_LAB_EXERCISES_ORDER } from '../data/terminalExercises';
import {
  AIB100_LESSON_SLUGS_ORDER,
  evaluateProjectReadiness,
  getAib100ProgressSummary,
  isValidArtifactUrl,
} from './projectEvidence';

test('project never reaches evidence_ready from empty or partial progress', () => {
  const proj = PROJECTS[0];
  const emptyReport = evaluateProjectReadiness(proj, DEFAULT_LEARNER_STATE, LESSONS);
  assert.equal(emptyReport.status, 'not_started');
  assert.equal(emptyReport.isEvidenceReady, false);

  const partial = {
    ...DEFAULT_LEARNER_STATE,
    completedExercises: ['ex-aib100-nav-tree'],
    projects: {
      [proj.slug]: {
        completedMilestones: ['ms-1'],
        completedDeliverables: ['ms-1-0', 'ms-1-1'],
        artifactUrl: 'https://github.com/example/aib100',
        reflectionNote: 'Fixed permissions and organized workspace.',
        submittedAt: Date.now(),
      },
    },
  };
  const partialReport = evaluateProjectReadiness(proj, partial, LESSONS);
  assert.equal(partialReport.status, 'in_progress');
  assert.equal(partialReport.isEvidenceReady, false);
});

test('project reaches evidence_ready only when lessons, exercises, deliverables, URL, notes, and submit are present', () => {
  const proj = PROJECTS[0];
  const completedBlockIds: Record<string, string[]> = {};
  for (const slug of AIB100_LESSON_SLUGS_ORDER) {
    completedBlockIds[slug] = LESSONS[slug].blocks.map((b) => b.id);
  }
  const allDeliverables = proj.milestones.flatMap((ms) => ms.deliverables.map((_, i) => `${ms.id}-${i}`));

  const unsubmittedState = {
    ...DEFAULT_LEARNER_STATE,
    completedBlockIds,
    completedExercises: [...AIB100_LAB_EXERCISES_ORDER],
    projects: {
      [proj.slug]: {
        completedMilestones: proj.milestones.map((m) => m.id),
        completedDeliverables: allDeliverables,
        artifactUrl: 'https://github.com/example/aib100-service',
        reflectionNote: 'Verified chmod 600, .gitignore, log triage, and MODEL_API_KEY startup.',
      },
    },
  };

  const draftReport = evaluateProjectReadiness(proj, unsubmittedState, LESSONS);
  assert.equal(draftReport.isEvidenceReady, true);
  assert.equal(draftReport.isSubmitted, false);
  assert.equal(draftReport.status, 'in_progress');

  const completeState = {
    ...unsubmittedState,
    projects: {
      [proj.slug]: {
        ...unsubmittedState.projects[proj.slug],
        submittedAt: Date.now(),
      },
    },
  };

  const readyReport = evaluateProjectReadiness(proj, completeState, LESSONS);
  assert.equal(readyReport.isEvidenceReady, true);
  assert.equal(readyReport.status, 'evidence_ready');
  assert.equal(readyReport.completedMilestonesCount, 4);
});

test('isValidArtifactUrl enforces real http/https URLs with dotted hosts', () => {
  assert.equal(isValidArtifactUrl('https://github.com/user/repo'), true);
  assert.equal(isValidArtifactUrl('http://git.example.org/aib100'), true);
  assert.equal(isValidArtifactUrl('https://localhost'), false);
  assert.equal(isValidArtifactUrl('https://'), false);
  assert.equal(isValidArtifactUrl('javascript:alert(1)'), false);
  assert.equal(isValidArtifactUrl('ftp://files.example.com/a'), false);
});

test('getAib100ProgressSummary aggregates all 6 AIB-100 lessons and points to active lesson', () => {
  const initial = getAib100ProgressSummary(DEFAULT_LEARNER_STATE, LESSONS);
  assert.equal(initial.totalLessons, 6);
  assert.equal(initial.completedLessons, 0);
  assert.equal(initial.pct, 0);
  assert.equal(initial.activeLessonSlug, 'aib-100-linux-files-terminal');

  const afterLesson1 = {
    ...DEFAULT_LEARNER_STATE,
    lastVisitedLessonSlug: 'aib-100-linux-files-terminal',
    completedBlockIds: {
      'aib-100-linux-files-terminal': LESSONS['aib-100-linux-files-terminal'].blocks.map((b) => b.id),
    },
  };
  const mid = getAib100ProgressSummary(afterLesson1, LESSONS);
  assert.equal(mid.completedLessons, 1);
  assert.ok(mid.pct > 0 && mid.pct < 100);
  assert.equal(mid.activeLessonSlug, 'aib-100-files-env-secrets');
});

