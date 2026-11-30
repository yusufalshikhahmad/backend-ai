import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  ShieldCheck,
  PlugZap,
  ExternalLink,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import { useAssistant } from '../../context/AssistantContext';
import { PROVIDER_PRESETS } from '../../ai/providers/types';
import { validateProviderBaseUrl } from '../../ai/security/urlValidator';
import { MIN_VAULT_PASSPHRASE_LENGTH } from '../../ai/security/keyVault';

interface ProviderSettingsPanelProps {
  compact?: boolean;
  onConfigured?: () => void;
}

export const ProviderSettingsPanel: React.FC<ProviderSettingsPanelProps> = ({
  compact = false,
  onConfigured,
}) => {
  const { lang } = useAcademy();
  const {
    providerState,
    activeProfile,
    activeKeyMasked,
    hasActiveKey,
    hasEncryptedVault,
    vaultUnlocked,
    testingConnection,
    lastConnectionTest,
    selectProfile,
    updateProfile,
    setSessionApiKey,
    saveKeysToEncryptedVault,
    unlockEncryptedVault,
    lockVaultSession,
    wipeAllKeysAndVault,
    testActiveConnection,
  } = useAssistant();

  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [rememberOnDevice, setRememberOnDevice] = useState(false);
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [unlockPassphrase, setUnlockPassphrase] = useState('');
  const [vaultFeedback, setVaultFeedback] = useState<{ tone: 'ok' | 'error'; text: string } | null>(
    null
  );

  const activePreset = useMemo(
    () => PROVIDER_PRESETS.find((p) => p.presetId === activeProfile.presetId) ?? PROVIDER_PRESETS[0],
    [activeProfile.presetId]
  );

  const urlCheck = useMemo(
    () => validateProviderBaseUrl(activeProfile.baseUrl),
    [activeProfile.baseUrl]
  );

  const handleApplySessionKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setSessionApiKey(activeProfile.id, keyInput.trim());
    setKeyInput('');
    setVaultFeedback({
      tone: 'ok',
      text:
        lang === 'ar'
          ? 'تم حفظ المفتاح في ذاكرة الجلسة فقط (يُمسح تلقائياً عند إغلاق أو تحديث الصفحة).'
          : 'API key stored in session memory only (automatically wiped on reload/close).',
    });
  };

  const handleSaveEncryptedVault = async () => {
    if (vaultPassphrase.length < MIN_VAULT_PASSPHRASE_LENGTH) {
      setVaultFeedback({
        tone: 'error',
        text:
          lang === 'ar'
            ? `يجب أن تتكون عبارة المرور من ${MIN_VAULT_PASSPHRASE_LENGTH} أحرف على الأقل.`
            : `Passphrase must be at least ${MIN_VAULT_PASSPHRASE_LENGTH} characters.`,
      });
      return;
    }
    try {
      if (keyInput.trim()) {
        setSessionApiKey(activeProfile.id, keyInput.trim());
        setKeyInput('');
      }
      await saveKeysToEncryptedVault(vaultPassphrase);
      setVaultPassphrase('');
      setRememberOnDevice(false);
      setVaultFeedback({
        tone: 'ok',
        text:
          lang === 'ar'
            ? 'تم تشفير المفاتيح محلياً عبر Web Crypto (AES-GCM 256) على هذا الجهاز فقط دون تخزين عبارة المرور.'
            : 'Keys encrypted locally with Web Crypto (AES-GCM 256) on this device only; passphrase is never stored.',
      });
    } catch (err) {
      setVaultFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Encryption failed.',
      });
    }
  };

  const handleUnlockVault = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const count = await unlockEncryptedVault(unlockPassphrase);
      setUnlockPassphrase('');
      setVaultFeedback({
        tone: 'ok',
        text:
          lang === 'ar'
            ? `تم فك قفل الخزنة المحلية واستعادة ${count} مفتاح للجلسة الحالية.`
            : `Local vault unlocked and restored ${count} key(s) into session memory.`,
      });
    } catch {
      setVaultFeedback({
        tone: 'error',
        text:
          lang === 'ar'
            ? 'عبارة المرور غير صحيحة أو بيانات الخزنة تالفة.'
            : 'Incorrect passphrase or corrupted vault data.',
      });
    }
  };

  const handleTest = async () => {
    if (keyInput.trim()) {
      setSessionApiKey(activeProfile.id, keyInput.trim());
      setKeyInput('');
    }
    const res = await testActiveConnection();
    if (res.ok && onConfigured) {
      onConfigured();
    }
  };

  return (
    <div className="space-y-5" data-testid="provider-settings-panel">
      {/* Zero-Server-Key Privacy Guarantee Banner */}
      <div
        className="rounded-xl border p-4"
        style={{
          backgroundColor: 'var(--color-surface-2)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-success)' }} />
          <div className="space-y-1 text-xs leading-relaxed">
            <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar'
                ? 'مفاتيحك تبقى داخل متصفحك فقط (BYOK — اتصال مباشر بالمزوّد)'
                : 'Your keys stay strictly in your browser (BYOK — Direct to Provider)'}
            </p>
            <p style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'لا يُرسل مفتاح API أبداً إلى خادم الأكاديمية أو قاعدة البيانات أو المزامنة السحابية. الافتراضي هو الحفظ في ذاكرة الجلسة فقط (RAM).'
                : 'API keys are never sent to the academy server, PostgreSQL, Firebase, or Cloud Sync. Session-only memory (RAM) is the default.'}
            </p>
          </div>
        </div>
      </div>

      {/* Unlock Existing Encrypted Device Vault if Locked */}
      {hasEncryptedVault && !vaultUnlocked && (
        <form
          onSubmit={(e) => void handleUnlockVault(e)}
          data-testid="vault-unlock-form"
          className="space-y-3 rounded-xl border p-4"
          style={{
            backgroundColor: 'var(--color-surface-1)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              <Lock className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
              <span>
                {lang === 'ar' ? 'خزنة مفاتيح محلية مشفرة موجودة على هذا الجهاز' : 'Encrypted local key vault detected on this device'}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="vault-unlock-input" className="sr-only">
              {lang === 'ar' ? 'عبارة مرور الخزنة' : 'Vault passphrase'}
            </label>
            <input
              id="vault-unlock-input"
              data-testid="vault-unlock-input"
              type="password"
              value={unlockPassphrase}
              onChange={(e) => setUnlockPassphrase(e.target.value)}
              placeholder={lang === 'ar' ? 'أدخل عبارة المرور لفتح الخزنة...' : 'Enter passphrase to unlock...'}
              className="min-h-[42px] flex-1 rounded-lg border px-3 text-sm"
              style={{
                backgroundColor: 'var(--color-canvas)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            <button
              type="submit"
              data-testid="vault-unlock-btn"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-action-primary)',
                color: 'var(--color-action-primary-fg)',
              }}
            >
              <Unlock className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'فتح الخزنة' : 'Unlock Vault'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Step 1: Choose Provider */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          {lang === 'ar' ? '1. اختر مزوّد الذكاء الاصطناعي' : '1. Choose AI Provider'}
        </h3>
        <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
          {providerState.profiles.map((profile) => {
            const selected = profile.id === activeProfile.id;
            return (
              <button
                key={profile.id}
                type="button"
                data-testid={`provider-option-${profile.presetId}`}
                aria-pressed={selected}
                onClick={() => {
                  selectProfile(profile.id);
                  setKeyInput('');
                }}
                className="flex min-h-[56px] flex-col items-start justify-between rounded-xl border p-3 text-start transition-colors"
                style={{
                  backgroundColor: selected ? 'var(--color-surface-2)' : 'var(--color-surface-1)',
                  borderColor: selected ? 'var(--color-action-primary)' : 'var(--color-border)',
                }}
              >
                <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {profile.label}
                </span>
                <span className="mt-1 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                  {profile.requiresKey
                    ? lang === 'ar'
                      ? 'مفتاح BYOK'
                      : 'BYOK Key'
                    : lang === 'ar'
                      ? 'محلي بدون مفتاح'
                      : 'Local · Keyless'}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          <span>{activePreset.description[lang]}</span>
          <a
            href={activePreset.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold underline"
            style={{ color: 'var(--color-accent-text)' }}
          >
            <span>{lang === 'ar' ? 'احصل على مفتاحك' : 'Get API Key'}</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Special Warnings for Custom Endpoint / Local CORS / Anthropic */}
      {activeProfile.family === 'custom_openai' && (
        <div
          className="flex items-start gap-2.5 rounded-xl border p-3 text-xs"
          style={{
            backgroundColor: 'var(--color-warning-bg)',
            borderColor: 'var(--color-warning)',
            color: 'var(--color-text-primary)',
          }}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-warning)' }} />
          <span>
            {lang === 'ar'
              ? 'تنبيه أمان: عند استخدام Base URL مخصص، يُرسل مفتاحك ورسائلك مباشرةً إلى الخادم الذي تدخله. استخدم فقط نقاط نهاية HTTPS موثوقة أو localhost.'
              : 'Security notice: With a custom Base URL, your API key and prompts are sent directly to the endpoint you specify. Only use trusted HTTPS or localhost URLs.'}
          </span>
        </div>
      )}

      {activeProfile.family === 'local_openai' && (
        <div
          className="rounded-xl border p-3 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--color-info-bg)',
            borderColor: 'var(--color-border-strong)',
            color: 'var(--color-text-secondary)',
          }}
        >
          {lang === 'ar' ? (
            <>
              لتفعيل اتصال المتصفح بـ Ollama محلياً، شغّله مع السماح بـ CORS:{' '}
              <code dir="ltr" className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                OLLAMA_ORIGINS=&quot;*&quot; ollama serve
              </code>
            </>
          ) : (
            <>
              To allow browser requests to local Ollama, start it with CORS enabled:{' '}
              <code dir="ltr" className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                OLLAMA_ORIGINS=&quot;*&quot; ollama serve
              </code>
            </>
          )}
        </div>
      )}

      {activeProfile.family === 'anthropic' && (
        <label
          className="flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs"
          style={{
            backgroundColor: 'var(--color-warning-bg)',
            borderColor: 'var(--color-warning)',
            color: 'var(--color-text-primary)',
          }}
        >
          <input
            type="checkbox"
            data-testid="anthropic-opt-in-checkbox"
            checked={Boolean(activeProfile.anthropicBrowserOptIn)}
            onChange={(e) =>
              updateProfile(activeProfile.id, { anthropicBrowserOptIn: e.target.checked })
            }
            className="mt-0.5 h-4 w-4"
          />
          <span>
            {lang === 'ar'
              ? 'أوافق على إرسال ترويسة الاتصال المباشر للمتصفح (anthropic-dangerous-direct-browser-access) مباشرة من متصفحي إلى Anthropic دون المرور بخادم الأكاديمية.'
              : 'I opt in to direct browser requests (anthropic-dangerous-direct-browser-access) from my browser to Anthropic without proxying through the academy server.'}
          </span>
        </label>
      )}

      {/* Step 2: Endpoint, Model & API Key */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="provider-base-url"
            className="block text-xs font-semibold"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {lang === 'ar' ? 'عنوان نقطة النهاية (Base URL)' : 'Endpoint Base URL'}
          </label>
          <input
            id="provider-base-url"
            data-testid="provider-base-url-input"
            dir="ltr"
            type="url"
            value={activeProfile.baseUrl}
            onChange={(e) => updateProfile(activeProfile.id, { baseUrl: e.target.value })}
            className="ltr-isolate min-h-[42px] w-full rounded-lg border px-3 font-mono text-xs"
            style={{
              backgroundColor: 'var(--color-canvas)',
              borderColor: urlCheck.ok ? 'var(--color-border)' : 'var(--color-error)',
              color: 'var(--color-text-primary)',
            }}
          />
          {!urlCheck.ok && urlCheck.error && (
            <p className="text-xs" style={{ color: 'var(--color-error)' }}>
              {urlCheck.error[lang]}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="provider-model-id"
            className="block text-xs font-semibold"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {lang === 'ar' ? 'اسم النموذج (Model ID)' : 'Model ID'}
          </label>
          <input
            id="provider-model-id"
            data-testid="provider-model-input"
            dir="ltr"
            type="text"
            value={activeProfile.model}
            onChange={(e) => updateProfile(activeProfile.id, { model: e.target.value })}
            className="ltr-isolate min-h-[42px] w-full rounded-lg border px-3 font-mono text-xs"
            style={{
              backgroundColor: 'var(--color-canvas)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {activePreset.suggestedModels.map((modelName) => (
              <button
                key={modelName}
                type="button"
                onClick={() => updateProfile(activeProfile.id, { model: modelName })}
                className="ltr-isolate rounded-md border px-2 py-1 font-mono text-[11px] transition-colors"
                style={{
                  backgroundColor:
                    activeProfile.model === modelName
                      ? 'var(--color-surface-2)'
                      : 'transparent',
                  borderColor:
                    activeProfile.model === modelName
                      ? 'var(--color-action-primary)'
                      : 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {modelName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* API Key Form */}
      <form onSubmit={handleApplySessionKey} className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="provider-api-key-input"
            className="text-xs font-semibold"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {activeProfile.requiresKey
              ? lang === 'ar'
                ? 'مفتاح API الشخصي (ذاكرة الجلسة فقط افتراضياً)'
                : 'Personal API Key (Session RAM Only by Default)'
              : lang === 'ar'
                ? 'مفتاح محلي اختياري (غير مطلوب لـ Ollama)'
                : 'Optional Local Auth Token (Not required for Ollama)'}
          </label>
          {hasActiveKey && (
            <span
              data-testid="active-key-status"
              className="ltr-isolate font-mono text-xs"
              style={{ color: 'var(--color-success)' }}
            >
              {lang === 'ar' ? `نشط في الذاكرة: ${activeKeyMasked}` : `Active in RAM: ${activeKeyMasked}`}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div dir="ltr" className="ltr-isolate relative flex-1">
            <input
              id="provider-api-key-input"
              data-testid="provider-api-key-input"
              dir="ltr"
              type={showKey ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder={
                hasActiveKey
                  ? lang === 'ar'
                    ? 'مفتاح نشط في الجلسة — أدخل مفتاحاً جديداً للاستبدال'
                    : 'Key active in session — paste a new key to replace'
                  : activePreset.keyPlaceholder
              }
              className="min-h-[42px] w-full rounded-lg border pl-3 pr-10 font-mono text-xs"
              style={{
                backgroundColor: 'var(--color-canvas)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              aria-label={showKey ? (lang === 'ar' ? 'إخفاء المفتاح' : 'Hide key') : lang === 'ar' ? 'إظهار المفتاح' : 'Show key'}
              className="absolute inset-y-0 right-1 flex w-9 items-center justify-center"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <button
            type="submit"
            data-testid="save-session-key-btn"
            disabled={!keyInput.trim()}
            className="min-h-[42px] rounded-lg border px-4 text-xs font-semibold whitespace-nowrap disabled:opacity-50"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text-primary)',
            }}
          >
            {lang === 'ar' ? 'حفظ للجلسة' : 'Set for Session'}
          </button>

          <button
            type="button"
            data-testid="test-connection-btn"
            disabled={testingConnection}
            onClick={() => void handleTest()}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold whitespace-nowrap disabled:opacity-60"
            style={{
              backgroundColor: 'var(--color-action-primary)',
              color: 'var(--color-action-primary-fg)',
            }}
          >
            <PlugZap className="h-3.5 w-3.5" />
            <span>
              {testingConnection
                ? lang === 'ar'
                  ? 'جاري الاختبار...'
                  : 'Testing...'
                : lang === 'ar'
                  ? 'اختبار الاتصال'
                  : 'Test Connection'}
            </span>
          </button>
        </div>
      </form>

      {/* Connection Test Result */}
      {lastConnectionTest && (
        <div
          role="status"
          data-testid="connection-test-result"
          className="flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed"
          style={{
            backgroundColor: lastConnectionTest.ok ? 'var(--color-success-bg)' : 'var(--color-error-bg)',
            borderColor: lastConnectionTest.ok ? 'var(--color-success)' : 'var(--color-error)',
            color: 'var(--color-text-primary)',
          }}
        >
          {lastConnectionTest.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-success)' }} />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-error)' }} />
          )}
          <span>{lastConnectionTest.userMessage[lang]}</span>
        </div>
      )}

      {/* Optional Encrypted Local Vault Controls */}
      <div
        className="space-y-3 rounded-xl border p-4"
        style={{
          backgroundColor: 'var(--color-surface-1)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            <input
              type="checkbox"
              data-testid="remember-device-checkbox"
              checked={rememberOnDevice}
              onChange={(e) => setRememberOnDevice(e.target.checked)}
              className="h-4 w-4"
            />
            <span>
              {lang === 'ar'
                ? 'تذكّر المفاتيح مشفرةً على هذا الجهاز (AES-GCM بعبارة مرور)'
                : 'Remember keys encrypted on this device (AES-GCM + Passphrase)'}
            </span>
          </label>

          <div className="flex items-center gap-2">
            {hasEncryptedVault && vaultUnlocked && (
              <button
                type="button"
                data-testid="lock-vault-btn"
                onClick={() => {
                  lockVaultSession();
                  setVaultFeedback({
                    tone: 'ok',
                    text:
                      lang === 'ar'
                        ? 'تم قفل الخزنة ومسح المفاتيح من الذاكرة.'
                        : 'Vault locked and session RAM keys cleared.',
                  });
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium"
                style={{
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'قفل' : 'Lock'}</span>
              </button>
            )}
            {(hasActiveKey || hasEncryptedVault) && (
              <button
                type="button"
                data-testid="wipe-all-keys-btn"
                onClick={() => {
                  wipeAllKeysAndVault();
                  setKeyInput('');
                  setVaultFeedback({
                    tone: 'ok',
                    text:
                      lang === 'ar'
                        ? 'تم مسح جميع مفاتيح الجلسة والخزنة المشفرة نهائياً.'
                        : 'All session keys and encrypted local vault wiped permanently.',
                  });
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
                style={{
                  borderColor: 'var(--color-error)',
                  color: 'var(--color-error)',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'مسح كل المفاتيح' : 'Wipe All Keys'}</span>
              </button>
            )}
          </div>
        </div>

        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
          {lang === 'ar'
            ? 'الصدق الأمني: التشفير المحلي يحمي المفاتيح من القراءة العرضية في تخزين المتصفح، لكنه لا يحمي من هجمات XSS النشطة أو إضافات المتصفح الخبيثة أثناء فتح الخزنة. على الأجهزة المشتركة أبقِ وضع الجلسة فقط.'
            : 'Honest threat model: Local AES-GCM protects against casual browser-storage inspection, not active XSS or malicious browser extensions while unlocked. On shared devices, keep Session-Only mode.'}
        </p>

        {rememberOnDevice && (
          <div className="flex flex-col gap-2 pt-1 sm:flex-row">
            <label htmlFor="vault-save-passphrase" className="sr-only">
              {lang === 'ar' ? 'عبارة مرور التشفير (10 أحرف فأكثر)' : 'Encryption passphrase (10+ characters)'}
            </label>
            <input
              id="vault-save-passphrase"
              data-testid="vault-save-passphrase-input"
              type="password"
              value={vaultPassphrase}
              onChange={(e) => setVaultPassphrase(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? `عبارة مرور قوية (${MIN_VAULT_PASSPHRASE_LENGTH} أحرف فأكثر — لن تُخزن)`
                  : `Strong passphrase (${MIN_VAULT_PASSPHRASE_LENGTH}+ chars — never stored)`
              }
              className="min-h-[40px] flex-1 rounded-lg border px-3 text-xs"
              style={{
                backgroundColor: 'var(--color-canvas)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            <button
              type="button"
              data-testid="save-encrypted-vault-btn"
              onClick={() => void handleSaveEncryptedVault()}
              className="min-h-[40px] rounded-lg px-4 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-action-primary)',
                color: 'var(--color-action-primary-fg)',
              }}
            >
              {lang === 'ar' ? 'تشفير وحفظ محلياً' : 'Encrypt & Save Locally'}
            </button>
          </div>
        )}

        {vaultFeedback && (
          <p
            role="status"
            data-testid="vault-feedback"
            className="text-xs font-medium"
            style={{
              color: vaultFeedback.tone === 'ok' ? 'var(--color-success)' : 'var(--color-error)',
            }}
          >
            {vaultFeedback.text}
          </p>
        )}
      </div>
    </div>
  );
};
