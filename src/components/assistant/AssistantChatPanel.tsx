import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Square,
  Copy,
  Check,
  KeyRound,
  AlertTriangle,
  ShieldCheck,
  Terminal,
  Monitor,
  Lock,
  SlidersHorizontal,
  RotateCcw,
  BookOpen,
  Info,
  Eye,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { useAssistant } from '../../context/AssistantContext';
import { ASSISTANT_MODES, type AssistantMode } from '../../ai/providers/types';
import { SafeMarkdownView } from './SafeMarkdownView';

interface AssistantChatPanelProps {
  compact?: boolean;
  onOpenSettings: () => void;
}

export const AssistantChatPanel: React.FC<AssistantChatPanelProps> = ({
  compact = false,
  onOpenSettings,
}) => {
  const { lang, navigate } = useAcademy();
  const {
    activeProfile,
    hasActiveKey,
    hasEncryptedVault,
    vaultUnlocked,
    activeSession,
    activeMode,
    setActiveMode,
    isStreaming,
    pageContext,
    sharePageContext,
    setSharePageContext,
    drawerPrefill,
    setDrawerPrefill,
    closeAssistantDrawer,
    sendPrompt,
    stopStreaming,
  } = useAssistant();

  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPayloadPreview, setShowPayloadPreview] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (drawerPrefill) {
      setInput(drawerPrefill);
      setDrawerPrefill('');
      setTimeout(() => textareaRef.current?.focus(), 30);
    }
  }, [drawerPrefill, setDrawerPrefill]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
  }, [activeSession.messages.length, isStreaming]);

  const needsKey = activeProfile.requiresKey && !hasActiveKey;

  const starterPrompts = useMemo(() => {
    const osLabel =
      pageContext.osTrack === 'linux' ? 'Linux (Bash)' : 'Windows (PowerShell 7 + WSL2)';
    if (pageContext.lessonTitle) {
      const title = pageContext.lessonTitle[lang];
      return lang === 'ar'
        ? [
            `اشرح لي الفكرة الأساسية في درس "${title}" بخطوات عملية لنظام ${osLabel}.`,
            `ما أكثر خطأ هندسي شائع في ${pageContext.courseCode ?? 'هذا المقرر'} وكيف أتشخّصه؟`,
            `أعطني سؤال فهم واحد مع تلميح تدريجي بدون حرق الإجابة.`,
            `حوّل هذا الأمر العملي بين Linux Bash و PowerShell 7 مع شرح الفرق.`,
          ]
        : [
            `Explain the core engineering mental model behind "${title}" for ${osLabel}.`,
            `What is the most common production bug in ${pageContext.courseCode ?? 'this module'} and how do I debug it?`,
            `Quiz me with one conceptual question and give a Socratic hint instead of the answer.`,
            `Compare the equivalent Linux Bash and Windows PowerShell 7 workflow for this lesson.`,
          ];
    }

    return lang === 'ar'
      ? [
          `اشرح الفرق بين المسار النسبي والمطلق في ${osLabel} ولماذا يهم عند تشغيل نماذج AI.`,
          `كيف أضبط FastAPI و Uvicorn بشكل صحيح لخدمة نموذج تعلّم آلي دون حجب Event Loop؟`,
          `قارن بين التجزئة (Chunking) الدلالية والثابتة في أنظمة RAG مع أمثلة عربية.`,
          `راجع خطة مشروعي الهندسي واقترح اختبارات قبول قابلة للتحقق.`,
        ]
      : [
          `Explain relative vs absolute paths in ${osLabel} and why they break AI model loaders in Docker.`,
          `How should I structure FastAPI + async workers for ML inference without blocking the event loop?`,
          `Compare fixed-size vs semantic chunking in RAG pipelines with Arabic and English trade-offs.`,
          `Review my AI backend project architecture and suggest verifiable acceptance tests.`,
        ];
  }, [lang, pageContext.lessonTitle, pageContext.courseCode, pageContext.osTrack]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput('');
    await sendPrompt(text, { mode: activeMode });
  };

  const handleCopyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const lastUserPrompt = useMemo(() => {
    for (let i = activeSession.messages.length - 1; i >= 0; i -= 1) {
      if (activeSession.messages[i].role === 'user') return activeSession.messages[i].content;
    }
    return '';
  }, [activeSession.messages]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Live Academy Context & Provider Status Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2.5 text-xs"
        style={{
          backgroundColor: 'var(--color-surface-2)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 font-semibold"
            style={{
              color:
                pageContext.osTrack === 'linux'
                  ? 'var(--color-os-linux)'
                  : 'var(--color-os-windows)',
            }}
          >
            {pageContext.osTrack === 'linux' ? (
              <Terminal className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Monitor className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="ltr-isolate font-mono">
              {pageContext.osTrack === 'linux' ? 'Linux Bash' : 'Windows PS7/WSL2'}
            </span>
          </span>

          {pageContext.courseCode && (
            <>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>
                ·
              </span>
              <span
                data-testid="assistant-context-course"
                className="ltr-isolate font-mono font-bold"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {pageContext.courseCode}
              </span>
            </>
          )}

          {pageContext.lessonTitle && (
            <>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>
                ·
              </span>
              <span
                data-testid="assistant-context-lesson"
                className="max-w-[240px] truncate font-medium sm:max-w-[340px]"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {pageContext.lessonTitle[lang]}
              </span>
            </>
          )}

          {pageContext.spoilerLockActive && (
            <span
              data-testid="assistant-spoiler-lock-badge"
              className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--color-warning-bg)',
                borderColor: 'var(--color-warning)',
                color: 'var(--color-warning)',
              }}
            >
              <Lock className="h-3 w-3" />
              <span>{lang === 'ar' ? 'حماية الاختبار (تلميحات فقط)' : 'Quiz Spoiler Lock'}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          data-testid="chat-open-provider-settings-btn"
          onClick={onOpenSettings}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: 'var(--color-surface-1)',
            borderColor: needsKey ? 'var(--color-warning)' : 'var(--color-border-strong)',
            color: needsKey ? 'var(--color-warning)' : 'var(--color-text-primary)',
          }}
        >
          {needsKey ? (
            <KeyRound className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="ltr-isolate max-w-[180px] truncate font-mono text-[11px]">
            {activeProfile.label} · {activeProfile.model}
          </span>
        </button>
      </div>

      {/* Mode Selector Strip */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto border-b px-3.5 py-2"
        style={{
          backgroundColor: 'var(--color-surface-1)',
          borderColor: 'var(--color-border)',
        }}
        role="group"
        aria-label={lang === 'ar' ? 'أوضاع المساعد الهندسي' : 'Assistant Engineering Modes'}
      >
        {ASSISTANT_MODES.map((m) => {
          const active = activeMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveMode(m.id as AssistantMode)}
              title={m.description[lang]}
              className="min-h-[36px] shrink-0 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors"
              style={{
                backgroundColor: active ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                borderColor: active ? 'var(--color-action-primary)' : 'var(--color-border)',
                color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              }}
            >
              {m.label[lang]}
            </button>
          );
        })}
      </div>

      {/* Missing Key / Locked Vault Banner */}
      {needsKey && (
        <div
          data-testid="assistant-missing-key-banner"
          className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 text-xs"
          style={{
            backgroundColor: 'var(--color-warning-bg)',
            borderColor: 'var(--color-warning)',
            color: 'var(--color-text-primary)',
          }}
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: 'var(--color-warning)' }}
            />
            <div>
              <p className="font-bold">
                {hasEncryptedVault && !vaultUnlocked
                  ? lang === 'ar'
                    ? 'خزنة المفاتيح المشفّرة مقفلة — افتحها بعبارة المرور أو أدخل مفتاح جلسة.'
                    : 'Encrypted key vault is locked — unlock with your passphrase or enter a session key.'
                  : lang === 'ar'
                    ? `أدخل مفتاح API الخاص بك لمزوّد ${activeProfile.label} للبدء.`
                    : `Configure your ${activeProfile.label} API key (BYOK) to start chatting.`}
              </p>
              <p className="mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'يعمل المفتاح مباشرة من متصفحك إلى المزوّد ولا يُرسل أبداً إلى خادم الأكاديمية.'
                  : 'Your key talks directly from your browser to the provider and is never sent to Academy servers.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold whitespace-nowrap"
            style={{
              backgroundColor: 'var(--color-action-primary)',
              color: 'var(--color-action-primary-fg)',
            }}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إعداد المزوّد والمفتاح' : 'Configure Provider & Key'}</span>
          </button>
        </div>
      )}

      {/* Messages Area */}
      <div
        className={`flex-1 space-y-4 overflow-y-auto px-4 py-4 ${compact ? 'max-h-full' : ''}`}
        style={{ backgroundColor: 'var(--color-canvas)' }}
      >
        {activeSession.messages.length === 0 ? (
          <div className="mx-auto max-w-2xl space-y-5 py-4">
            <div
              className="rounded-2xl border p-5"
              style={{
                backgroundColor: 'var(--color-surface-1)',
                borderColor: 'var(--color-border-strong)',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    className="text-base font-bold sm:text-lg"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {lang === 'ar' ? (
                      <>
                        مرحباً بك في <span className="ltr-isolate">404 Found AI</span>
                      </>
                    ) : (
                      'Welcome to 404 Found AI'
                    )}
                  </h2>
                  <p className="mt-1 text-xs leading-6 sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {lang === 'ar'
                      ? 'مساعد هندسة الذكاء الاصطناعي الخاص بالأكاديمية. يدعم Gemini و OpenAI-Compatible و Ollama المحلي بنمط BYOK المباشر مع تكييف كامل لنظام التشغيل المختار.'
                      : 'Your AI engineering studio assistant. Supports direct BYOK connections to Gemini, OpenAI-compatible providers, and local Ollama with full OS track awareness.'}
                  </p>
                </div>
                <ShieldCheck
                  className="h-5 w-5 shrink-0"
                  style={{ color: 'var(--color-success)' }}
                />
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {starterPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInput(prompt);
                      textareaRef.current?.focus();
                    }}
                    className="rounded-xl border p-3 text-start text-xs leading-5 transition-colors hover:opacity-95"
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-4">
            {activeSession.messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLast = idx === activeSession.messages.length - 1;
              return (
                <article
                  key={msg.id}
                  data-testid={`chat-message-${msg.role}`}
                  className={`rounded-2xl border p-4 ${isUser ? 'ms-auto max-w-[88%]' : 'w-full'}`}
                  style={{
                    backgroundColor: isUser
                      ? 'var(--color-surface-2)'
                      : msg.errorCode
                        ? 'var(--color-error-bg)'
                        : 'var(--color-surface-1)',
                    borderColor: msg.errorCode
                      ? 'var(--color-error)'
                      : isUser
                        ? 'var(--color-border-strong)'
                        : 'var(--color-border)',
                  }}
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-bold"
                        style={{
                          color: isUser
                            ? 'var(--color-text-primary)'
                            : msg.errorCode
                              ? 'var(--color-error)'
                              : 'var(--color-accent-text)',
                        }}
                      >
                        {isUser
                          ? lang === 'ar'
                            ? 'أنت'
                            : 'You'
                          : '404 Found AI'}
                      </span>
                      {!isUser && msg.model && (
                        <span
                          className="ltr-isolate font-mono"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          {msg.providerLabel} · {msg.model}
                        </span>
                      )}
                    </div>

                    {!isUser && msg.content && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopyMessage(msg.id, msg.content)}
                          className="inline-flex min-h-[28px] items-center gap-1 rounded border px-2 text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--color-surface-2)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3" style={{ color: 'var(--color-success)' }} />
                              <span>{lang === 'ar' ? 'نُسخ' : 'Copied'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>{lang === 'ar' ? 'نسخ' : 'Copy'}</span>
                            </>
                          )}
                        </button>
                        {isLast && !isStreaming && lastUserPrompt && (
                          <button
                            type="button"
                            onClick={() => void sendPrompt(lastUserPrompt, { mode: activeMode })}
                            className="inline-flex min-h-[28px] items-center gap-1 rounded border px-2 text-[11px] font-semibold"
                            style={{
                              backgroundColor: 'var(--color-surface-2)',
                              borderColor: 'var(--color-border)',
                              color: 'var(--color-text-secondary)',
                            }}
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>{lang === 'ar' ? 'إعادة التوليد' : 'Retry'}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {isUser ? (
                    <p
                      className="whitespace-pre-wrap text-sm leading-7"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {msg.content}
                    </p>
                  ) : msg.content ? (
                    <>
                      <SafeMarkdownView content={msg.content} />
                      {!msg.errorCode && msg.citations && msg.citations.length > 0 && (
                        <div
                          data-testid="chat-citations-list"
                          className="mt-3 border-t pt-2.5"
                          style={{ borderColor: 'var(--color-border)' }}
                        >
                          <div
                            className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold"
                            style={{ color: 'var(--color-text-muted)' }}
                          >
                            <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--color-accent-text)' }} />
                            <span>
                              {lang === 'ar'
                                ? 'مصادر الأكاديمية المسترجعة للسياق:'
                                : 'Grounded Academy Curriculum Sources:'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.citations.map((cit) => (
                              <button
                                key={cit.citationId}
                                type="button"
                                onClick={() => {
                                  if (compact) closeAssistantDrawer();
                                  navigate(cit.route);
                                }}
                                title={cit.title[lang]}
                                className="inline-flex min-h-[30px] max-w-full items-center gap-1.5 rounded-lg border px-2 py-1 text-start text-[11px] font-medium transition-colors hover:opacity-90"
                                style={{
                                  backgroundColor: 'var(--color-surface-2)',
                                  borderColor: 'var(--color-border-strong)',
                                  color: 'var(--color-text-primary)',
                                }}
                              >
                                <span
                                  className="ltr-isolate shrink-0 font-mono text-[10px] font-bold"
                                  style={{ color: 'var(--color-accent-text)' }}
                                >
                                  {cit.citationId}
                                </span>
                                <span className="max-w-[200px] truncate" style={{ color: 'var(--color-text-secondary)' }}>
                                  {cit.title[lang]}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {!msg.errorCode && msg.groundingStatus === 'general_knowledge' && (
                        <div
                          data-testid="chat-general-knowledge-label"
                          className="mt-3 flex items-center gap-1.5 border-t pt-2 text-[11px]"
                          style={{
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          <Info className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--color-info)' }} />
                          <span>
                            {lang === 'ar'
                              ? 'معرفة هندسية عامة — لم يطابق السؤال درساً مفهرساً في الأكاديمية.'
                              : 'General Engineering Knowledge — no indexed academy lesson matched this query.'}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p
                      role="status"
                      className="text-xs font-medium"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {lang === 'ar' ? 'جارٍ استقبال الرد من المزوّد...' : 'Streaming response from provider...'}
                    </p>
                  )}
                </article>
              );
            })}
            <div ref={scrollEndRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="border-t p-3 sm:p-4"
        style={{
          backgroundColor: 'var(--color-surface-1)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Transparent "What will be sent?" Control Strip */}
        <div className="mx-auto mb-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              data-testid="assistant-what-sent-toggle"
              aria-expanded={showPayloadPreview}
              onClick={() => setShowPayloadPreview((prev) => !prev)}
              className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-2.5 font-semibold transition-colors"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <Eye className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'ماذا سيُرسل للمزوّد؟' : 'What will be sent?'}</span>
              {showPayloadPreview ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            <label
              className="inline-flex min-h-[30px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 font-medium"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: sharePageContext ? 'var(--color-border-strong)' : 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <input
                type="checkbox"
                data-testid="assistant-share-context-checkbox"
                checked={sharePageContext}
                onChange={(e) => setSharePageContext(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--color-action-primary)]"
              />
              <span>
                {lang === 'ar'
                  ? 'مشاركة سياق الصفحة الحالية'
                  : 'Share current page context'}
              </span>
            </label>
          </div>

          {showPayloadPreview && (
            <div
              data-testid="assistant-what-sent-panel"
              className="mt-2 rounded-xl border p-3 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                <span>
                  {lang === 'ar' ? 'معاينة الشفافية قبل الإرسال (BYOK المباشر)' : 'Outbound Payload Preview (Direct BYOK)'}
                </span>
                <span className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-success)' }}>
                  0 bytes → Academy Server
                </span>
              </div>
              <ul className="list-disc space-y-1 ps-5 text-[11px]">
                <li>
                  {lang === 'ar' ? 'الوجهة المباشرة:' : 'Direct destination:'}{' '}
                  <span className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    {activeProfile.label} ({activeProfile.model})
                  </span>
                </li>
                <li>
                  {lang === 'ar' ? 'سياق نظام التشغيل والدرس:' : 'OS & active page context:'}{' '}
                  <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    {pageContext.osTrack === 'linux' ? 'Linux Bash' : 'Windows PowerShell 7 + WSL2'}
                    {sharePageContext && pageContext.courseCode
                      ? ` · ${pageContext.courseCode}${pageContext.lessonTitle ? ` (${pageContext.lessonTitle[lang]})` : ''}`
                      : lang === 'ar'
                        ? ' · (مشاركة سياق الصفحة متوقفة)'
                        : ' · (page context sharing paused)'}
                  </span>
                </li>
                <li>
                  {lang === 'ar'
                    ? 'الاسترجاع المحلي (BM25): تُرفق فقط مقاطع الدروس المنشورة المطابقة لسؤالك داخل وسم معزول <curriculum_source>، ومفتاح API لا يدخل في الرسالة أبداً.'
                    : 'Local BM25 grounding: only matching published lesson snippets are attached inside isolated <curriculum_source> tags; your API key is never placed inside prompts.'}
                </li>
              </ul>
            </div>
          )}
        </div>

        <div className="mx-auto flex max-w-3xl items-end gap-2">
          <div className="flex-1">
            <label htmlFor="assistant-chat-input" className="sr-only">
              {lang === 'ar' ? 'اكتب سؤالك الهندسي لـ 404 Found AI' : 'Ask 404 Found AI an engineering question'}
            </label>
            <textarea
              id="assistant-chat-input"
              ref={textareaRef}
              data-testid="assistant-chat-input"
              rows={compact ? 2 : 3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              placeholder={
                lang === 'ar'
                  ? 'اسأل عن مفهوم، الصق خطأ Python/Bash، أو اطلب مراجعة هندسية... (Enter للإرسال، Shift+Enter لسطر جديد)'
                  : 'Ask a concept question, paste a traceback/command, or request an engineering review... (Enter to send)'
              }
              className="w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm leading-6 outline-none"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            />
          </div>

          {isStreaming ? (
            <button
              type="button"
              data-testid="assistant-stop-btn"
              onClick={stopStreaming}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--color-error)' }}
            >
              <Square className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إيقاف' : 'Stop'}</span>
            </button>
          ) : (
            <button
              type="submit"
              data-testid="assistant-send-btn"
              disabled={!input.trim()}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-50"
              style={{
                backgroundColor: 'var(--color-action-primary)',
                color: 'var(--color-action-primary-fg)',
              }}
            >
              <Send className="h-4 w-4" />
              <span>{lang === 'ar' ? 'إرسال' : 'Send'}</span>
            </button>
          )}
        </div>
        <p
          className="mx-auto mt-2 max-w-3xl text-[11px]"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {lang === 'ar'
            ? 'قد تحتوي مخرجات النماذج اللغوية (BYOK) على أخطاء؛ تحقّق دائماً من الدروس المستشهد بها ونتائج المختبرات الحتمية.'
            : 'BYOK model responses may contain mistakes — always verify against cited academy lessons and deterministic lab tests.'}
        </p>
      </form>
    </div>
  );
};
