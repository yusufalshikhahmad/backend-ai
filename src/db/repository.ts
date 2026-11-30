import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  users,
  learnerPreferences,
  learnerSnapshots,
  lessonBlockProgress,
  checkpointAttempts,
  projectSubmissions,
} from './schema.ts';
import type { LearnerState, Language, ThemeMode } from '../types/academy.ts';

export interface AuthUserInput {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
}

export interface PreferencesPayload {
  osTrack: 'linux' | 'windows';
  windowsMode: 'powershell_with_wsl_bridge' | 'wsl2_ubuntu';
  lang: Language;
  theme: ThemeMode;
  reducedMotion: boolean;
  onboardingCompleted: boolean;
}

export interface CloudUserBundle {
  user: {
    uid: string;
    email: string;
    displayName: string;
    photoUrl: string | null;
    role: string;
  };
  preferences: PreferencesPayload | null;
  learnerState: LearnerState | null;
  projectReports: Record<string, unknown>;
  updatedAt: string | null;
}

export async function upsertUser(input: AuthUserInput) {
  try {
    const now = new Date();
    const [row] = await db
      .insert(users)
      .values({
        uid: input.uid,
        email: input.email,
        displayName: input.displayName,
        photoUrl: input.photoUrl,
        role: 'learner',
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: input.email,
          displayName: input.displayName,
          photoUrl: input.photoUrl,
          updatedAt: now,
        },
      })
      .returning();
    return row;
  } catch (error) {
    throw new Error('Failed to synchronize user account record', { cause: error });
  }
}

export async function getUserCloudBundle(uid: string): Promise<CloudUserBundle | null> {
  try {
    const [userRow] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (!userRow) return null;

    const [prefRow] = await db
      .select()
      .from(learnerPreferences)
      .where(eq(learnerPreferences.userUid, uid))
      .limit(1);

    const [snapshotRow] = await db
      .select()
      .from(learnerSnapshots)
      .where(eq(learnerSnapshots.userUid, uid))
      .limit(1);

    const submissionRows = await db
      .select()
      .from(projectSubmissions)
      .where(eq(projectSubmissions.userUid, uid));

    const projectReports: Record<string, unknown> = {};
    for (const row of submissionRows) {
      if (row.automatedCheckReportJson) {
        projectReports[row.projectSlug] = row.automatedCheckReportJson;
      }
    }

    return {
      user: {
        uid: userRow.uid,
        email: userRow.email,
        displayName: userRow.displayName,
        photoUrl: userRow.photoUrl,
        role: userRow.role,
      },
      preferences: prefRow
        ? {
            osTrack: prefRow.osTrack === 'windows' ? 'windows' : 'linux',
            windowsMode:
              prefRow.windowsMode === 'wsl2_ubuntu'
                ? 'wsl2_ubuntu'
                : 'powershell_with_wsl_bridge',
            lang: prefRow.lang === 'en' ? 'en' : 'ar',
            theme: prefRow.theme === 'light' ? 'light' : 'dark',
            reducedMotion: prefRow.reducedMotion,
            onboardingCompleted: prefRow.onboardingCompleted,
          }
        : null,
      learnerState: snapshotRow ? (snapshotRow.stateJson as LearnerState) : null,
      projectReports,
      updatedAt: snapshotRow?.updatedAt ? snapshotRow.updatedAt.toISOString() : null,
    };
  } catch (error) {
    throw new Error('Failed to load cloud learning bundle', { cause: error });
  }
}

export async function saveUserPreferences(uid: string, prefs: PreferencesPayload) {
  try {
    const now = new Date();
    await db
      .insert(learnerPreferences)
      .values({
        userUid: uid,
        osTrack: prefs.osTrack,
        windowsMode: prefs.windowsMode,
        lang: prefs.lang,
        theme: prefs.theme,
        reducedMotion: prefs.reducedMotion,
        onboardingCompleted: prefs.onboardingCompleted,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: learnerPreferences.userUid,
        set: {
          osTrack: prefs.osTrack,
          windowsMode: prefs.windowsMode,
          lang: prefs.lang,
          theme: prefs.theme,
          reducedMotion: prefs.reducedMotion,
          onboardingCompleted: prefs.onboardingCompleted,
          updatedAt: now,
        },
      });
  } catch (error) {
    throw new Error('Failed to save user preferences', { cause: error });
  }
}

