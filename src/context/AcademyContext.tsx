import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  Language,
  ThemeMode,
  LearnerState,
  AttemptRecord,
  ProjectProgress,
  ReviewSchedulerConfig,
  OsTrack,
  WindowsShellPreference,
  ShellMode,
  LearnerOsProfile,
  IncidentCompletionRecord,
  DiagnosticResultRecord,
} from '../types/academy';
import {
  createDefaultLearnerState,
  loadLearnerState,
  saveLearnerState,
  clearLearnerState,
  deleteAllLocalStorageData,
  computeNextAttempt,
  createAttemptHistoryEntry,
} from '../state/learnerStore';
import { sanitizeReviewConfig } from '../engine/reviewEngine';
import { getEffectiveShellMode } from '../engine/osContentResolver';
import { AIB100_LAB_EXERCISES_ORDER } from '../data/terminalExercises';

interface AcademyContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  route: string;
  navigate: (to: string) => void;
  learner: LearnerState;
  osProfile: LearnerOsProfile;
  effectiveShellMode: ShellMode;
  setOsTrack: (track: OsTrack) => void;
  setWindowsMode: (mode: WindowsShellPreference) => void;
  completeOsOnboarding: (track: OsTrack, windowsMode?: WindowsShellPreference) => void;
  reopenOsOnboarding: () => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  markLessonOpened: (lessonSlug: string) => void;
  markBlockCompleted: (lessonSlug: string, blockId: string) => void;
  setLastLessonBlock: (lessonSlug: string, index: number) => void;
  recordAttempt: (
    questionId: string,
    correctness: 'correct' | 'partial' | 'incorrect',
    hintCount: number,
    assessmentMode?: 'objective' | 'self_rubric'
  ) => AttemptRecord;
  updateReviewConfig: (partial: Partial<ReviewSchedulerConfig>) => void;
  markLabCompleted: (labSlug: string) => void;
  markExerciseCompleted: (exerciseId: string) => void;
  markPythonChallengeCompleted: (challengeId: string) => void;
  saveIncidentCompletion: (record: IncidentCompletionRecord) => void;
  saveDiagnosticResult: (record: DiagnosticResultRecord) => void;
  saveReflection: (lessonSlug: string, text: string) => void;
  updateProjectProgress: (projectSlug: string, updater: (prev: ProjectProgress) => ProjectProgress) => void;
  loadDemoReviewItems: () => void;
  clearDemoReviewItems: () => void;
  resetAllProgress: () => void;
  deleteAllLocalData: () => void;
  stateRevision: number;
  hydrateFromCloud: (
    merged: LearnerState,
    prefs?: { lang?: Language; theme?: ThemeMode; reducedMotion?: boolean } | null
  ) => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

