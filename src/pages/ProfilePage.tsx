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
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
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
  } = useAcademy();
  const [confirmMode, setConfirmMode] = useState<'none' | 'reset' | 'delete_all'>('none');
  const [statusMsg, setStatusMsg] = useState<'none' | 'reset' | 'deleted_all'>('none');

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
            ? 'خصّص نظام التشغيل التعليمي، المظهر، اللغة واتجاه الواجهة، وتفضيلات الحركة. تُحفظ جميع البيانات محلياً في متصفحك فقط.'
            : 'Customize your OS learning track, appearance, language/direction, and motion preferences. All state stays strictly local in your browser.'}
        </p>
      </div>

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
                ? `خطوات مكتملة: ${completedBlocksTotal} · مختبرات: ${learner.completedLabs.length} · محاولات تحقق: ${Object.keys(learner.attempts).length}. لا يوجد خادم أو مزامنة سحابية في هذه النسخة.`
                : `Completed blocks: ${completedBlocksTotal} · Labs: ${learner.completedLabs.length} · Attempts: ${Object.keys(learner.attempts).length}. Stored strictly in localStorage.`}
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

              {confirmMode === 'none' ? (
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
                <span>{lang === 'ar' ? 'الخصوصية وتخزين المتصفح المحلي' : 'Local Privacy & Storage Disclosure'}</span>
              </div>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'تعمل هذه النسخة دون خادم أو تسجيل دخول أو تتبع أو تحليلات. لا يغادر أي سجل تعلم أو ملاحظة تأمل متصفحك. لتصدير نسخة احتياطية قبل تجربة متصفح أو جهاز آخر، استخدم زر التصدير أعلاه.'
                  : 'No backend, login, cookies, or third-party telemetry are used. All progress and reflections remain strictly inside this browser profile. Export JSON above to back up or transfer between browsers.'}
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
