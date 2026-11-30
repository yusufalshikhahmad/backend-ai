import type { AssistantMode, ChatSession } from '../providers/types';
import { redactSecrets } from '../security/secretRedactor';
import type { StorageLike } from '../security/keyVault';

/**
 * Isolated local storage key for 404 Found AI chat transcripts.
 * Strictly decoupled from `ai_eng_academy_state_v1` (LearnerState) and Cloud Sync.
 */
export const CHAT_SESSIONS_STORAGE_KEY = '404found_ai_sessions_v1';
const MAX_STORED_SESSIONS = 30;
const MAX_MESSAGES_PER_SESSION = 80;

export function createEmptySession(
  mode: AssistantMode = 'explain_concept',
  contextLabel?: string
): ChatSession {
  const now = Date.now();
  return {
    id: `chat-${now}-${Math.random().toString(36).slice(2, 8)}`,
    title: '',
    createdAt: now,
    updatedAt: now,
    mode,
    contextLabel,
    messages: [],
  };
}

export function deriveSessionTitle(firstPrompt: string): string {
  const cleaned = firstPrompt.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New Conversation';
  return cleaned.length > 64 ? `${cleaned.slice(0, 61)}...` : cleaned;
}

export function loadChatSessions(storage?: StorageLike): ChatSession[] {
  const s = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!s) return [];
  try {
    const raw = s.getItem(CHAT_SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is ChatSession =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ChatSession).id === 'string' &&
          Array.isArray((item as ChatSession).messages)
      )
      .slice(0, MAX_STORED_SESSIONS);
  } catch {
    return [];
  }
}

export function saveChatSessions(
  sessions: ChatSession[],
  activeKeys: readonly string[] = [],
  storage?: StorageLike
): void {
  const s = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!s) return;

  // Defense-in-depth: redact any active session keys before writing chat transcripts locally
  const cleanSessions: ChatSession[] = sessions
    .slice(0, MAX_STORED_SESSIONS)
    .map((session) => ({
      id: session.id,
      title: redactSecrets(session.title, activeKeys),
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      mode: session.mode,
      contextLabel: session.contextLabel,
      messages: session.messages.slice(-MAX_MESSAGES_PER_SESSION).map((m) => ({
        ...m,
        content: redactSecrets(m.content, activeKeys),
      })),
    }));

  try {
    s.setItem(CHAT_SESSIONS_STORAGE_KEY, JSON.stringify(cleanSessions));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function wipeAllChatSessions(storage?: StorageLike): void {
  const s = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!s) return;
  try {
    s.removeItem(CHAT_SESSIONS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function exportSessionToMarkdown(
  session: ChatSession,
  activeKeys: readonly string[] = []
): string {
  const lines: string[] = [
    `# 404 Found AI — ${redactSecrets(session.title || 'Conversation', activeKeys)}`,
    '',
    `- Mode: \`${session.mode}\``,
    `- Updated: ${new Date(session.updatedAt).toISOString()}`,
    ...(session.contextLabel ? [`- Context: ${session.contextLabel}`] : []),
    '',
    '---',
    '',
  ];

  for (const msg of session.messages) {
    if (msg.role === 'system') continue;
    const roleHeader =
      msg.role === 'user'
        ? '## Student'
        : `## 404 Found AI${msg.model ? ` (${msg.model})` : ''}`;
    lines.push(roleHeader, '', redactSecrets(msg.content, activeKeys), '');
  }

  return lines.join('\n');
}

export function exportSessionsToJson(
  sessions: ChatSession[],
  activeKeys: readonly string[] = []
): string {
  const sanitized = sessions.map((session) => ({
    ...session,
    title: redactSecrets(session.title, activeKeys),
    messages: session.messages.map((m) => ({
      ...m,
      content: redactSecrets(m.content, activeKeys),
    })),
  }));
  return JSON.stringify(
    {
      exportedBy: '404 Found AI',
      exportedAt: new Date().toISOString(),
      note: 'Contains zero API keys or vault passphrases.',
      sessions: sanitized,
    },
    null,
    2
  );
}
