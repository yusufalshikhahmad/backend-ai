import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_SCHEMA_VERSION,
  DEFAULT_LEARNER_STATE,
  PREFERENCE_STORAGE_KEYS,
  createDefaultLearnerState,
  parseAndMigrateLearnerState,
} from './learnerStore';

test('returns default state for null or corrupted JSON', () => {
  assert.deepEqual(parseAndMigrateLearnerState(null), DEFAULT_LEARNER_STATE);
  assert.deepEqual(parseAndMigrateLearnerState('{corrupted-json'), DEFAULT_LEARNER_STATE);
  assert.deepEqual(parseAndMigrateLearnerState('"just-a-string"'), DEFAULT_LEARNER_STATE);
});

test('createDefaultLearnerState returns isolated fresh state objects', () => {
  const a = createDefaultLearnerState();
  const b = createDefaultLearnerState();
  a.completedLabs.push('linux-aib100');
  a.completedBlockIds['test'] = ['b1'];
  assert.deepEqual(b.completedLabs, []);
  assert.deepEqual(b.completedBlockIds, {});
  assert.deepEqual(DEFAULT_LEARNER_STATE.completedLabs, []);
  assert.ok(PREFERENCE_STORAGE_KEYS.includes('ai_eng_lang'));
  assert.ok(PREFERENCE_STORAGE_KEYS.includes('ai_eng_theme'));
  assert.ok(PREFERENCE_STORAGE_KEYS.includes('ai_eng_reduced_motion'));
});

test('migrates unversioned v1 state cleanly to schemaVersion 2 and sanitizes invalid entries', () => {
  const v1Raw = JSON.stringify({
    completedBlockIds: {
      'aib-100-linux-files-terminal': ['b1-outcome', 123, null],
    },
    lastVisitedBlockIndex: {
      'aib-100-linux-files-terminal': 2,
      bad: -5,
    },
    completedLabs: ['linux-aib100', 42],
    attempts: {
      'q-aib100-pwd-vs-ls': {
        questionId: 'q-aib100-pwd-vs-ls',
        correctness: 'correct',
        timestamp: 1000,
        nextReviewAt: 2000,
      },
      broken: {
        questionId: 'broken',
        correctness: 'unknown_status',
      },
    },
  });

  const migrated = parseAndMigrateLearnerState(v1Raw);
  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.deepEqual(migrated.completedBlockIds['aib-100-linux-files-terminal'], ['b1-outcome']);
  assert.equal(migrated.lastVisitedBlockIndex['aib-100-linux-files-terminal'], 2);
  assert.equal(migrated.lastVisitedBlockIndex['bad'], undefined);
  assert.deepEqual(migrated.completedLabs, ['linux-aib100']);
  assert.deepEqual(migrated.completedExercises, []);
  assert.equal(migrated.attempts['q-aib100-pwd-vs-ls']?.assessmentMode, 'objective');
  assert.equal(migrated.attempts['broken'], undefined);
});

test('preserves valid completedExercises during v2 state load and filters non-strings', () => {
  const raw = JSON.stringify({
    schemaVersion: 2,
    completedExercises: ['ex-aib100-nav-tree', 99, 'ex-aib100-env-config'],
  });
  const loaded = parseAndMigrateLearnerState(raw);
  assert.equal(loaded.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.deepEqual(loaded.completedExercises, ['ex-aib100-nav-tree', 'ex-aib100-env-config']);
  assert.deepEqual(loaded.openedLessons, {});
  assert.deepEqual(loaded.attemptHistory, []);
  assert.equal(loaded.reviewConfig.cleanBaseDays, 3);
});

test('migrates v3 openedLessons, attemptHistory, and reviewConfig cleanly while sanitizing invalid entries', () => {
  const raw = JSON.stringify({
    schemaVersion: 3,
    openedLessons: {
      'aib-100-linux-files-terminal': 1700000000000,
      invalid: -10,
    },
    attemptHistory: [
      {
        id: 'h1',
        questionId: 'q-aib100-pwd-vs-ls',
        correctness: 'correct',
        assessmentMode: 'objective',
        hintCount: 0,
        timestamp: 1700000000000,
        intervalDays: 3,
      },
      { bad: true },
    ],
    reviewConfig: {
      incorrectIntervalDays: 1,
      cleanBaseDays: 5,
      maxIntervalDays: 20,
      prioritizeFailed: false,
    },
  });
  const loaded = parseAndMigrateLearnerState(raw);
  assert.equal(loaded.openedLessons['aib-100-linux-files-terminal'], 1700000000000);
  assert.equal(loaded.openedLessons['invalid'], undefined);
  assert.equal(loaded.attemptHistory.length, 1);
  assert.equal(loaded.attemptHistory[0].questionId, 'q-aib100-pwd-vs-ls');
  assert.equal(loaded.reviewConfig.cleanBaseDays, 5);
  assert.equal(loaded.reviewConfig.prioritizeFailed, false);
});

