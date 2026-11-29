import React, { useEffect, useState } from 'react';
import { Terminal, Monitor, ArrowLeftRight, X } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { getCommandPairsForLesson, COMMAND_TRANSLATION_PAIRS } from '../engine/commandTranslator';

interface OsTrackSwitcherProps {
  lessonSlug?: string;
  showCompare?: boolean;
  compact?: boolean;
}

/**
 * Interactive segmented control to switch between Linux (Bash) and Windows (PowerShell 7 + WSL2)
 * without losing any progress, plus an optional side-by-side Command Comparison modal.
 */
export const OsTrackSwitcher: React.FC<OsTrackSwitcherProps> = ({
  lessonSlug,
  showCompare = true,
  compact = false,
}) => {
  const { lang, osProfile, setOsTrack } = useAcademy();
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    if (!compareOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCompareOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [compareOpen]);

  const pairs = lessonSlug ? getCommandPairsForLesson(lessonSlug) : COMMAND_TRANSLATION_PAIRS;

  return (
    <>
      <div className="inline-flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label={lang === 'ar' ? 'تبديل نظام التشغيل' : 'Switch OS track'}
          className="inline-flex items-center rounded-lg border p-0.5"
          style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
        >
          <button
            type="button"
            aria-pressed={osProfile.track === 'linux'}
            data-testid="os-switch-linux"
            onClick={() => setOsTrack('linux')}
            className={`inline-flex items-center gap-1.5 rounded-md font-semibold transition-colors ${
              compact ? 'min-h-[36px] px-2.5 text-xs' : 'min-h-[40px] px-3 text-xs'
            }`}
            style={{
              backgroundColor: osProfile.track === 'linux' ? 'var(--color-surface-1)' : 'transparent',
              color: osProfile.track === 'linux' ? 'var(--color-os-linux)' : 'var(--color-text-secondary)',
            }}
          >
            <Terminal className="h-3.5 w-3.5 shrink-0" />
            <span>Linux</span>
          </button>

          <button
            type="button"
            aria-pressed={osProfile.track === 'windows'}
            data-testid="os-switch-windows"
            onClick={() => setOsTrack('windows')}
            className={`inline-flex items-center gap-1.5 rounded-md font-semibold transition-colors ${
              compact ? 'min-h-[36px] px-2.5 text-xs' : 'min-h-[40px] px-3 text-xs'
            }`}
            style={{
              backgroundColor: osProfile.track === 'windows' ? 'var(--color-surface-1)' : 'transparent',
              color: osProfile.track === 'windows' ? 'var(--color-os-windows)' : 'var(--color-text-secondary)',
            }}
          >
            <Monitor className="h-3.5 w-3.5 shrink-0" />
            <span>Windows</span>
          </button>
        </div>

        {showCompare && (
          <button
            type="button"
            data-testid="compare-os-trigger"
            onClick={() => setCompareOpen(true)}
            className={`inline-flex items-center gap-1.5 rounded-lg border font-medium transition-colors ${
              compact ? 'min-h-[38px] px-2.5 text-xs' : 'min-h-[42px] px-3 text-xs'
            }`}
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
            <span>{lang === 'ar' ? 'مقارنة Linux ↔ Windows' : 'Compare Linux ↔ Windows'}</span>
          </button>
        )}
      </div>

      {/* Side-by-Side Comparison Modal */}
      {compareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ar' ? 'مقارنة أوامر Linux و Windows' : 'Compare Linux & Windows Commands'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setCompareOpen(false);
          }}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
          >
            <div
              className="flex items-center justify-between gap-3 border-b px-5 py-4"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <div>
                <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar'
                    ? 'مرجع التناظر السريع: Linux (Bash) ↔ Windows (PowerShell 7)'
                    : 'Side-by-Side Reference: Linux (Bash) ↔ Windows (PowerShell 7)'}
                </h2>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'نفس المفهوم الهندسي على النظامين — بدّل نظامك في أي وقت مع حفظ كامل للتقدّم.'
                    : 'Identical engineering concepts across both OSes — switch tracks anytime with 100% progress preserved.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label={lang === 'ar' ? 'إغلاق المقارنة' : 'Close comparison'}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-start text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'var(--color-border)' }}>
                      <th className="py-2.5 pe-3 text-start font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                        {lang === 'ar' ? 'المهمة' : 'Task'}
                      </th>
                      <th className="py-2.5 px-3 text-start font-semibold" style={{ color: 'var(--color-os-linux)' }}>
                        Linux (Bash)
                      </th>
                      <th className="py-2.5 ps-3 text-start font-semibold" style={{ color: 'var(--color-os-windows)' }}>
                        Windows (PowerShell 7)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pairs.map((pair) => (
                      <tr key={pair.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--color-border)' }}>
                        <td className="py-3 pe-3 align-top">
                          <div className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                            {pair.concept[lang]}
                          </div>
                          {pair.windowsNote && (
                            <div className="mt-0.5 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                              {pair.windowsNote[lang]}
                            </div>
                          )}
                        </td>
                        <td className="ltr-isolate py-3 px-3 align-top font-mono text-xs" style={{ color: 'var(--color-os-linux)' }}>
                          {pair.linux}
                        </td>
                        <td className="ltr-isolate py-3 ps-3 align-top font-mono text-xs" style={{ color: 'var(--color-os-windows)' }}>
                          {pair.windowsPowerShell}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
