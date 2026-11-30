import React, { useState } from 'react';
import {
  Bot,
  MessageSquare,
  KeyRound,
  Plus,
  Trash2,
  Download,
  ShieldCheck,
  PanelLeft,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useAssistant } from '../context/AssistantContext';
import { AssistantChatPanel } from '../components/assistant/AssistantChatPanel';
import { ProviderSettingsPanel } from '../components/assistant/ProviderSettingsPanel';

export const AssistantPage: React.FC = () => {
  const { lang } = useAcademy();
  const {
    sessions,
    activeSession,
    activeProfile,
    hasActiveKey,
    createNewSession,
    selectSession,
    deleteSession,
    clearAllSessions,
    exportActiveSessionMarkdown,
    exportAllSessionsJson,
  } = useAssistant();

  const [activeTab, setActiveTab] = useState<'chat' | 'providers'>('chat');
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const downloadTextFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-[1360px] space-y-4 px-4 py-6 sm:px-6 sm:py-8">
      {/* Studio Header */}
      <header
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--color-surface-1)',
          borderColor: 'var(--color-border-strong)',
        }}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="brand-mark-bg flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          >
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className="ltr-isolate text-xl font-bold sm:text-2xl"
                style={{ color: 'var(--color-text-primary)' }}
              >
                404 Found AI
              </h1>
              <span
                className="text-xs font-semibold"
                style={{ color: 'var(--color-accent-text)' }}
              >
                {lang === 'ar' ? 'مساعد أكاديمية هندسة AI (BYOK)' : 'AI Engineering Academy Assistant (BYOK)'}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'اربط مفتاحك الخاص (Gemini، OpenAI، OpenRouter، Groq، Ollama، أو مزوّد مخصص) وتعلّم بسياق المقرر ونظام التشغيل. مفاتيحك لا تغادر متصفحك إلى خوادمنا أبداً.'
                : 'Connect your own API key (Gemini, OpenAI, OpenRouter, Groq, local Ollama, or custom HTTPS endpoint) with full course and OS awareness. Keys never leave your browser to our servers.'}
            </p>
          </div>
        </div>

        {/* Workspace Mode Tabs */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label={lang === 'ar' ? 'أقسام 404 Found AI' : '404 Found AI workspace sections'}
        >
          <button
            type="button"
            role="tab"
            data-testid="assistant-tab-chat"
            aria-selected={activeTab === 'chat'}
            onClick={() => setActiveTab('chat')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 text-xs font-bold whitespace-nowrap sm:text-sm"
            style={{
              backgroundColor:
                activeTab === 'chat' ? 'var(--color-action-primary)' : 'var(--color-surface-2)',
              borderColor:
                activeTab === 'chat' ? 'var(--color-action-primary)' : 'var(--color-border)',
              color:
                activeTab === 'chat'
                  ? 'var(--color-action-primary-fg)'
                  : 'var(--color-text-primary)',
            }}
          >
            <MessageSquare className="h-4 w-4" />
            <span>{lang === 'ar' ? 'مساحة المحادثة' : 'Chat Workspace'}</span>
          </button>

          <button
            type="button"
            role="tab"
            data-testid="assistant-tab-providers"
            aria-selected={activeTab === 'providers'}
            onClick={() => setActiveTab('providers')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 text-xs font-bold whitespace-nowrap sm:text-sm"
            style={{
              backgroundColor:
                activeTab === 'providers' ? 'var(--color-action-primary)' : 'var(--color-surface-2)',
              borderColor:
                activeTab === 'providers'
                  ? 'var(--color-action-primary)'
                  : activeProfile.requiresKey && !hasActiveKey
                    ? 'var(--color-warning)'
                    : 'var(--color-border)',
              color:
                activeTab === 'providers'
                  ? 'var(--color-action-primary-fg)'
                  : 'var(--color-text-primary)',
            }}
          >
            <KeyRound className="h-4 w-4" />
            <span>{lang === 'ar' ? 'المزوّدون والخزنة (BYOK)' : 'Providers & Key Vault'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      {activeTab === 'providers' ? (
        <section className="mx-auto max-w-4xl">
          <ProviderSettingsPanel />
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Mobile Session Toggle */}
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileHistoryOpen((o) => !o)}
              aria-expanded={mobileHistoryOpen}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-surface-1)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <PanelLeft className="h-4 w-4" />
              <span>
                {lang === 'ar'
                  ? `المحادثات (${sessions.length})`
                  : `Conversations (${sessions.length})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => createNewSession()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
              style={{
                backgroundColor: 'var(--color-action-primary)',
                color: 'var(--color-action-primary-fg)',
              }}
            >
              <Plus className="h-4 w-4" />
              <span>{lang === 'ar' ? 'محادثة جديدة' : 'New Chat'}</span>
            </button>
          </div>

          {/* Sessions Sidebar */}
          <aside
            className={`${mobileHistoryOpen ? 'block' : 'hidden'} space-y-3 rounded-2xl border p-4 lg:col-span-3 lg:block`}
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
            }}
            aria-label={lang === 'ar' ? 'سجل محادثات 404 Found AI' : '404 Found AI Chat History'}
          >
            <button
              type="button"
              data-testid="assistant-new-chat-btn"
              onClick={() => {
                createNewSession();
                setMobileHistoryOpen(false);
              }}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl text-xs font-bold"
              style={{
                backgroundColor: 'var(--color-action-primary)',
                color: 'var(--color-action-primary-fg)',
              }}
            >
              <Plus className="h-4 w-4" />
              <span>{lang === 'ar' ? 'محادثة هندسية جديدة' : 'New Engineering Chat'}</span>
            </button>

            <div className="max-h-[380px] space-y-1.5 overflow-y-auto">
              {sessions.map((session) => {
                const selected = session.id === activeSession.id;
                return (
                  <div
                    key={session.id}
                    className="flex items-center justify-between gap-1.5 rounded-xl border p-2 transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                      borderColor: selected ? 'var(--color-action-primary)' : 'var(--color-border)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        selectSession(session.id);
                        setMobileHistoryOpen(false);
                      }}
                      className="min-w-0 flex-1 text-start"
                    >
                      <div
                        className="truncate text-xs font-semibold"
                        style={{ color: 'var(--color-text-primary)' }}
                      >
                        {session.title || (lang === 'ar' ? 'محادثة جديدة' : 'New conversation')}
                      </div>
                      <div className="mt-0.5 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                        {session.messages.length}{' '}
                        {lang === 'ar' ? 'رسائل' : 'messages'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSession(session.id)}
                      aria-label={lang === 'ar' ? 'حذف المحادثة' : 'Delete conversation'}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:opacity-80"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Export & Privacy Controls */}
            <div
              className="space-y-2 border-t pt-3"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      exportActiveSessionMarkdown(),
                      `404-found-ai-chat-${activeSession.id}.md`,
                      'text/markdown;charset=utf-8'
                    )
                  }
                  className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <Download className="h-3 w-3" />
                  <span>Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      exportAllSessionsJson(),
                      '404-found-ai-sessions.json',
                      'application/json;charset=utf-8'
                    )
                  }
                  className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <Download className="h-3 w-3" />
                  <span>JSON</span>
                </button>
              </div>

              <button
                type="button"
                onClick={clearAllSessions}
                className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg border text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-error)',
                }}
              >
                <Trash2 className="h-3 w-3" />
                <span>{lang === 'ar' ? 'مسح سجل المحادثات المحلي' : 'Clear Local Chat History'}</span>
              </button>

              <div
                className="flex items-start gap-2 rounded-lg border p-2.5 text-[11px] leading-5"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  style={{ color: 'var(--color-success)' }}
                />
                <span>
                  {lang === 'ar'
                    ? 'السجل محلي ومعزول عن المزامنة السحابية. لا يُصدّر أو يُخزّن أي مفتاح API داخل المحادثات.'
                    : 'Chat history stays local and excluded from cloud sync. API keys are automatically redacted from exports.'}
                </span>
              </div>
            </div>
          </aside>

          {/* Main Chat Workspace */}
          <section
            className="flex min-h-[600px] flex-col overflow-hidden rounded-2xl border lg:col-span-9 lg:h-[72vh]"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border-strong)',
            }}
          >
            <AssistantChatPanel onOpenSettings={() => setActiveTab('providers')} />
          </section>
        </div>
      )}
    </main>
  );
};

export default AssistantPage;
