import {
  pgTable,
  text,
  boolean,
  integer,
  real,
  bigint,
  serial,
  timestamp,
  jsonb,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  uid: text('uid').primaryKey(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  photoUrl: text('photo_url'),
  role: text('role').notNull().default('learner'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const learnerPreferences = pgTable('learner_preferences', {
  userUid: text('user_uid')
    .primaryKey()
    .references(() => users.uid, { onDelete: 'cascade' }),
  osTrack: text('os_track').notNull().default('linux'),
  windowsMode: text('windows_mode').notNull().default('powershell_with_wsl_bridge'),
  lang: text('lang').notNull().default('ar'),
  theme: text('theme').notNull().default('dark'),
  reducedMotion: boolean('reduced_motion').notNull().default(false),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const learnerSnapshots = pgTable('learner_snapshots', {
  userUid: text('user_uid')
    .primaryKey()
    .references(() => users.uid, { onDelete: 'cascade' }),
  schemaVersion: integer('schema_version').notNull().default(4),
  stateJson: jsonb('state_json').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const lessonBlockProgress = pgTable(
  'lesson_block_progress',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    lessonSlug: text('lesson_slug').notNull(),
    blockId: text('block_id').notNull(),
    completedOnOs: text('completed_on_os').notNull().default('linux'),
    completedAt: timestamp('completed_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('lesson_block_progress_user_lesson_block_idx').on(
      table.userUid,
      table.lessonSlug,
      table.blockId
    ),
  ]
);

export const checkpointAttempts = pgTable(
  'checkpoint_attempts',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    questionId: text('question_id').notNull(),
    correctness: text('correctness').notNull(),
    assessmentMode: text('assessment_mode').notNull().default('objective'),
    hintCount: integer('hint_count').notNull().default(0),
    intervalDays: integer('interval_days').notNull().default(1),
    fsrsStability: real('fsrs_stability'),
    fsrsDifficulty: real('fsrs_difficulty'),
    nextReviewAt: bigint('next_review_at', { mode: 'number' }).notNull(),
    attemptedAt: bigint('attempted_at', { mode: 'number' }).notNull(),
  },
  (table) => [
    uniqueIndex('checkpoint_attempts_user_question_idx').on(
      table.userUid,
      table.questionId
    ),
  ]
);

export const projectSubmissions = pgTable(
  'project_submissions',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    projectSlug: text('project_slug').notNull(),
    repoUrl: text('repo_url').notNull().default(''),
    reflectionNote: text('reflection_note').notNull().default(''),
    verifiedMilestonesJson: jsonb('verified_milestones_json').notNull(),
    automatedCheckReportJson: jsonb('automated_check_report_json'),
    status: text('status').notNull().default('draft'),
    submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('project_submissions_user_project_idx').on(
      table.userUid,
      table.projectSlug
    ),
  ]
);
