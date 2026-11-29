import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_SCHEMA_VERSION,
  PREFERENCE_STORAGE_KEYS,
  createDefaultLearnerState,
  createDefaultOsProfile,
  parseAndMigrateLearnerState,
} from './learnerStore';

test('schema version is v4 and PREFERENCE_STORAGE_KEYS includes ai_eng_os_track', () => {
  assert.equal(CURRENT_SCHEMA_VERSION, 4);
  assert.ok(PREFERENCE_STORAGE_KEYS.includes('ai_eng_os_track'));
});

test('fresh default learner starts with onboardingCompleted=false so first-visit OS canvas renders', () => {
  const fresh = createDefaultLearnerState(false);
  assert.equal(fresh.schemaVersion, 4);
  assert.equal(fresh.osProfile.track, 'linux');
  assert.equal(fresh.osProfile.windowsMode, 'powershell_with_wsl_bridge');
  assert.equal(fresh.osProfile.onboardingCompleted, false);
});

test('parseAndMigrateLearnerState upgrades legacy v3 records to v4 with onboardingCompleted=true and preserves progress', () => {
  const legacyV3 = {
    schemaVersion: 3,
    completedBlockIds: { 'aib-100-linux-files-terminal': ['l1-why', 'l1-outcomes'] },
    completedExercises: ['ex-aib100-nav-tree'],
    completedLabs: [],
    attempts: {},
    attemptHistory: [],
    reflections: { 'aib-100-linux-files-terminal': 'Anchor paths via APP_ROOT.' },
    projects: {},
    openedLessons: { 'aib-100-linux-files-terminal': 1700000000000 },
    lastVisitedBlockIndex: { 'aib-100-linux-files-terminal': 2 },
  };

  const migrated = parseAndMigrateLearnerState(JSON.stringify(legacyV3));
  assert.equal(migrated.schemaVersion, 4);
  assert.equal(migrated.osProfile.onboardingCompleted, true);
  assert.equal(migrated.osProfile.track, 'linux');
  assert.deepEqual(migrated.completedBlockIds['aib-100-linux-files-terminal'], ['l1-why', 'l1-outcomes']);
  assert.deepEqual(migrated.completedExercises, ['ex-aib100-nav-tree']);
});

test('parseAndMigrateLearnerState preserves explicit Windows OS profile across reloads', () => {
  const savedV4 = {
    ...createDefaultLearnerState(true),
    osProfile: {
      ...createDefaultOsProfile(true),
      track: 'windows',
      windowsMode: 'wsl2_ubuntu',
      selectedAt: 1730000000000,
    },
  };

  const migrated = parseAndMigrateLearnerState(JSON.stringify(savedV4));
  assert.equal(migrated.osProfile.track, 'windows');
  assert.equal(migrated.osProfile.windowsMode, 'wsl2_ubuntu');
  assert.equal(migrated.osProfile.onboardingCompleted, true);
  assert.equal(migrated.osProfile.selectedAt, 1730000000000);
});