export const AcademyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('ai_eng_lang');
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem('ai_eng_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('ai_eng_reduced_motion') === 'true';
    } catch {
      return false;
    }
  });

  const [route, setRoute] = useState<string>(() => window.location.pathname + window.location.search || '/');
  const [learner, setLearner] = useState<LearnerState>(() => {
    const loaded = loadLearnerState();
    // Respect ?autostart=1 for immediate entry in automated verification or deep links
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' && !loaded.osProfile.onboardingCompleted) {
        const trackParam = params.get('os') === 'windows' ? 'windows' : 'linux';
        const next: LearnerState = {
          ...loaded,
          osProfile: {
            ...loaded.osProfile,
            track: trackParam,
            onboardingCompleted: true,
            selectedAt: Date.now(),
          },
        };
        saveLearnerState(next);
        try {
          window.localStorage.setItem('ai_eng_os_track', trackParam);
        } catch {
          // ignore
        }
        return next;
      }
    } catch {
      // ignore
    }
    return loaded;
  });
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [stateRevision, setStateRevision] = useState(0);

  const learnerRef = useRef<LearnerState>(learner);
  learnerRef.current = learner;
  const suppressPrefSaveRef = useRef(false);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (!suppressPrefSaveRef.current) {
      try {
        window.localStorage.setItem('ai_eng_lang', lang);
      } catch {
        // ignore
      }
    }
  }, [lang]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('dark', 'light');
    html.classList.add(theme);
    if (!suppressPrefSaveRef.current) {
      try {
        window.localStorage.setItem('ai_eng_theme', theme);
      } catch {
        // ignore
      }
    }
  }, [theme]);

  useEffect(() => {
    const html = document.documentElement;
    if (reducedMotion) {
      html.classList.add('reduced-motion');
    } else {
      html.classList.remove('reduced-motion');
    }
    if (!suppressPrefSaveRef.current) {
      try {
        window.localStorage.setItem('ai_eng_reduced_motion', String(reducedMotion));
      } catch {
        // ignore
      }
    }
  }, [reducedMotion]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname + window.location.search || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const base = 'AI Engineering Academy';
    const pathnameOnly = route.split('?')[0] || '/';
    if (pathnameOnly === '/' || pathnameOnly === '') {
      document.title = lang === 'ar' ? `${base} — منصة تعليم هندسة الذكاء الاصطناعي` : base;
    } else if (pathnameOnly.startsWith('/learn') || pathnameOnly.startsWith('/course/')) {
      document.title = lang === 'ar' ? `خريطة المنهج | ${base}` : `Curriculum Map | ${base}`;
    } else if (pathnameOnly.startsWith('/lesson/')) {
      document.title = lang === 'ar' ? `الدرس التفاعلي | ${base}` : `Lesson Player | ${base}`;
    } else if (pathnameOnly.startsWith('/lab/')) {
      document.title = lang === 'ar' ? `المختبر التفاعلي | ${base}` : `Interactive Lab | ${base}`;
    } else if (pathnameOnly.startsWith('/review')) {
      document.title = lang === 'ar' ? `المراجعة ونقاط التحقق | ${base}` : `Checkpoints & Review | ${base}`;
    } else if (pathnameOnly.startsWith('/projects')) {
      document.title = lang === 'ar' ? `المشاريع الهندسية | ${base}` : `Projects | ${base}`;
    } else if (pathnameOnly.startsWith('/dashboard')) {
      document.title = lang === 'ar' ? `لوحة التعلم | ${base}` : `Dashboard | ${base}`;
    } else if (pathnameOnly.startsWith('/profile')) {
      document.title = lang === 'ar' ? `الإعدادات | ${base}` : `Settings | ${base}`;
    } else if (pathnameOnly.startsWith('/author')) {
      document.title = lang === 'ar' ? `استوديو التأليف والمعاينة | ${base}` : `Author & Preview Studio | ${base}`;
    }
  }, [route, lang]);

  const navigate = useCallback((to: string) => {
    if (to === route) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      return;
    }
    window.history.pushState({}, '', to);
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route, reducedMotion]);

  const updateLearner = useCallback((updater: (prev: LearnerState) => LearnerState) => {
    suppressPrefSaveRef.current = false;
    setLearner((prev) => {
      const next = updater(prev);
      learnerRef.current = next;
      saveLearnerState(next);
      return next;
    });
    setStateRevision((r) => r + 1);
  }, []);

  const hydrateFromCloud = useCallback(
    (
      merged: LearnerState,
      prefs?: { lang?: Language; theme?: ThemeMode; reducedMotion?: boolean } | null
    ) => {
      suppressPrefSaveRef.current = false;
      learnerRef.current = merged;
      saveLearnerState(merged);
      setLearner(merged);
      try {
        window.localStorage.setItem('ai_eng_os_track', merged.osProfile.track);
      } catch {
        // ignore
      }
      if (prefs?.lang === 'ar' || prefs?.lang === 'en') {
        setLangState(prefs.lang);
      }
      if (prefs?.theme === 'dark' || prefs?.theme === 'light') {
        setThemeState(prefs.theme);
      }
      if (typeof prefs?.reducedMotion === 'boolean') {
        setReducedMotionState(prefs.reducedMotion);
      }
    },
    []
  );

  const setOsTrack = useCallback((track: OsTrack) => {
    try {
      window.localStorage.setItem('ai_eng_os_track', track);
    } catch {
      // ignore
    }
    updateLearner((prev) => ({
      ...prev,
      osProfile: {
        ...prev.osProfile,
        track,
        onboardingCompleted: true,
        selectedAt: Date.now(),
      },
    }));
  }, [updateLearner]);

  const setWindowsMode = useCallback((windowsMode: WindowsShellPreference) => {
    updateLearner((prev) => ({
      ...prev,
      osProfile: {
        ...prev.osProfile,
        track: 'windows',
        windowsMode,
        onboardingCompleted: true,
        selectedAt: Date.now(),
      },
    }));
  }, [updateLearner]);

  const completeOsOnboarding = useCallback(
    (track: OsTrack, windowsMode: WindowsShellPreference = 'powershell_with_wsl_bridge') => {
      try {
        window.localStorage.setItem('ai_eng_os_track', track);
      } catch {
        // ignore
      }
      updateLearner((prev) => ({
        ...prev,
        osProfile: {
          track,
          windowsMode: track === 'windows' ? windowsMode : prev.osProfile.windowsMode,
          onboardingCompleted: true,
          selectedAt: Date.now(),
        },
      }));
    },
    [updateLearner]
  );

  const reopenOsOnboarding = useCallback(() => {
    updateLearner((prev) => ({
      ...prev,
      osProfile: {
        ...prev.osProfile,
        onboardingCompleted: false,
      },
    }));
  }, [updateLearner]);

  const markLessonOpened = useCallback((lessonSlug: string) => {
    updateLearner((prev) => {
      if (prev.openedLessons[lessonSlug] && prev.lastVisitedLessonSlug === lessonSlug) {
        return prev;
      }
      return {
        ...prev,
        lastVisitedLessonSlug: lessonSlug,
        openedLessons: {
          ...prev.openedLessons,
          [lessonSlug]: prev.openedLessons[lessonSlug] ?? Date.now(),
        },
      };
    });
  }, [updateLearner]);

  const markBlockCompleted = useCallback((lessonSlug: string, blockId: string) => {
    updateLearner((prev) => {
      const existing = prev.completedBlockIds[lessonSlug] ?? [];
      const openedAt = prev.openedLessons[lessonSlug] ?? Date.now();
      if (existing.includes(blockId)) {
        return {
          ...prev,
          lastVisitedLessonSlug: lessonSlug,
          openedLessons: { ...prev.openedLessons, [lessonSlug]: openedAt },
        };
      }
      return {
        ...prev,
        lastVisitedLessonSlug: lessonSlug,
        openedLessons: { ...prev.openedLessons, [lessonSlug]: openedAt },
        completedBlockIds: {
          ...prev.completedBlockIds,
          [lessonSlug]: [...existing, blockId],
        },
      };
    });
  }, [updateLearner]);

  const setLastLessonBlock = useCallback((lessonSlug: string, index: number) => {
    updateLearner((prev) => ({
      ...prev,
      lastVisitedLessonSlug: lessonSlug,
      openedLessons: {
        ...prev.openedLessons,
        [lessonSlug]: prev.openedLessons[lessonSlug] ?? Date.now(),
      },
      lastVisitedBlockIndex: {
        ...prev.lastVisitedBlockIndex,
        [lessonSlug]: index,
      },
    }));
  }, [updateLearner]);

  const recordAttempt = useCallback((
    questionId: string,
    correctness: 'correct' | 'partial' | 'incorrect',
    hintCount: number,
    assessmentMode: 'objective' | 'self_rubric' = 'objective'
  ): AttemptRecord => {
    const current = learnerRef.current;
    const created = computeNextAttempt(
      questionId,
      correctness,
      hintCount,
      current.attempts[questionId],
      assessmentMode,
      Date.now(),
      current.reviewConfig
    );
    updateLearner((prev) => {
      const nextAttempt = computeNextAttempt(
        questionId,
        correctness,
        hintCount,
        prev.attempts[questionId],
        assessmentMode,
        created.timestamp,
        prev.reviewConfig
      );
      const historyEntry = createAttemptHistoryEntry(nextAttempt);
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [questionId]: nextAttempt,
        },
        attemptHistory: [historyEntry, ...prev.attemptHistory].slice(0, 100),
      };
    });
    return created;
  }, [updateLearner]);

  const updateReviewConfig = useCallback((partial: Partial<ReviewSchedulerConfig>) => {
    updateLearner((prev) => ({
      ...prev,
      reviewConfig: sanitizeReviewConfig({ ...prev.reviewConfig, ...partial }),
    }));
  }, [updateLearner]);

  const markLabCompleted = useCallback((labSlug: string) => {
    updateLearner((prev) => {
      if (prev.completedLabs.includes(labSlug)) return prev;
      return {
        ...prev,
        completedLabs: [...prev.completedLabs, labSlug],
      };
    });
  }, [updateLearner]);

  const markExerciseCompleted = useCallback((exerciseId: string) => {
    updateLearner((prev) => {
      const nextExercises = prev.completedExercises.includes(exerciseId)
        ? prev.completedExercises
        : [...prev.completedExercises, exerciseId];
      const allAib100Done = AIB100_LAB_EXERCISES_ORDER.every((id) => nextExercises.includes(id));
      const nextLabs =
        allAib100Done && !prev.completedLabs.includes('linux-aib100')
          ? [...prev.completedLabs, 'linux-aib100']
          : prev.completedLabs;
      return {
        ...prev,
        completedExercises: nextExercises,
        completedLabs: nextLabs,
      };
    });
  }, [updateLearner]);

  const markPythonChallengeCompleted = useCallback((challengeId: string) => {
    updateLearner((prev) => {
      const existing = prev.completedPythonChallenges ?? [];
      const nextChallenges = existing.includes(challengeId) ? existing : [...existing, challengeId];
      const nextLabs = prev.completedLabs.includes('python-sandbox')
        ? prev.completedLabs
        : [...prev.completedLabs, 'python-sandbox'];
      return {
        ...prev,
        completedPythonChallenges: nextChallenges,
        completedLabs: nextLabs,
      };
    });
  }, [updateLearner]);

  const saveIncidentCompletion = useCallback((record: IncidentCompletionRecord) => {
    updateLearner((prev) => {
      const nextLabs = prev.completedLabs.includes('incident-triage')
        ? prev.completedLabs
        : [...prev.completedLabs, 'incident-triage'];
      return {
        ...prev,
        completedIncidents: {
          ...(prev.completedIncidents ?? {}),
          [record.incidentId]: record,
        },
        completedLabs: nextLabs,
      };
    });
  }, [updateLearner]);

  const saveDiagnosticResult = useCallback((record: DiagnosticResultRecord) => {
    updateLearner((prev) => ({
      ...prev,
      diagnosticResults: {
        ...(prev.diagnosticResults ?? {}),
        [record.courseCode]: record,
      },
    }));
  }, [updateLearner]);

  const saveReflection = useCallback((lessonSlug: string, text: string) => {
    updateLearner((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [lessonSlug]: text,
      },
    }));
  }, [updateLearner]);

  const updateProjectProgress = useCallback((
    projectSlug: string,
    updater: (prev: ProjectProgress) => ProjectProgress
  ) => {
    updateLearner((prev) => {
      const current: ProjectProgress = prev.projects[projectSlug] ?? {
        completedMilestones: [],
        completedDeliverables: [],
        artifactUrl: '',
        reflectionNote: '',
      };
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectSlug]: updater(current),
        },
      };
    });
  }, [updateLearner]);

  const loadDemoReviewItems = useCallback(() => {
    const now = Date.now();
    updateLearner((prev) => ({
      ...prev,
      demoReviewLoaded: true,
      attempts: {
        ...prev.attempts,
        'q-aib100-relative-absolute': prev.attempts['q-aib100-relative-absolute'] ?? {
          questionId: 'q-aib100-relative-absolute',
          correctness: 'incorrect',
          assessmentMode: 'objective',
          hintCount: 1,
          timestamp: now - 3600 * 1000,
          nextReviewAt: now - 1000,
          intervalDays: 0,
          isDemo: true,
        },
        'q-aib100-project-scaffold-order': prev.attempts['q-aib100-project-scaffold-order'] ?? {
          questionId: 'q-aib100-project-scaffold-order',
          correctness: 'partial',
          assessmentMode: 'objective',
          hintCount: 1,
          timestamp: now - 7200 * 1000,
          nextReviewAt: now - 500,
          intervalDays: 0,
          isDemo: true,
        },
      },
    }));
  }, [updateLearner]);

  const clearDemoReviewItems = useCallback(() => {
    updateLearner((prev) => {
      const nextAttempts: LearnerState['attempts'] = {};
      for (const [k, v] of Object.entries(prev.attempts)) {
        if (!v.isDemo) nextAttempts[k] = v;
      }
      return {
        ...prev,
        demoReviewLoaded: false,
        attempts: nextAttempts,
      };
    });
  }, [updateLearner]);

  const resetAllProgress = useCallback(() => {
    const currentOsProfile = learnerRef.current.osProfile;
    clearLearnerState();
    const fresh: LearnerState = {
      ...createDefaultLearnerState(currentOsProfile.onboardingCompleted),
      osProfile: currentOsProfile,
    };
    learnerRef.current = fresh;
    saveLearnerState(fresh);
    setLearner(fresh);
  }, []);

  const deleteAllLocalData = useCallback(() => {
    suppressPrefSaveRef.current = true;
    const fresh = createDefaultLearnerState(true);
    learnerRef.current = fresh;
    setLearner(fresh);
    setLangState('ar');
    setThemeState('dark');
    setReducedMotionState(false);
    deleteAllLocalStorageData();
  }, []);

  const setLang = useCallback((next: Language) => {
    suppressPrefSaveRef.current = false;
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    suppressPrefSaveRef.current = false;
    setLangState((l) => (l === 'ar' ? 'en' : 'ar'));
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    suppressPrefSaveRef.current = false;
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    suppressPrefSaveRef.current = false;
    setThemeState((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const setReducedMotion = useCallback((v: boolean) => {
    suppressPrefSaveRef.current = false;
    setReducedMotionState(v);
  }, []);

  const effectiveShellMode = getEffectiveShellMode(
    learner.osProfile.track,
    learner.osProfile.windowsMode
  );

  return (
    <AcademyContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        theme,
        setTheme,
        toggleTheme,
        reducedMotion,
        setReducedMotion,
        route,
        navigate,
        learner,
        osProfile: learner.osProfile,
        effectiveShellMode,
        setOsTrack,
        setWindowsMode,
        completeOsOnboarding,
        reopenOsOnboarding,
        commandPaletteOpen,
        setCommandPaletteOpen,
        markLessonOpened,
        markBlockCompleted,
        setLastLessonBlock,
        recordAttempt,
        updateReviewConfig,
        markLabCompleted,
        markExerciseCompleted,
        markPythonChallengeCompleted,
        saveIncidentCompletion,
        saveDiagnosticResult,
        saveReflection,
        updateProjectProgress,
        loadDemoReviewItems,
        clearDemoReviewItems,
        resetAllProgress,
        deleteAllLocalData,
        stateRevision,
        hydrateFromCloud,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
};

export function useAcademy(): AcademyContextValue {
  const ctx = useContext(AcademyContext);
  if (!ctx) throw new Error('useAcademy must be used within AcademyProvider');
  return ctx;
}