export async function saveMergedLearnerState(
  uid: string,
  state: LearnerState,
  prefs?: PreferencesPayload
): Promise<string> {
  try {
    const now = new Date();
    await db.transaction(async (tx) => {
      await tx
        .insert(learnerSnapshots)
        .values({
          userUid: uid,
          schemaVersion: state.schemaVersion,
          stateJson: state,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: learnerSnapshots.userUid,
          set: {
            schemaVersion: state.schemaVersion,
            stateJson: state,
            updatedAt: now,
          },
        });

      if (prefs) {
        await tx
          .insert(learnerPreferences)
          .values({
            userUid: uid,
            osTrack: prefs.osTrack,
            windowsMode: prefs.windowsMode,
            lang: prefs.lang,
            theme: prefs.theme,
            reducedMotion: prefs.reducedMotion,
            onboardingCompleted: prefs.onboardingCompleted,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: learnerPreferences.userUid,
            set: {
              osTrack: prefs.osTrack,
              windowsMode: prefs.windowsMode,
              lang: prefs.lang,
              theme: prefs.theme,
              reducedMotion: prefs.reducedMotion,
              onboardingCompleted: prefs.onboardingCompleted,
              updatedAt: now,
            },
          });
      }

      // Sync normalized lesson block progress rows
      const osTrack = state.osProfile?.track === 'windows' ? 'windows' : 'linux';
      const blockRows: Array<{
        userUid: string;
        lessonSlug: string;
        blockId: string;
        completedOnOs: string;
        completedAt: Date;
      }> = [];
      for (const [lessonSlug, blockIds] of Object.entries(state.completedBlockIds ?? {})) {
        for (const blockId of blockIds) {
          blockRows.push({
            userUid: uid,
            lessonSlug,
            blockId,
            completedOnOs: osTrack,
            completedAt: now,
          });
        }
      }
      if (blockRows.length > 0) {
        await tx
          .insert(lessonBlockProgress)
          .values(blockRows)
          .onConflictDoNothing({
            target: [
              lessonBlockProgress.userUid,
              lessonBlockProgress.lessonSlug,
              lessonBlockProgress.blockId,
            ],
          });
      }

      // Sync normalized checkpoint attempts (excluding demo items)
      const attemptEntries = Object.values(state.attempts ?? {}).filter((a) => !a.isDemo);
      for (const attempt of attemptEntries) {
        await tx
          .insert(checkpointAttempts)
          .values({
            userUid: uid,
            questionId: attempt.questionId,
            correctness: attempt.correctness,
            assessmentMode: attempt.assessmentMode,
            hintCount: attempt.hintCount,
            intervalDays: attempt.intervalDays,
            fsrsStability: attempt.fsrs?.stability ?? null,
            fsrsDifficulty: attempt.fsrs?.difficulty ?? null,
            nextReviewAt: Math.round(attempt.nextReviewAt),
            attemptedAt: Math.round(attempt.timestamp),
          })
          .onConflictDoUpdate({
            target: [checkpointAttempts.userUid, checkpointAttempts.questionId],
            set: {
              correctness: attempt.correctness,
              assessmentMode: attempt.assessmentMode,
              hintCount: attempt.hintCount,
              intervalDays: attempt.intervalDays,
              fsrsStability: attempt.fsrs?.stability ?? null,
              fsrsDifficulty: attempt.fsrs?.difficulty ?? null,
              nextReviewAt: Math.round(attempt.nextReviewAt),
              attemptedAt: Math.round(attempt.timestamp),
            },
          });
      }

      // Sync project submissions metadata
      for (const [projectSlug, project] of Object.entries(state.projects ?? {})) {
        const status = project.submittedAt ? 'evidence_ready' : 'draft';
        await tx
          .insert(projectSubmissions)
          .values({
            userUid: uid,
            projectSlug,
            repoUrl: project.artifactUrl ?? '',
            reflectionNote: project.reflectionNote ?? '',
            verifiedMilestonesJson: project.completedMilestones ?? [],
            status,
            submittedAt: project.submittedAt ? new Date(project.submittedAt) : now,
          })
          .onConflictDoUpdate({
            target: [projectSubmissions.userUid, projectSubmissions.projectSlug],
            set: {
              repoUrl: project.artifactUrl ?? '',
              reflectionNote: project.reflectionNote ?? '',
              verifiedMilestonesJson: project.completedMilestones ?? [],
              status,
              submittedAt: project.submittedAt ? new Date(project.submittedAt) : now,
            },
          });
      }
    });

    return now.toISOString();
  } catch (error) {
    throw new Error('Failed to persist merged learner progress', { cause: error });
  }
}

export async function saveProjectVerificationReport(
  uid: string,
  projectSlug: string,
  repoUrl: string,
  report: unknown
): Promise<void> {
  try {
    const now = new Date();
    await db
      .insert(projectSubmissions)
      .values({
        userUid: uid,
        projectSlug,
        repoUrl,
        reflectionNote: '',
        verifiedMilestonesJson: [],
        automatedCheckReportJson: report,
        status: 'verified',
        submittedAt: now,
      })
      .onConflictDoUpdate({
        target: [projectSubmissions.userUid, projectSubmissions.projectSlug],
        set: {
          repoUrl,
          automatedCheckReportJson: report,
          submittedAt: now,
        },
      });
  } catch (error) {
    throw new Error('Failed to save project verification report', { cause: error });
  }
}

export async function deleteUserAccountByUid(uid: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(users)
      .where(eq(users.uid, uid))
      .returning({ uid: users.uid });
    return deleted.length > 0;
  } catch (error) {
    throw new Error('Failed to erase user account records', { cause: error });
  }
}
