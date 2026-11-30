import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultLearnerState } from '../state/learnerStore.ts';
import { mergeLearnerStates } from './syncMerge.ts';

test('mergeLearnerStates performs non-destructive union of blocks, labs, exercises, and python challenges', () => {
  const local = createDefaultLearnerState(true);
  local.osProfile = {
    track: 'windows',
    windowsMode: 'powershell_with_wsl_bridge',
    onboardingCompleted: true,
    selectedAt: 2000,
  };
  local.completedBlockIds = { 'aib-100-linux-files-terminal': ['b1', 'b2'] };
  local.completedLabs = ['linux-aib100'];
  local.completedExercises = ['ex-1'];
  local.completedPythonChallenges = ['py-aib100-env-parse'];

  const cloud = createDefaultLearnerState(true);
  cloud.osProfile = {
    track: 'linux',
    windowsMode: 'powershell_with_wsl_bridge',
    onboardingCompleted: true,
    selectedAt: 1000,
  };
  cloud.completedBlockIds = {
    'aib-100-linux-files-terminal': ['b2', 'b3'],
    'aib-101-python-data-engineering': ['b1'],
  };
  cloud.completedLabs = ['python-sandbox'];
  cloud.completedExercises = ['ex-2'];
  cloud.completedPythonChallenges = ['py-aib302-chunker'];

  const merged = mergeLearnerStates(local, cloud);

  assert.equal(merged.osProfile.track, 'windows');
  assert.deepEqual(merged.completedBlockIds['aib-100-linux-files-terminal'].sort(), ['b1', 'b2', 'b3']);
  assert.deepEqual(merged.completedBlockIds['aib-101-python-data-engineering'], ['b1']);
  assert.deepEqual(merged.completedLabs.sort(), ['linux-aib100', 'python-sandbox']);
  assert.deepEqual(merged.completedExercises.sort(), ['ex-1', 'ex-2']);
  assert.deepEqual(merged.completedPythonChallenges?.sort(), ['py-aib100-env-parse', 'py-aib302-chunker']);
});

test('mergeLearnerStates prefers real attempts over demo attempts and newer timestamp on conflict', () => {
  const local = createDefaultLearnerState(true);
  local.attempts = {
    q1: {
      questionId: 'q1',
      correctness: 'correct',
      assessmentMode: 'objective',
      hintCount: 0,
      timestamp: 5000,
      nextReviewAt: 9000,
      intervalDays: 4,
    },
    q2: {
      questionId: 'q2',
      correctness: 'incorrect',
      assessmentMode: 'objective',
      hintCount: 1,
      timestamp: 9999,
      nextReviewAt: 10000,
      intervalDays: 0,
      isDemo: true,
    },
  };

  const cloud = createDefaultLearnerState(true);
  cloud.attempts = {
    q1: {
      questionId: 'q1',
      correctness: 'incorrect',
      assessmentMode: 'objective',
      hintCount: 2,
      timestamp: 3000,
      nextReviewAt: 4000,
      intervalDays: 1,
    },
    q2: {
      questionId: 'q2',
      correctness: 'correct',
      assessmentMode: 'objective',
      hintCount: 0,
      timestamp: 2000,
      nextReviewAt: 8000,
      intervalDays: 3,
      isDemo: false,
    },
  };

  const merged = mergeLearnerStates(local, cloud);
  assert.equal(merged.attempts.q1.correctness, 'correct');
  assert.equal(merged.attempts.q1.timestamp, 5000);
  assert.equal(merged.attempts.q2.correctness, 'correct');
  assert.equal(merged.attempts.q2.isDemo, false);
});

test('mergeLearnerStates unions project deliverables and keeps richest reflection note', () => {
  const local = createDefaultLearnerState(true);
  local.projects = {
    'aib-100-project': {
      completedMilestones: ['m1'],
      completedDeliverables: ['m1-0'],
      artifactUrl: 'https://github.com/student/ai-service',
      reflectionNote: 'Short note',
    },
  };

  const cloud = createDefaultLearnerState(true);
  cloud.projects = {
    'aib-100-project': {
      completedMilestones: ['m2'],
      completedDeliverables: ['m2-0'],
      artifactUrl: '',
      reflectionNote: 'Detailed engineering runbook explaining systemd restart loop root cause.',
      submittedAt: 7777,
    },
  };

  const merged = mergeLearnerStates(local, cloud);
  const p = merged.projects['aib-100-project'];
  assert.deepEqual(p.completedMilestones.sort(), ['m1', 'm2']);
  assert.deepEqual(p.completedDeliverables.sort(), ['m1-0', 'm2-0']);
  assert.equal(p.artifactUrl, 'https://github.com/student/ai-service');
  assert.match(p.reflectionNote, /systemd restart loop/);
  assert.equal(p.submittedAt, 7777);
});
