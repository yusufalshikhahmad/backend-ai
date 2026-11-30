import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { useAcademy } from './AcademyContext';
import type { GitHubVerificationReport } from '../engine/githubVerifier';
import type { LearnerState, Language, ThemeMode } from '../types/academy';

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface AuthContextValue {
  user: User | null;
  authLoading: boolean;
  syncStatus: CloudSyncStatus;
  lastSyncedAt: string | null;
  authError: string | null;
  projectReports: Record<string, GitHubVerificationReport>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  syncNow: () => Promise<boolean>;
  deleteCloudAccount: () => Promise<boolean>;
  cacheProjectReport: (projectSlug: string, report: GitHubVerificationReport) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    learner,
    lang,
    theme,
    reducedMotion,
    stateRevision,
    hydrateFromCloud,
    deleteAllLocalData,
  } = useAcademy();

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [projectReports, setProjectReports] = useState<Record<string, GitHubVerificationReport>>({});

  const learnerRef = useRef(learner);
  learnerRef.current = learner;
  const prefsRef = useRef({ lang, theme, reducedMotion });
  prefsRef.current = { lang, theme, reducedMotion };
  const initialSyncedUidRef = useRef<string | null>(null);

  const performSync = useCallback(
    async (activeUser: User, applyServerPreferences: boolean): Promise<boolean> => {
      setSyncStatus('syncing');
      try {
        const token = await activeUser.getIdToken();
        const currentLearner = learnerRef.current;
        const currentPrefs = prefsRef.current;

        const res = await fetch('/api/v1/progress/import-local', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            learnerState: currentLearner,
            preferences: {
              osTrack: currentLearner.osProfile.track,
              windowsMode: currentLearner.osProfile.windowsMode,
              lang: currentPrefs.lang,
              theme: currentPrefs.theme,
              reducedMotion: currentPrefs.reducedMotion,
              onboardingCompleted: currentLearner.osProfile.onboardingCompleted,
            },
          }),
        });

        if (!res.ok) {
          setSyncStatus('error');
          return false;
        }

        const data = (await res.json()) as {
          ok?: boolean;
          learnerState?: LearnerState;
          preferences?: {
            lang?: Language;
            theme?: ThemeMode;
            reducedMotion?: boolean;
          } | null;
          projectReports?: Record<string, GitHubVerificationReport>;
          updatedAt?: string;
        };

        if (data.ok && data.learnerState) {
          hydrateFromCloud(
            data.learnerState,
            applyServerPreferences ? data.preferences : null
          );
          if (data.projectReports) {
            setProjectReports((prev) => ({ ...data.projectReports, ...prev }));
          }
          setLastSyncedAt(data.updatedAt ?? new Date().toISOString());
          setSyncStatus('synced');
          return true;
        }

        setSyncStatus('error');
        return false;
      } catch {
        setSyncStatus('error');
        return false;
      }
    },
    [hydrateFromCloud]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      if (firebaseUser) {
        if (initialSyncedUidRef.current !== firebaseUser.uid) {
          initialSyncedUidRef.current = firebaseUser.uid;
          void performSync(firebaseUser, true);
        }
      } else {
        initialSyncedUidRef.current = null;
        setSyncStatus('idle');
        setLastSyncedAt(null);
      }
    });
    return () => unsubscribe();
  }, [performSync]);

  // Debounced background sync when authenticated learner updates progress or preferences
  useEffect(() => {
    if (!user || stateRevision === 0) return;
    const timer = window.setTimeout(() => {
      void performSync(user, false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [user, stateRevision, lang, theme, reducedMotion, performSync]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      setAuthError(
        lang === 'ar'
          ? 'تعذّر إتمام تسجيل الدخول عبر Google. تحقق من السماح بالنوافذ المنبثقة وحاول مجدداً.'
          : 'Could not complete Google Sign-In. Check popup permissions and try again.'
      );
    }
  }, [lang]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!user) return null;
    try {
      return await user.getIdToken();
    } catch {
      return null;
    }
  }, [user]);

  const syncNow = useCallback(async (): Promise<boolean> => {
    if (!user) return false;
    return performSync(user, false);
  }, [user, performSync]);

  const deleteCloudAccount = useCallback(async (): Promise<boolean> => {
    if (!user) return false;
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/v1/account', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) return false;
      setProjectReports({});
      setLastSyncedAt(null);
      setSyncStatus('idle');
      deleteAllLocalData();
      await signOut(auth);
      return true;
    } catch {
      return false;
    }
  }, [user, deleteAllLocalData]);

  const cacheProjectReport = useCallback(
    (projectSlug: string, report: GitHubVerificationReport) => {
      setProjectReports((prev) => ({ ...prev, [projectSlug]: report }));
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        syncStatus,
        lastSyncedAt,
        authError,
        projectReports,
        signInWithGoogle,
        signOutUser,
        getIdToken,
        syncNow,
        deleteCloudAccount,
        cacheProjectReport,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
