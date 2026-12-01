import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAcademy } from './AcademyContext';
import { LESSONS, PROJECTS } from '../data/lessonsAndProjects';
import { COURSES } from '../data/curriculum';
import {
  type AssistantMode,
  type AssistantPageContext,
  type ChatMessage,
  type ChatSession,
  type ConnectionTestResult,
  type ProviderProfile,
} from '../ai/providers/types';
import {
  getProviderAdapter,
  loadStoredProviderState,
  saveStoredProviderState,
  type StoredProviderState,
} from '../ai/providers/registry';
import { ProviderAdapterError } from '../ai/providers/geminiAdapter';
import { defaultKeyVault } from '../ai/security/keyVault';
import { maskKeyPreview, redactSecrets } from '../ai/security/secretRedactor';
import {
  createEmptySession,
  deriveSessionTitle,
  exportSessionToMarkdown,
  exportSessionsToJson,
  loadChatSessions,
  saveChatSessions,
  wipeAllChatSessions,
} from '../ai/storage/chatStore';
import { composeGroundedPrompt } from '../ai/promptComposer';

interface AssistantContextValue {
  providerState: StoredProviderState;
  activeProfile: ProviderProfile;
  activeKeyMasked: string;
  hasActiveKey: boolean;
  hasEncryptedVault: boolean;
  vaultUnlocked: boolean;
  sessions: ChatSession[];
  activeSession: ChatSession;
  activeMode: AssistantMode;
  setActiveMode: (mode: AssistantMode) => void;
  isStreaming: boolean;
  testingConnection: boolean;
  lastConnectionTest: ConnectionTestResult | null;
  pageContext: AssistantPageContext;
  sharePageContext: boolean;
  setSharePageContext: (share: boolean) => void;
  drawerOpen: boolean;
  drawerPrefill: string;
  setDrawerPrefill: (text: string) => void;
  openAssistantDrawer: (options?: {
    mode?: AssistantMode;
    prefill?: string;
    spoilerLock?: boolean;
  }) => void;
  closeAssistantDrawer: () => void;
  selectProfile: (profileId: string) => void;
  updateProfile: (profileId: string, patch: Partial<ProviderProfile>) => void;
  setSessionApiKey: (profileId: string, apiKey: string) => void;
  saveKeysToEncryptedVault: (passphrase: string) => Promise<void>;
  unlockEncryptedVault: (passphrase: string) => Promise<number>;
  lockVaultSession: () => void;
  wipeAllKeysAndVault: () => void;
  testActiveConnection: () => Promise<ConnectionTestResult>;
  sendPrompt: (
    promptText: string,
    options?: { mode?: AssistantMode; spoilerLock?: boolean }
  ) => Promise<void>;
  stopStreaming: () => void;
  createNewSession: (mode?: AssistantMode) => void;
  selectSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;
  clearAllSessions: () => void;
  exportActiveSessionMarkdown: () => string;
  exportAllSessionsJson: () => string;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

export const AssistantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, lang, osProfile } = useAcademy();

  const [providerState, setProviderState] = useState<StoredProviderState>(() =>
    loadStoredProviderState()
  );
  // Version counter forces re-renders when in-memory keys in defaultKeyVault change
  const [vaultTick, setVaultTick] = useState(0);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);

  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const loaded = loadChatSessions();
    return loaded.length > 0 ? loaded : [createEmptySession('explain_concept')];
  });
  const [activeSessionId, setActiveSessionId] = useState<string>(() => sessions[0]?.id ?? '');
  const [activeMode, setActiveMode] = useState<AssistantMode>('explain_concept');
  const [isStreaming, setIsStreaming] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [lastConnectionTest, setLastConnectionTest] = useState<ConnectionTestResult | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerPrefill, setDrawerPrefill] = useState('');
  const [drawerSpoilerLock, setDrawerSpoilerLock] = useState(false);
  const [sharePageContext, setSharePageContext] = useState(true);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Persist non-secret provider metadata only
  useEffect(() => {
    saveStoredProviderState(providerState);
  }, [providerState]);

  // Persist chat sessions locally in isolated store (redacted of any active session keys)
  useEffect(() => {
    saveChatSessions(sessions, defaultKeyVault.listActiveSessionKeys());
  }, [sessions]);

  const activeProfile = useMemo(() => {
    return (
      providerState.profiles.find((p) => p.id === providerState.activeProfileId) ??
      providerState.profiles[0]
    );
  }, [providerState]);

  const activeSession = useMemo(() => {
    return sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  }, [sessions, activeSessionId]);

  const activeKeyRaw = useMemo(() => {
    void vaultTick;
    return defaultKeyVault.getSessionKey(activeProfile.id);
  }, [activeProfile.id, vaultTick]);

  const activeKeyMasked = useMemo(() => maskKeyPreview(activeKeyRaw), [activeKeyRaw]);
  const hasActiveKey = activeKeyRaw.length > 0;
  const hasEncryptedVault = useMemo(() => {
    void vaultTick;
    return defaultKeyVault.hasEncryptedVault();
  }, [vaultTick]);

  // Derive live academy context from current route
  const pageContext = useMemo<AssistantPageContext>(() => {
    const cleanRoute = (route.split('?')[0] || '/').replace(/\/+$/, '') || '/';
    const ctx: AssistantPageContext = {
      route: cleanRoute,
      osTrack: osProfile.track,
      windowsMode: osProfile.windowsMode,
      lang,
      spoilerLockActive: drawerSpoilerLock,
    };

    if (cleanRoute.startsWith('/lesson/')) {
      const slug = cleanRoute.slice('/lesson/'.length);
      const lesson = LESSONS[slug];
      if (lesson) {
        ctx.lessonSlug = lesson.slug;
        ctx.lessonTitle = lesson.title;
        ctx.courseCode = lesson.courseCode;
      }
    } else if (cleanRoute.startsWith('/course/')) {
      const slug = cleanRoute.slice('/course/'.length);
      const course = COURSES.find((c) => c.slug === slug);
      if (course) ctx.courseCode = course.code;
    } else if (cleanRoute.startsWith('/lab/')) {
      ctx.labSlug = cleanRoute.slice('/lab/'.length);
    } else if (cleanRoute.startsWith('/projects/')) {
      const slug = cleanRoute.slice('/projects/'.length);
      const proj = PROJECTS.find((p) => p.slug === slug);
      ctx.projectSlug = slug;
      if (proj) ctx.courseCode = proj.courseCode;
    }

    return ctx;
  }, [route, osProfile.track, osProfile.windowsMode, lang, drawerSpoilerLock]);

  const openAssistantDrawer = useCallback(
    (options?: { mode?: AssistantMode; prefill?: string; spoilerLock?: boolean }) => {
      if (options?.mode) setActiveMode(options.mode);
      if (typeof options?.prefill === 'string') setDrawerPrefill(options.prefill);
      setDrawerSpoilerLock(Boolean(options?.spoilerLock));
      setDrawerOpen(true);
    },
    []
  );

  const closeAssistantDrawer = useCallback(() => {
    setDrawerOpen(false);
    setDrawerSpoilerLock(false);
  }, []);

  const selectProfile = useCallback((profileId: string) => {
    setProviderState((prev) => ({ ...prev, activeProfileId: profileId }));
    setLastConnectionTest(null);
  }, []);

  const updateProfile = useCallback((profileId: string, patch: Partial<ProviderProfile>) => {
    setProviderState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === profileId ? { ...p, ...patch } : p)),
    }));
    setLastConnectionTest(null);
  }, []);

  const setSessionApiKey = useCallback((profileId: string, apiKey: string) => {
    defaultKeyVault.setSessionKey(profileId, apiKey);
    setVaultTick((t) => t + 1);
    setLastConnectionTest(null);
  }, []);

  const saveKeysToEncryptedVault = useCallback(async (passphrase: string) => {
    await defaultKeyVault.saveToEncryptedVault(passphrase);
    setVaultUnlocked(true);
    setVaultTick((t) => t + 1);
  }, []);

  const unlockEncryptedVault = useCallback(async (passphrase: string) => {
    const count = await defaultKeyVault.unlockEncryptedVault(passphrase);
    setVaultUnlocked(true);
    setVaultTick((t) => t + 1);
    return count;
  }, []);

  const lockVaultSession = useCallback(() => {
    defaultKeyVault.clearSessionKeys();
    setVaultUnlocked(false);
    setVaultTick((t) => t + 1);
    setLastConnectionTest(null);
  }, []);

  const wipeAllKeysAndVault = useCallback(() => {
    defaultKeyVault.wipeAllKeysAndVault();
    setVaultUnlocked(false);
    setVaultTick((t) => t + 1);
    setLastConnectionTest(null);
  }, []);

  const testActiveConnection = useCallback(async () => {
    setTestingConnection(true);
    setLastConnectionTest(null);
    const controller = new AbortController();
    try {
      const adapter = getProviderAdapter(activeProfile.family);
      const apiKey = defaultKeyVault.getSessionKey(activeProfile.id);
      const result = await adapter.testConnection(activeProfile, apiKey, controller.signal);
      setLastConnectionTest(result);
      return result;
    } finally {
      setTestingConnection(false);
    }
  }, [activeProfile]);

  const stopStreaming = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
  }, []);

  const createNewSession = useCallback(
    (mode?: AssistantMode) => {
      const targetMode = mode ?? activeMode;
      const contextLabel = pageContext.courseCode
        ? `${pageContext.courseCode}${pageContext.lessonTitle ? ` · ${pageContext.lessonTitle[lang]}` : ''}`
        : undefined;
      const next = createEmptySession(targetMode, contextLabel);
      setSessions((prev) => [next, ...prev]);
      setActiveSessionId(next.id);
      if (mode) setActiveMode(mode);
    },
    [activeMode, pageContext, lang]
  );

  const selectSession = useCallback(
    (sessionId: string) => {
      const target = sessions.find((s) => s.id === sessionId);
      if (target) {
        setActiveSessionId(target.id);
        setActiveMode(target.mode);
      }
    },
    [sessions]
  );

  const deleteSession = useCallback(
    (sessionId: string) => {
      setSessions((prev) => {
        const remaining = prev.filter((s) => s.id !== sessionId);
        if (remaining.length === 0) {
          const fresh = createEmptySession(activeMode);
          setActiveSessionId(fresh.id);
          return [fresh];
        }
        if (activeSessionId === sessionId) {
          setActiveSessionId(remaining[0].id);
        }
        return remaining;
      });
    },
    [activeMode, activeSessionId]
  );

  const clearAllSessions = useCallback(() => {
    wipeAllChatSessions();
    const fresh = createEmptySession(activeMode);
    setSessions([fresh]);
    setActiveSessionId(fresh.id);
  }, [activeMode]);

  const sendPrompt = useCallback(
    async (promptText: string, options?: { mode?: AssistantMode; spoilerLock?: boolean }) => {
      const trimmed = promptText.trim();
      if (!trimmed || isStreaming) return;

      const modeToUse = options?.mode ?? activeMode;
      const effectiveContext: AssistantPageContext = sharePageContext
        ? {
            ...pageContext,
            spoilerLockActive: options?.spoilerLock ?? pageContext.spoilerLockActive,
          }
        : {
            route: '/assistant',
            osTrack: pageContext.osTrack,
            windowsMode: pageContext.windowsMode,
            lang: pageContext.lang,
            spoilerLockActive: options?.spoilerLock ?? pageContext.spoilerLockActive,
          };

      const composed = composeGroundedPrompt({
        userMessage: trimmed,
        mode: modeToUse,
        context: effectiveContext,
      });

      const targetSessionId = activeSession.id;
      const now = Date.now();
      const userMsg: ChatMessage = {
        id: `msg-u-${now}`,
        role: 'user',
        content: trimmed,
        timestamp: now,
        mode: composed.effectiveMode,
      };
      const assistantMsgId = `msg-a-${now + 1}`;
      const assistantPlaceholder: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: now + 1,
        mode: composed.effectiveMode,
        providerLabel: activeProfile.label,
        model: activeProfile.model,
        groundingStatus: composed.groundingStatus,
        citations: composed.retrievedChunks.map((chunk) => ({
          citationId: chunk.citationId,
          title: chunk.title,
          route: chunk.route,
          courseCode: chunk.courseCode,
          sourceType: chunk.sourceType,
        })),
      };

      // Append user message and streaming assistant placeholder immediately
      const priorMessages = activeSession.messages
        .filter((m) => m.role === 'user' || (m.role === 'assistant' && !m.errorCode && m.content.trim()))
        .slice(-12)
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== targetSessionId) return s;
          return {
            ...s,
            title: s.title || deriveSessionTitle(trimmed),
            mode: composed.effectiveMode,
            updatedAt: now,
            messages: [...s.messages, userMsg, assistantPlaceholder],
          };
        })
      );

      setIsStreaming(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const adapter = getProviderAdapter(activeProfile.family);
      const apiKey = defaultKeyVault.getSessionKey(activeProfile.id);

      let accumulated = '';
      try {
        await adapter.sendMessage(
          {
            profile: activeProfile,
            apiKey,
            messages: [
              { role: 'system', content: composed.systemPrompt },
              ...priorMessages,
              { role: 'user', content: composed.wrappedUserMessage },
            ],
            signal: controller.signal,
          },
          (chunk) => {
            if (chunk.delta) {
              accumulated += chunk.delta;
              const safeSnapshot = redactSecrets(accumulated, defaultKeyVault.listActiveSessionKeys());
              setSessions((prev) =>
                prev.map((s) => {
                  if (s.id !== targetSessionId) return s;
                  return {
                    ...s,
                    updatedAt: Date.now(),
                    messages: s.messages.map((m) =>
                      m.id === assistantMsgId ? { ...m, content: safeSnapshot } : m
                    ),
                  };
                })
              );
            }
          }
        );

        if (!accumulated.trim()) {
          setSessions((prev) =>
            prev.map((s) => {
              if (s.id !== targetSessionId) return s;
              return {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content:
                          lang === 'ar'
                            ? 'لم يُرجع المزوّد نصاً. تحقق من إعدادات النموذج وحاول مرة أخرى.'
                            : 'Provider returned an empty response. Verify model settings and retry.',
                      }
                    : m
                ),
              };
            })
          );
        }
      } catch (err) {
        const errorCode =
          err instanceof ProviderAdapterError ? err.code : 'PROVIDER_ERROR';
        const errorText =
          err instanceof ProviderAdapterError
            ? err.userMessage[lang]
            : redactSecrets(
                err instanceof Error ? err.message : 'Unexpected provider error.',
                defaultKeyVault.listActiveSessionKeys()
              );

        setSessions((prev) =>
          prev.map((s) => {
            if (s.id !== targetSessionId) return s;
            return {
              ...s,
              updatedAt: Date.now(),
              messages: s.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: accumulated
                        ? `${accumulated}\n\n---\n${errorText}`
                        : errorText,
                      errorCode,
                    }
                  : m
              ),
            };
          })
        );
      } finally {
        abortControllerRef.current = null;
        setIsStreaming(false);
      }
    },
    [isStreaming, activeMode, pageContext, sharePageContext, activeSession, activeProfile, lang]
  );

  const exportActiveSessionMarkdown = useCallback(() => {
    return exportSessionToMarkdown(activeSession, defaultKeyVault.listActiveSessionKeys());
  }, [activeSession]);

  const exportAllSessionsJson = useCallback(() => {
    return exportSessionsToJson(sessions, defaultKeyVault.listActiveSessionKeys());
  }, [sessions]);

  const value: AssistantContextValue = {
    providerState,
    activeProfile,
    activeKeyMasked,
    hasActiveKey,
    hasEncryptedVault,
    vaultUnlocked,
    sessions,
    activeSession,
    activeMode,
    setActiveMode,
    isStreaming,
    testingConnection,
    lastConnectionTest,
    pageContext,
    sharePageContext,
    setSharePageContext,
    drawerOpen,
    drawerPrefill,
    setDrawerPrefill,
    openAssistantDrawer,
    closeAssistantDrawer,
    selectProfile,
    updateProfile,
    setSessionApiKey,
    saveKeysToEncryptedVault,
    unlockEncryptedVault,
    lockVaultSession,
    wipeAllKeysAndVault,
    testActiveConnection,
    sendPrompt,
    stopStreaming,
    createNewSession,
    selectSession,
    deleteSession,
    clearAllSessions,
    exportActiveSessionMarkdown,
    exportAllSessionsJson,
  };

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
};

export function useAssistant(): AssistantContextValue {
  const ctx = useContext(AssistantContext);
  if (!ctx) throw new Error('useAssistant must be used within AssistantProvider');
  return ctx;
}
