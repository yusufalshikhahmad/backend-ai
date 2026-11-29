import React, { useState } from 'react';
import {
  Terminal,
  Monitor,
  Check,
  ArrowLeft,
  ArrowRight,
  Languages,
  Sun,
  Moon,
  Layers,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { OsTrack, WindowsShellPreference } from '../types/academy';

/**
 * First-visit clean Welcome Canvas allowing new learners to select their
 * primary workstation OS (Linux Native vs Windows PowerShell 7 + WSL2 Bridge)
 * before entering the academy. Switching OS later is always instant and preserves progress.
 */
export const OsOnboardingScreen: React.FC = () => {
  const { lang, toggleLang, theme, toggleTheme, osProfile, completeOsOnboarding } = useAcademy();
  const [selectedTrack, setSelectedTrack] = useState<OsTrack>(osProfile.track);
  const [windowsMode, setWindowsMode] = useState<WindowsShellPreference>(osProfile.windowsMode);

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const handleConfirm = () => {
    completeOsOnboarding(selectedTrack, windowsMode);
  };

  const handleSkip = () => {
    completeOsOnboarding('linux', 'powershell_with_wsl_bridge');
  };

  return (
    <div
      className="academy-grid-bg flex min-h-screen flex-col"
      style={{ backgroundColor: 'var(--color-canvas)', color: 'var(--color-text-primary)' }}
    >
      {/* Minimal Top Bar */}
      <header
        className="border-b px-4 py-3 sm:px-6"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="brand-mark-bg flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold"
            >
              AE
            </span>
            <span className="ltr-isolate text-sm font-bold tracking-tight sm:text-base">
              AI Engineering Academy
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'ar' ? 'Switch to English (LTR)' : 'التبديل إلى العربية (RTL)'}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <Languages className="h-4 w-4" />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? lang === 'ar'
                    ? 'التبديل إلى المظهر الفاتح'
                    : 'Switch to light theme'
                  : lang === 'ar'
                    ? 'التبديل إلى المظهر الداكن'
                    : 'Switch to dark theme'
              }
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Selection Canvas */}
      <main id="main-content" className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p
            className={`mb-3 text-xs font-semibold ${lang === 'en' ? 'font-mono uppercase tracking-wider' : ''}`}
            style={{ color: 'var(--color-accent-text)' }}
          >
            {lang === 'ar' ? 'الخطوة الأولى · تخصيص بيئة التعلّم' : 'Step 1 · Tailor Your Workstation'}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
            {lang === 'ar'
              ? 'اختر نظام التشغيل الذي تدرس عليه اليوم'
              : 'Choose the operating system you are learning on today'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'تتكيّف الدروس والأمثلة ومحاكي الطرفية والاختبارات تلقائياً مع نظامك المختار. يمكنك التبديل بين Linux و Windows في أي لحظة دون فقدان أي تقدّم.'
              : 'Lessons, code snippets, the live terminal sandbox, and quizzes automatically adapt to your workstation. You can switch between Linux and Windows anytime with 100% progress preserved.'}
          </p>
        </div>

        {/* Two Balanced OS Cards */}
        <div
          role="radiogroup"
          aria-label={lang === 'ar' ? 'اختيار نظام التشغيل الأساسي' : 'Primary operating system track'}
          className="mt-8 grid gap-5 md:grid-cols-2"
        >
          {/* Linux Native Card */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedTrack === 'linux'}
            data-testid="os-choice-linux"
            onClick={() => setSelectedTrack('linux')}
            className="flex flex-col justify-between rounded-2xl border p-6 text-start transition-colors"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: selectedTrack === 'linux' ? 'var(--color-os-linux)' : 'var(--color-border)',
              boxShadow:
                selectedTrack === 'linux'
                  ? '0 0 0 2px var(--color-os-linux)'
                  : 'none',
            }}
          >
            <div>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--color-os-linux-bg)', color: 'var(--color-os-linux)' }}
                  >
                    <Terminal className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">
                      {lang === 'ar' ? 'Linux (Bash & POSIX)' : 'Linux (Bash & POSIX)'}
                    </h2>
                    <p className="text-xs font-medium" style={{ color: 'var(--color-os-linux)' }}>
                      {lang === 'ar' ? 'Ubuntu · Debian · WSL2 · خوادم السحابة' : 'Ubuntu · Debian · WSL2 · Cloud Servers'}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    borderColor: selectedTrack === 'linux' ? 'var(--color-os-linux)' : 'var(--color-border-strong)',
                    backgroundColor: selectedTrack === 'linux' ? 'var(--color-os-linux)' : 'transparent',
                    color: '#04131C',
                  }}
                >
                  {selectedTrack === 'linux' && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
              </div>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'البيئة القياسية لخوادم الذكاء الاصطناعي وحاويات Docker و GPU. تتدرّب مباشرةً على Bash و chmod و grep و export و systemd.'
                  : 'The industry standard for AI servers, Docker containers, and GPU nodes. Practice natively with Bash, chmod, grep, export, and POSIX paths.'}
              </p>

              {/* Live Terminal Preview */}
              <div
                className="ltr-isolate mt-5 rounded-xl border p-3.5 font-mono text-xs leading-relaxed"
                style={{ backgroundColor: '#090C11', borderColor: '#222C3C', color: '#CBD5E1' }}
              >
                <div>
                  <span className="text-[#34D399]">engineer@aib</span>
                  <span className="text-[#64748B]">:</span>
                  <span className="text-[#38BDF8]">~/ai-backend</span>
                  <span className="text-[#94A3B8]">$ </span>
                  <span className="text-[#F8FAFC]">ls -la &amp;&amp; chmod 600 .env</span>
                </div>
                <div className="mt-1 text-[#94A3B8]">-rw-------  .env  |  drwxr-xr-x  services/</div>
                <div className="mt-1">
                  <span className="text-[#34D399]">$ </span>
                  <span className="text-[#F8FAFC]">tail -n 20 logs/api.log | grep ERROR</span>
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar'
                ? 'مناسب لمستخدمي Ubuntu أو Fedora أو macOS (POSIX) أو خوادم SSH'
                : 'Best for Ubuntu, Fedora, macOS (POSIX), or remote SSH servers'}
            </div>
          </button>

          {/* Windows (PowerShell 7 + WSL2 Bridge) Card */}
          <button
            type="button"
            role="radio"
            aria-checked={selectedTrack === 'windows'}
            data-testid="os-choice-windows"
            onClick={() => setSelectedTrack('windows')}
            className="flex flex-col justify-between rounded-2xl border p-6 text-start transition-colors"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: selectedTrack === 'windows' ? 'var(--color-os-windows)' : 'var(--color-border)',
              boxShadow:
                selectedTrack === 'windows'
                  ? '0 0 0 2px var(--color-os-windows)'
                  : 'none',
            }}
          >
            <div>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--color-os-windows-bg)', color: 'var(--color-os-windows)' }}
                  >
                    <Monitor className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">
                      {lang === 'ar' ? 'Windows (PowerShell 7 + WSL2)' : 'Windows (PowerShell 7 + WSL2)'}
                    </h2>
                    <p className="text-xs font-medium" style={{ color: 'var(--color-os-windows)' }}>
                      {lang === 'ar' ? 'PowerShell 7 · Windows 10/11 · جسر WSL2' : 'PowerShell 7 · Windows 10/11 · WSL2 Bridge'}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    borderColor: selectedTrack === 'windows' ? 'var(--color-os-windows)' : 'var(--color-border-strong)',
                    backgroundColor: selectedTrack === 'windows' ? 'var(--color-os-windows)' : 'transparent',
                    color: '#FFFFFF',
                  }}
                >
                  {selectedTrack === 'windows' && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
              </div>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'ابدأ فوراً على جهازك بـ Windows مع أوامر PowerShell 7 الأصيلة ($env: و icacls و Select-String) مع جسر ذكي يشرح المكافئ في Linux و WSL2.'
                  : 'Learn immediately on your Windows machine with native PowerShell 7 ($env:, icacls, Select-String) plus clear bridges to WSL2 and Linux production servers.'}
              </p>

              {/* Live PowerShell Preview */}
              <div
                className="ltr-isolate mt-5 rounded-xl border p-3.5 font-mono text-xs leading-relaxed"
                style={{ backgroundColor: '#090C11', borderColor: '#222C3C', color: '#CBD5E1' }}
              >
                <div>
                  <span className="text-[#60A5FA]">PS C:\Users\engineer\ai-backend&gt; </span>
                  <span className="text-[#F8FAFC]">Get-ChildItem -Force</span>
                </div>
                <div className="mt-1 text-[#94A3B8]">-a---h  .env  |  d-----  services\</div>
                <div className="mt-1">
                  <span className="text-[#60A5FA]">PS&gt; </span>
                  <span className="text-[#F8FAFC]">Get-Content logs\api.log | Select-String ERROR</span>
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              {lang === 'ar'
                ? 'مناسب لمستخدمي Windows 10/11 و Docker Desktop مع WSL2'
                : 'Best for Windows 10/11 laptops and Docker Desktop with WSL2'}
            </div>
          </button>
        </div>

        {/* Optional Windows Sub-Mode Selector */}
        {selectedTrack === 'windows' && (
          <div
            className="mt-5 rounded-xl border p-4"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              <Layers className="h-4 w-4" style={{ color: 'var(--color-os-windows)' }} />
              <span>
                {lang === 'ar' ? 'تفضيل الطرفية على Windows:' : 'Preferred shell on Windows:'}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={windowsMode === 'powershell_with_wsl_bridge'}
                onClick={() => setWindowsMode('powershell_with_wsl_bridge')}
                className="min-h-[44px] rounded-xl border px-4 py-3 text-start text-xs transition-colors"
                style={{
                  backgroundColor:
                    windowsMode === 'powershell_with_wsl_bridge' ? 'var(--color-surface-2)' : 'transparent',
                  borderColor:
                    windowsMode === 'powershell_with_wsl_bridge' ? 'var(--color-os-windows)' : 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <div className="font-bold">
                  {lang === 'ar' ? 'PowerShell 7 + جسر WSL2 (موصى به للمبتدئين)' : 'PowerShell 7 + WSL2 Bridge (Recommended)'}
                </div>
                <div className="mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'الدروس والمحاكي بصيغة PowerShell 7 مع نصائح الانتقال لـ Linux.'
                    : 'Lessons and terminal simulator run PowerShell 7 with Linux bridge tips.'}
                </div>
              </button>

              <button
                type="button"
                aria-pressed={windowsMode === 'wsl2_ubuntu'}
                onClick={() => setWindowsMode('wsl2_ubuntu')}
                className="min-h-[44px] rounded-xl border px-4 py-3 text-start text-xs transition-colors"
                style={{
                  backgroundColor: windowsMode === 'wsl2_ubuntu' ? 'var(--color-surface-2)' : 'transparent',
                  borderColor: windowsMode === 'wsl2_ubuntu' ? 'var(--color-os-windows)' : 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <div className="font-bold">
                  {lang === 'ar' ? 'Windows + WSL2 Ubuntu (طرفية Bash)' : 'Windows + WSL2 Ubuntu (Bash Shell)'}
                </div>
                <div className="mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'طرفية Bash داخل WSL2 مع إرشادات تكامل Windows و Docker و NVIDIA.'
                    : 'Bash commands inside WSL2 Ubuntu alongside Windows/Docker/NVIDIA tips.'}
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Primary Action Row */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            data-testid="os-onboarding-continue"
            onClick={handleConfirm}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-7 text-sm font-bold transition-opacity hover:opacity-95 sm:w-auto"
            style={{
              backgroundColor: 'var(--color-action-primary)',
              color: 'var(--color-action-primary-fg)',
            }}
          >
            <span>
              {selectedTrack === 'linux'
                ? lang === 'ar'
                  ? 'ابدأ التعلّم بمسار Linux'
                  : 'Start with Linux Path'
                : lang === 'ar'
                  ? 'ابدأ التعلّم بمسار Windows'
                  : 'Start with Windows Path'}
            </span>
            <ArrowIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            data-testid="os-onboarding-skip"
            onClick={handleSkip}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 text-xs font-semibold underline-offset-4 hover:underline"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {lang === 'ar' ? 'تخطي الآن (الافتراضي: Linux)' : 'Skip for now (default: Linux)'}
          </button>
        </div>
      </main>
    </div>
  );
};
