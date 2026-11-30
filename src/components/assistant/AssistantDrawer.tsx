import React, { useEffect, useState } from 'react';
import { X, Maximize2, MessageSquare, KeyRound, Bot } from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { useAssistant } from '../../context/AssistantContext';
import { AssistantChatPanel } from './AssistantChatPanel';
import { ProviderSettingsPanel } from './ProviderSettingsPanel';

export const AssistantDrawer: React.FC = () => {
  const { lang, navigate } = useAcademy();
  const { drawerOpen, closeAssistantDrawer, hasActiveKey, activeProfile } = useAssistant();
  const [tab, setTab] = useState<'chat' | 'settings'>('chat');

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAssistantDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, closeAssistantDrawer]);

  if (!drawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'مساعد 404 Found AI السياقي' : '404 Found AI Contextual Assistant'}
      data-testid="assistant-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAssistantDrawer();
      }}
    >
        <div
          className="flex h-full w-full max-w-[560px] flex-col border-s shadow-2xl"
          style={{
            backgroundColor: 'var(--color-canvas)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
        {/* Drawer Header */}
        <div
          className="flex items-center justify-between gap-2 border-b px-4 py-3"
          style={{
            backgroundColor: 'var(--color-surface-1)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="brand-mark-bg flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            >
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <div className="ltr-isolate text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                404 Found AI
              </div>
              <div className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'مساعد سياقي · BYOK مباشر' : 'Contextual Assistant · Direct BYOK'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                closeAssistantDrawer();
                navigate('/assistant');
              }}
              aria-label={lang === 'ar' ? 'فتح صفحة المساعد الكاملة' : 'Open full assistant workspace'}
              title={lang === 'ar' ? 'فتح الصفحة الكاملة' : 'Open Full Workspace'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              data-testid="assistant-drawer-close-btn"
              onClick={closeAssistantDrawer}
              aria-label={lang === 'ar' ? 'إغلاق المساعد' : 'Close assistant'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Drawer Tab Switch */}
        <div
          className="grid grid-cols-2 gap-1 border-b p-2"
          style={{
            backgroundColor: 'var(--color-surface-1)',
            borderColor: 'var(--color-border)',
          }}
        >
          <button
            type="button"
            onClick={() => setTab('chat')}
            aria-pressed={tab === 'chat'}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold"
            style={{
              backgroundColor: tab === 'chat' ? 'var(--color-surface-3)' : 'transparent',
              borderColor: tab === 'chat' ? 'var(--color-action-primary)' : 'transparent',
              color: tab === 'chat' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
            }}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'المحادثة' : 'Chat'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            aria-pressed={tab === 'settings'}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold"
            style={{
              backgroundColor: tab === 'settings' ? 'var(--color-surface-3)' : 'transparent',
              borderColor: tab === 'settings' ? 'var(--color-action-primary)' : 'transparent',
              color:
                tab === 'settings'
                  ? 'var(--color-text-primary)'
                  : activeProfile.requiresKey && !hasActiveKey
                    ? 'var(--color-warning)'
                    : 'var(--color-text-secondary)',
            }}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'المزوّد والمفاتيح' : 'Provider & Keys'}</span>
          </button>
        </div>

        {/* Drawer Body */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {tab === 'chat' ? (
            <AssistantChatPanel compact onOpenSettings={() => setTab('settings')} />
          ) : (
            <div className="p-4">
              <ProviderSettingsPanel compact />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
