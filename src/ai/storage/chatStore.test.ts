import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAT_SESSIONS_STORAGE_KEY,
  createEmptySession,
  exportSessionToMarkdown,
  exportSessionsToJson,
  loadChatSessions,
  saveChatSessions,
  wipeAllChatSessions,
} from './chatStore';
import { STORAGE_KEY as LEARNER_STORAGE_KEY } from '../../state/learnerStore';
import { sanitizeIncomingLearnerState } from '../../engine/syncMerge';
import { buildAssistantSystemPrompt } from '../promptBuilder';
import type { StorageLike } from '../security/keyVault';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}

test('ChatStore uses isolated key separate from LearnerState and redacts secrets on save and export', () => {
  assert.notEqual(CHAT_SESSIONS_STORAGE_KEY, LEARNER_STORAGE_KEY);
  const mem = createMemoryStorage();
  const leakedKey = 'AIzaSyAccidentalStudentKey9988776655';

  const session = createEmptySession('debug_error', 'AIB-100');
  session.title = `Help with ${leakedKey}`;
  session.messages.push({
    id: 'm1',
    role: 'user',
    content: `My key is ${leakedKey} and chmod failed`,
    timestamp: Date.now(),
  });

  saveChatSessions([session], [leakedKey], mem);
  const loaded = loadChatSessions(mem);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].messages[0].content.includes(leakedKey), false);

  const md = exportSessionToMarkdown(loaded[0], [leakedKey]);
  const json = exportSessionsToJson(loaded, [leakedKey]);
  assert.equal(md.includes(leakedKey), false);
  assert.equal(json.includes(leakedKey), false);
  assert.ok(json.includes('Contains zero API keys'));

  wipeAllChatSessions(mem);
  assert.equal(loadChatSessions(mem).length, 0);
});

test('LearnerState cloud sync sanitizer strips any unexpected AI key fields', () => {
  const poisonedPayload = {
    schemaVersion: 4,
    apiKey: 'AIzaSyMustNeverSync1234567890',
    providerKeys: { gemini: 'AIzaSyMustNeverSync1234567890' },
    chatSessions: [{ id: 'c1', messages: [] }],
  };
  const sanitized = sanitizeIncomingLearnerState(poisonedPayload) as unknown as Record<string, unknown>;
  assert.equal('apiKey' in sanitized, false);
  assert.equal('providerKeys' in sanitized, false);
  assert.equal('chatSessions' in sanitized, false);
  assert.equal(JSON.stringify(sanitized).includes('AIzaSyMustNeverSync'), false);
});

test('buildAssistantSystemPrompt injects Windows OS track and enforces Spoiler Lock when active', () => {
  const prompt = buildAssistantSystemPrompt('explain_concept', {
    route: '/lesson/aib-100-files-env-secrets',
    courseCode: 'AIB-100',
    lessonSlug: 'aib-100-files-env-secrets',
    lessonTitle: { ar: 'أسرار env', en: 'Secrets Hygiene' },
    osTrack: 'windows',
    windowsMode: 'powershell_with_wsl_bridge',
    lang: 'ar',
    spoilerLockActive: true,
  });

  assert.ok(prompt.includes('404 Found AI'));
  assert.ok(prompt.includes('Windows PowerShell 7 + WSL2 Bridge'));
  assert.ok(prompt.includes('SPOILER LOCK ACTIVE'));
  assert.ok(prompt.includes('Mode (socratic_hint)'));
});
