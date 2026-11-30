import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Languages,
  Eye,
  Trash2,
  ShieldAlert,
  Download,
  ShieldCheck,
  Terminal,
  Monitor,
  RotateCcw,
  Cloud,
  LogIn,
  LogOut,
  RefreshCw,
  Bot,
  KeyRound,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import { PREFERENCE_STORAGE_KEYS, STORAGE_KEY } from '../state/learnerStore';

export const ProfilePage: React.FC = () => {
  const {
    lang,
    setLang,
    theme,
    setTheme,
    reducedMotion,
    setReducedMotion,
    osProfile,
    setOsTrack,
    setWindowsMode,
    reopenOsOnboarding,
    resetAllProgress,
    deleteAllLocalData,
    learner,
    navigate,
  } = useAcademy();
  const {
    activeProfile,
    hasActiveKey,
    hasEncryptedVault,
    wipeAllKeysAndVault,
    clearAllSessions,
  } = useAssistant();
  const {
    user,
    authLoading,
    syncStatus,
    lastSyncedAt,
    authError,
    signInWithGoogle,
    signOutUser,
    syncNow,
    deleteCloudAccount,
  } = useAuth();
  const [confirmMode, setConfirmMode] = useState<'none' | 'reset' | 'delete_all' | 'delete_cloud'>('none');
  const [statusMsg, setStatusMsg] = useState<
    'none' | 'reset' | 'deleted_all' | 'deleted_cloud' | 'delete_cloud_err' | 'wiped_ai'
  >('none');
  const [deletingCloud, setDeletingCloud] = useState(false);

  const completedBlocksTotal = Object.values(learner.completedBlockIds).reduce((a, b) => a + b.length, 0);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(learner, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-engineering-academy-progress-v${learner.schemaVersion}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-[820px] space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
          {lang === 'ar' ? 'الإعدادات وسهولة الوصول' : 'Settings & Accessibility'}
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {lang === 'ar'
            ? 'خصّص حساب المزامنة السحابية، نظام التشغيل التعليمي، المظهر، اللغة، وتفضيلات الحركة. يمكنك التعلم كضيف محلياً أو تسجيل الدخول للمزامنة عبر أجهزتك.'
            : 'Manage optional cloud sync, OS learning track, appearance, language, and motion preferences. Learn locally as a guest or sign in to sync across devices.'}
        </p>
      </div>

      {/* Cloud Account & Cross-Device Sync */}
      <section
        data-testid="profile-cloud-sync-section"
        className="rounded-2xl border p-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Cloud className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'الحساب والمزامنة السحابية (اختياري)' : 'Account & Cloud Sync (Optional)'}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {user
                  ? lang === 'ar'
                    ? 'يُدمج تقدمك المحلي تلقائياً دون فقدان أي درس أو محاولة سابقة مع حسابك السحابي.'
                    : 'Your local progress merges non-destructively with your cloud profile across browsers and devices.'
                  : lang === 'ar'
                    ? 'سجّل الدخول بحساب Google لحفظ ومزامنة تقدمك ومشاريعك عبر أجهزتك. عند أول تسجيل دخول يُحفظ كل تقدمك المحلي دون مسح.'
                    : 'Sign in with Google to sync your progress, FSRS reviews, and project milestones across devices. Existing local progress merges automatically.'}
              </p>
            </div>
          </div>

          {!authLoading && !user && (
            <button
              type="button"
              data-testid="profile-google-signin-btn"
              onClick={() => void signInWithGoogle()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap sm:text-sm"
              style={{
                backgroundColor: 'var(--color-action-primary)',
                color: 'var(--color-action-primary-fg)',
              }}
            >
              <LogIn className="h-4 w-4" />
              <span>{lang === 'ar' ? 'تسجيل الدخول عبر Google' : 'Sign in with Google'}</span>
            </button>
          )}
        </div>

        {authError && (
          <p role="alert" className="mt-3 text-xs font-semibold" style={{ color: 'var(--color-error)' }}>
            {authError}
          </p>
        )}

        {user && (
          <div className="mt-4 space-y-4 border-t pt-4" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full border object-cover"
                    style={{ borderColor: 'var(--color-border-strong)' }}
                  />
                ) : (
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full font-mono text-sm font-bold"
                    style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-text-primary)' }}
                  >
                    {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div>
                  <p className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {user.displayName || (lang === 'ar' ? 'متعلم مسجّل' : 'Signed-in Learner')}
                  </p>
                  <p className="ltr-isolate font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-xs font-semibold"
                  style={{
                    color:
                      syncStatus === 'synced'
                        ? 'var(--color-success)'
                        : syncStatus === 'error'
                          ? 'var(--color-warning)'
                          : 'var(--color-text-muted)',
                  }}
                >
                  {syncStatus === 'syncing'
                    ? lang === 'ar'
                      ? 'جارٍ المزامنة...'
                      : 'Syncing...'
                    : syncStatus === 'synced'
                      ? lang === 'ar'
                        ? `تمت المزامنة${lastSyncedAt ? ` (${new Date(lastSyncedAt).toLocaleTimeString()})` : ''}`
                        : `Synced${lastSyncedAt ? ` (${new Date(lastSyncedAt).toLocaleTimeString()})` : ''}`
                      : syncStatus === 'error'
                        ? lang === 'ar'
                          ? 'حفظ محلي نشط (أعد المحاولة للمزامنة)'
                          : 'Saved locally (retry sync)'
                        : lang === 'ar'
                          ? 'جاهز للمزامنة'
                          : 'Ready to sync'}
                </span>

                <button
                  type="button"
                  onClick={() => void syncNow()}
                  disabled={syncStatus === 'syncing'}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  <span>{lang === 'ar' ? 'مزامنة الآن' : 'Sync Now'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--color-border)' }}>
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar'
                  ? 'حق المحو الكامل: يحذف حسابك وجميع سجلاتك السحابية والمحلية نهائياً.'
                  : 'Right to erasure: permanently removes your cloud account, synced progress, and local records.'}
              </span>
              {confirmMode === 'delete_cloud' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={deletingCloud}
                    onClick={async () => {
                      setDeletingCloud(true);
                      const ok = await deleteCloudAccount();
                      setDeletingCloud(false);
                      setConfirmMode('none');
                      setStatusMsg(ok ? 'deleted_cloud' : 'delete_cloud_err');
                    }}
                    className="min-h-[40px] rounded-xl px-3.5 text-xs font-bold text-white whitespace-nowrap disabled:opacity-60"
                    style={{ backgroundColor: 'var(--color-error)' }}
                  >
                    {deletingCloud
                      ? lang === 'ar'
                        ? 'جارٍ الحذف...'
                        : 'Deleting...'
                      : lang === 'ar'
                        ? 'تأكيد حذف الحساب والبيانات'
                        : 'Confirm Cloud Account Deletion'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmMode('none')}
                    className="min-h-[40px] rounded-xl border px-3 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  data-testid="profile-delete-cloud-btn"
                  onClick={() => {
                    setConfirmMode('delete_cloud');
                    setStatusMsg('none');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-error)',
                    color: 'var(--color-error)',
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'حذف الحساب السحابي بالكامل' : 'Delete Cloud Account & Data'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {statusMsg === 'deleted_cloud' && (
          <p role="status" className="mt-3 text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
            {lang === 'ar'
              ? 'تم حذف حسابك السحابي وجميع بياناتك المحلية نهائياً.'
              : 'Your cloud account and local browser records have been permanently deleted.'}
          </p>
        )}
        {statusMsg === 'delete_cloud_err' && (
          <p role="alert" className="mt-3 text-xs font-semibold" style={{ color: 'var(--color-error)' }}>
            {lang === 'ar'
              ? 'تعذّر إتمام حذف الحساب السحابي الآن. حاول مجدداً.'
              : 'Could not delete cloud account right now. Please try again.'}
          </p>
        )}
      </section>

      {/* 404 Found AI — BYOK Key Privacy & Isolation */}
      <section
        data-testid="profile-ai-privacy-section"
        className="rounded-2xl border p-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Bot className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? '404 Found AI — خصوصية مفاتيح BYOK' : '404 Found AI — BYOK Key Privacy'}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'مفاتيح الذكاء الاصطناعي ومحادثات 404 Found AI معزولة تماماً عن المزامنة السحابية وخادم الأكاديمية. تبقى في ذاكرة الجلسة (أو خزنة Web Crypto المشفّرة اختيارياً على جهازك فقط).'
                  : 'Your AI API keys and 404 Found AI chats are strictly isolated from Cloud Sync and Academy servers. Keys stay in session RAM (or an optional Web Crypto encrypted local vault).'}
              </p>
              <p className="ltr-isolate mt-2 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {activeProfile.label} ({activeProfile.model}) ·{' '}
                {hasActiveKey
                  ? lang === 'ar'
                    ? 'مفتاح جلسة نشط'
                    : 'Session key active'
                  : lang === 'ar'
                    ? 'لا يوجد مفتاح في الذاكرة'
                    : 'No key in RAM'}
                {hasEncryptedVault
                  ? lang === 'ar'
                    ? ' · خزنة محلية مشفّرة موجودة'
                    : ' · Encrypted local vault present'
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/assistant')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-action-primary)',
                color: 'var(--color-accent-text)',
              }}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'إدارة المزوّدين والمفاتيح' : 'Manage Providers & Keys'}</span>
            </button>
            <button
              type="button"
              data-testid="profile-wipe-ai-keys-btn"
              onClick={() => {
                wipeAllKeysAndVault();
                clearAllSessions();
                setStatusMsg('wiped_ai');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-error)',
                color: 'var(--color-error)',
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'مسح مفاتيح ومحادثات AI' : 'Wipe AI Keys & Chats'}</span>
            </button>
          </div>
        </div>
        {statusMsg === 'wiped_ai' && (
          <p role="status" className="mt-3 text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
            {lang === 'ar'
              ? 'تم مسح جميع مفاتيح BYOK والخزنة المشفّرة وسجل محادثات 404 Found AI من هذا المتصفح.'
              : 'All BYOK keys, encrypted vault data, and local 404 Found AI chats have been wiped.'}
          </p>
        )}
      </section>

      {/* OS Learning Track */}
      <section className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {osProfile.track === 'windows' ? (
              <Monitor className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-os-windows)' }} />
            ) : (
              <Terminal className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-os-linux)' }} />
            )}
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'مسار نظام التشغيل (OS Learning Track)' : 'OS Learning Track'}
              </h2>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'يحدد صيغة الشرح، أوامر المختبر (Bash أو PowerShell 7)، ومسارات المشروع. التبديل يحافظ على تقدمك 100%.'
                  : 'Adapts lessons, terminal shell (Bash or PowerShell 7), and project briefs while preserving 100% of your progress.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOsTrack('linux')}
              aria-pressed={osProfile.track === 'linux'}
              className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
              style={{
                backgroundColor: osProfile.track === 'linux' ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                borderColor: osProfile.track === 'linux' ? 'var(--color-os-linux)' : 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              Linux (Bash)
            </button>
            <button
              type="button"
              onClick={() => setOsTrack('windows')}
              aria-pressed={osProfile.track === 'windows'}
              className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
              style={{
                backgroundColor: osProfile.track === 'windows' ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                borderColor: osProfile.track === 'windows' ? 'var(--color-os-windows)' : 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              Windows (PowerShell 7 + WSL2)
            </button>
          </div>
        </div>

        {osProfile.track === 'windows' && (
          <div className="mt-4 border-t pt-4" style={{ borderColor: 'var(--color-border)' }}>
            <p className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar' ? 'وضع الطرفية على Windows:' : 'Windows Shell Mode:'}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setWindowsMode('powershell_with_wsl_bridge')}
                aria-pressed={osProfile.windowsMode === 'powershell_with_wsl_bridge'}
                className="min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap"
                style={{
                  backgroundColor:
                    osProfile.windowsMode === 'powershell_with_wsl_bridge'
                      ? 'var(--color-surface-3)'
                      : 'var(--color-surface-2)',
                  borderColor:
                    osProfile.windowsMode === 'powershell_with_wsl_bridge'
                      ? 'var(--color-os-windows)'
                      : 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {lang === 'ar' ? 'PowerShell 7 + جسر WSL2' : 'PowerShell 7 + WSL2 Bridge'}
              </button>
              <button
                type="button"
                onClick={() => setWindowsMode('wsl2_ubuntu')}
                aria-pressed={osProfile.windowsMode === 'wsl2_ubuntu'}
                className="min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap"
                style={{
                  backgroundColor:
                    osProfile.windowsMode === 'wsl2_ubuntu'
                      ? 'var(--color-surface-3)'
                      : 'var(--color-surface-2)',
                  borderColor:
                    osProfile.windowsMode === 'wsl2_ubuntu'
                      ? 'var(--color-os-linux)'
                      : 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {lang === 'ar' ? 'WSL2 Ubuntu (أوامر Bash داخل Windows)' : 'WSL2 Ubuntu (Bash on Windows)'}
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-end border-t pt-3" style={{ borderColor: 'var(--color-border)' }}>
          <button
            type="button"
            onClick={reopenOsOnboarding}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold underline"
            style={{ color: 'var(--color-accent-text)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'إعادة فتح شاشة اختيار النظام الترحيبية' : 'Re-open Welcome OS Selector'}</span>
          </button>
        </div>
      </section>

      {/* Theme */}
      <section className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon className="h-5 w-5" style={{ color: 'var(--color-accent-text)' }} /> : <Sun className="h-5 w-5" style={{ color: 'var(--color-warning)' }} />}
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'المظهر (Theme)' : 'Appearance Theme'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? 'اختر بين المظهر الداكن الهندسي والمظهر الفاتح عالي التباين.' : 'Switch between Graphite Dark and Alabaster Light themes.'}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {(['dark', 'light'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                aria-pressed={theme === t}
                className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
                style={{
                  backgroundColor: theme === t ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                  borderColor: theme === t ? 'var(--color-action-primary)' : 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {t === 'dark' ? (lang === 'ar' ? 'داكن' : 'Dark') : (lang === 'ar' ? 'فاتح' : 'Light')}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Language & Direction */}
      <section className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Languages className="h-5 w-5" style={{ color: 'var(--color-info)' }} />
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'اللغة واتجاه الواجهة' : 'Language & Text Direction'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? 'تبقى الشيفرات والأوامر معزولة بـ LTR في جميع الأوضاع.' : 'Code snippets and shell paths always stay LTR-isolated.'}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLang('ar')}
              aria-pressed={lang === 'ar'}
              className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
              style={{
                backgroundColor: lang === 'ar' ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                borderColor: lang === 'ar' ? 'var(--color-action-primary)' : 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              العربية (RTL)
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
              style={{
                backgroundColor: lang === 'en' ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                borderColor: lang === 'en' ? 'var(--color-action-primary)' : 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              English (LTR)
            </button>
          </div>
        </div>
      </section>

      {/* Reduced Motion */}
      <section className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Eye className="h-5 w-5" style={{ color: 'var(--color-accent-text)' }} />
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'تقليل الحركة (Reduced Motion)' : 'Reduced Motion'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? 'يعطّل الانتقالات والحركات غير الضرورية.' : 'Disables non-essential animations and smooth scroll.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            onClick={() => setReducedMotion(!reducedMotion)}
            className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
            style={{
              backgroundColor: reducedMotion ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
              borderColor: reducedMotion ? 'var(--color-action-primary)' : 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            {reducedMotion ? (lang === 'ar' ? 'مفعّل' : 'Enabled') : (lang === 'ar' ? 'تلقائي' : 'System default')}
          </button>
        </div>
      </section>

      {/* Local Storage, Export & Reset */}
      <section className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--color-warning)' }} />
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'بيانات التعلّم المحلية' : 'Local Prototype Storage'}
              </h2>
              <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                schema v{learner.schemaVersion}
              </span>
            </div>
            <p className="mt-1 text-xs tabular-nums sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? `خطوات مكتملة: ${completedBlocksTotal} · مختبرات: ${learner.completedLabs.length} · محاولات تحقق: ${Object.keys(learner.attempts).length}. محفوظ محلياً في متصفحك مع إمكانية المزامنة السحابية الاختيارية.`
                : `Completed blocks: ${completedBlocksTotal} · Labs: ${learner.completedLabs.length} · Attempts: ${Object.keys(learner.attempts).length}. Stored locally with optional cloud sync.`}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              >
                <Download className="h-4 w-4" />
                <span>{lang === 'ar' ? 'تصدير التقدم (JSON)' : 'Export Progress (JSON)'}</span>
              </button>

              {confirmMode === 'none' || confirmMode === 'delete_cloud' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmMode('reset');
                      setStatusMsg('none');
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
                    style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-warning)' }}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{lang === 'ar' ? 'إعادة ضبط التقدم المحلي' : 'Reset Learning Progress'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmMode('delete_all');
                      setStatusMsg('none');
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
                    style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-error)', color: 'var(--color-error)' }}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{lang === 'ar' ? 'حذف جميع البيانات والتفضيلات' : 'Delete All Local Data & Preferences'}</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmMode === 'delete_all') {
                        wipeAllKeysAndVault();
                        deleteAllLocalData();
                        setStatusMsg('deleted_all');
                      } else {
                        resetAllProgress();
                        setStatusMsg('reset');
                      }
                      setConfirmMode('none');
                    }}
                    className="min-h-[44px] rounded-xl px-4 text-xs font-bold text-white whitespace-nowrap"
                    style={{ backgroundColor: 'var(--color-error)' }}
                  >
                    {confirmMode === 'delete_all'
                      ? lang === 'ar'
                        ? 'تأكيد الحذف الكامل'
                        : 'Confirm Full Delete'
                      : lang === 'ar'
                        ? 'تأكيد المسح'
                        : 'Confirm Reset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmMode('none')}
                    className="min-h-[44px] rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
                    style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                  >
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              )}

              {statusMsg === 'reset' && (
                <span role="status" className="text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
                  {lang === 'ar' ? 'تم مسح التقدم المحلي بنجاح (مع الإبقاء على تفضيلات العرض).' : 'Learning progress cleared (display preferences preserved).'}
                </span>
              )}
              {statusMsg === 'deleted_all' && (
                <span role="status" className="text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
                  {lang === 'ar' ? 'تم حذف جميع بيانات التقدم وتفضيلات المتصفح بالكامل.' : 'All local progress and browser preference keys deleted.'}
                </span>
              )}
            </div>

            <div
              className="mt-5 space-y-1.5 rounded-xl border p-4 text-xs"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--color-text-primary)' }}>
                <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--color-success)' }} />
                <span>{lang === 'ar' ? 'الخصوصية والملكية الكاملة لبياناتك' : 'Privacy & Data Ownership'}</span>
              </div>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'تعمل المنصة بنمط محلي أولاً (Local-First) بدون تتبع إعلاني. في وضع الضيف لا تغادر بياناتك متصفحك، وعند اختيار المزامنة بحساب Google يمكنك تصدير نسخة JSON أو حذف حسابك وجميع بياناتك نهائياً في أي وقت.'
                  : 'The academy runs local-first with zero ad tracking. In guest mode your progress stays in your browser; when signed in with Google you can export JSON or permanently erase your cloud account and local records at any time.'}
              </p>
              <p className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                Keys: {[STORAGE_KEY, ...PREFERENCE_STORAGE_KEYS].join(', ')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
