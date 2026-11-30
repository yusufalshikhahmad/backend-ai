import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Terminal,
  BookOpen,
  Compass,
  ArrowLeftRight,
  Monitor,
  Sun,
  Moon,
  Languages,
  X,
  Bot,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useAssistant } from '../context/AssistantContext';
import { COURSES } from '../data/curriculum';
import { LESSONS } from '../data/lessonsAndProjects';
import { resolveLessonForOs } from '../engine/osContentResolver';
import { searchCommandPairs } from '../engine/commandTranslator';

interface PaletteItem {
  id: string;
  section: 'lesson' | 'course' | 'lab' | 'action';
  title: string;
  subtitle: string;
  onSelect: () => void;
}

/**
 * Global Ctrl+K / ⌘K Command Palette featuring instant curriculum jump,
 * quick environment switches (OS, Theme, Language), and live Linux ↔ Windows Command Translator.
 */
export const CommandPalette: React.FC = () => {
  const {
    lang,
    toggleLang,
    theme,
    toggleTheme,
    osProfile,
    setOsTrack,
    reopenOsOnboarding,
    navigate,
    commandPaletteOpen,
    setCommandPaletteOpen,
  } = useAcademy();
  const { openAssistantDrawer } = useAssistant();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!commandPaletteOpen) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const translatedCommands = useMemo(() => searchCommandPairs(query).slice(0, 5), [query]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: PaletteItem[] = [];

    // Lessons (OS-resolved)
    for (const rawLesson of Object.values(LESSONS)) {
      const lesson = resolveLessonForOs(rawLesson, osProfile);
      const hay = `${lesson.courseCode} ${lesson.title.ar} ${lesson.title.en} ${lesson.slug}`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `lesson-${lesson.slug}`,
          section: 'lesson',
          title: lesson.title[lang],
          subtitle: `${lesson.courseCode} · ${lesson.estimatedMinutes} ${lang === 'ar' ? 'د' : 'min'}`,
          onSelect: () => {
            setCommandPaletteOpen(false);
            navigate(`/lesson/${lesson.slug}`);
          },
        });
      }
    }

    // Labs
    const labs = [
      {
        slug: 'linux-aib100',
        titleAr:
          osProfile.track === 'windows' && osProfile.windowsMode === 'powershell_with_wsl_bridge'
            ? 'مختبر PowerShell 7 الآمن (AIB-100)'
            : 'مختبر Linux Bash الآمن (AIB-100)',
        titleEn:
          osProfile.track === 'windows' && osProfile.windowsMode === 'powershell_with_wsl_bridge'
            ? 'PowerShell 7 Virtual Lab (AIB-100)'
            : 'Virtual Linux Bash Lab (AIB-100)',
      },
      { slug: 'ai-simulators', titleAr: 'محاكيات هندسة AI (VRAM / Vector / BPE / Async)', titleEn: 'Deep AI Systems Simulators (VRAM / Vector / BPE / Async)' },
      { slug: 'python-sandbox', titleAr: 'مختبر بايثون داخل المتصفح (Python 3.12)', titleEn: 'Browser Python 3.12 Sandbox' },
      { slug: 'incident-triage', titleAr: 'محاكاة أعطال الإنتاج 503 (On-Call Triage)', titleEn: 'Production Incident Triage (503 Outage)' },
      { slug: 'rag-playground', titleAr: 'مختبر RAG Playground التفاعلي', titleEn: 'Interactive RAG Playground' },
      { slug: 'agent-loop', titleAr: 'مختبر حلقة الوكيل والأدوات', titleEn: 'Agent Tool-Loop Sandbox' },
    ];
    for (const lab of labs) {
      const hay = `${lab.slug} ${lab.titleAr} ${lab.titleEn} lab terminal`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          id: `lab-${lab.slug}`,
          section: 'lab',
          title: lang === 'ar' ? lab.titleAr : lab.titleEn,
          subtitle: `/lab/${lab.slug}`,
          onSelect: () => {
            setCommandPaletteOpen(false);
            navigate(`/lab/${lab.slug}`);
          },
        });
      }
    }

    // Courses
    for (const course of COURSES) {
      const hay = `${course.code} ${course.title.ar} ${course.title.en} ${course.slug}`.toLowerCase();
      if (q && hay.includes(q)) {
        list.push({
          id: `course-${course.slug}`,
          section: 'course',
          title: `${course.code} — ${course.title[lang]}`,
          subtitle: `${lang === 'ar' ? 'الفصل' : 'Semester'} ${course.semester}`,
          onSelect: () => {
            setCommandPaletteOpen(false);
            navigate(`/course/${course.slug}`);
          },
        });
      }
    }

    // Quick actions
    const actions: PaletteItem[] = [
      {
        id: 'action-open-ai-drawer',
        section: 'action',
        title: lang === 'ar' ? 'اسأل 404 Found AI (الدرج السياقي)' : 'Ask 404 Found AI (Contextual Drawer)',
        subtitle: lang === 'ar' ? 'افتح المساعد مباشرة مع سياق الصفحة والنظام الحالي' : 'Open assistant with current page & OS context',
        onSelect: () => {
          setCommandPaletteOpen(false);
          openAssistantDrawer();
        },
      },
      {
        id: 'action-open-ai-workspace',
        section: 'action',
        title: lang === 'ar' ? 'مساحة عمل 404 Found AI الكاملة (/assistant)' : 'Open 404 Found AI Workspace (/assistant)',
        subtitle: lang === 'ar' ? 'المحادثات، مزوّدو BYOK، وخزنة المفاتيح المشفّرة' : 'Chat history, BYOK providers & encrypted vault',
        onSelect: () => {
          setCommandPaletteOpen(false);
          navigate('/assistant');
        },
      },
      {
        id: 'action-switch-os',
        section: 'action',
        title:
          osProfile.track === 'linux'
            ? lang === 'ar'
              ? 'التبديل إلى مسار Windows (PowerShell 7 + WSL2)'
              : 'Switch to Windows (PowerShell 7 + WSL2)'
            : lang === 'ar'
              ? 'التبديل إلى مسار Linux (Bash & POSIX)'
              : 'Switch to Linux (Bash & POSIX)',
        subtitle: lang === 'ar' ? 'يحفظ كامل التقدّم تلقائياً' : 'Preserves 100% of learning progress',
        onSelect: () => {
          setOsTrack(osProfile.track === 'linux' ? 'windows' : 'linux');
          setCommandPaletteOpen(false);
        },
      },
      {
        id: 'action-reopen-onboarding',
        section: 'action',
        title: lang === 'ar' ? 'فتح شاشة اختيار نظام التشغيل (Welcome)' : 'Open OS Welcome Selector',
        subtitle: lang === 'ar' ? 'إعادة ضبط تفضيل Linux / Windows / WSL2' : 'Reconfigure Linux / Windows / WSL2 track',
        onSelect: () => {
          setCommandPaletteOpen(false);
          reopenOsOnboarding();
        },
      },
      {
        id: 'action-toggle-lang',
        section: 'action',
        title: lang === 'ar' ? 'تبديل اللغة إلى English (LTR)' : 'Switch language to العربية (RTL)',
        subtitle: lang === 'ar' ? 'تبديل فوري لاتجاه الواجهة' : 'Instant RTL/LTR layout switch',
        onSelect: () => {
          toggleLang();
          setCommandPaletteOpen(false);
        },
      },
      {
        id: 'action-toggle-theme',
        section: 'action',
        title:
          theme === 'dark'
            ? lang === 'ar'
              ? 'التبديل إلى المظهر الفاتح (Alabaster)'
              : 'Switch to Light Theme (Alabaster)'
            : lang === 'ar'
              ? 'التبديل إلى المظهر الداكن (Graphite)'
              : 'Switch to Dark Theme (Graphite)',
        subtitle: lang === 'ar' ? 'الوضع النهاري / الليلي' : 'Dark / Light studio mode',
        onSelect: () => {
          toggleTheme();
          setCommandPaletteOpen(false);
        },
      },
    ];

    for (const act of actions) {
      const hay = `${act.title} ${act.subtitle} os windows linux theme lang ai assistant 404 found byok gemini`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push(act);
      }
    }

    return list.slice(0, 10);
  }, [
    query,
    lang,
    theme,
    osProfile,
    navigate,
    setCommandPaletteOpen,
    openAssistantDrawer,
    setOsTrack,
    reopenOsOnboarding,
    toggleLang,
    toggleTheme,
  ]);

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'لوحة الأوامر والترجمة السريعة' : 'Command Palette & OS Translator'}
      onClick={(e) => {
        if (e.target === e.currentTarget) setCommandPaletteOpen(false);
      }}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
      >
        {/* Search Input */}
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && items.length > 0) {
                e.preventDefault();
                setActiveIndex((idx) => (idx + 1) % items.length);
              } else if (e.key === 'ArrowUp' && items.length > 0) {
                e.preventDefault();
                setActiveIndex((idx) => (idx - 1 + items.length) % items.length);
              } else if (e.key === 'Enter' && items[activeIndex]) {
                e.preventDefault();
                items[activeIndex].onSelect();
              }
            }}
            data-testid="command-palette-input"
            placeholder={
              lang === 'ar'
                ? 'ابحث عن درس أو أمر للترجمة (مثل chmod، grep، export، icacls)...'
                : 'Search lessons, labs, or translate a command (e.g. chmod, grep, icacls)...'
            }
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: 'var(--color-text-primary)' }}
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[68vh] overflow-y-auto p-3">
          {/* Live Linux ↔ Windows Command Translator Section */}
          {translatedCommands.length > 0 && (
            <div className="mb-3">
              <div
                className={`mb-2 flex items-center gap-1.5 px-2 text-[11px] font-semibold ${lang === 'en' ? 'font-mono uppercase tracking-wider' : ''}`}
                style={{ color: 'var(--color-accent-text)' }}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>
                  {lang === 'ar' ? 'مترجم الأوامر الفوري (Linux ↔ Windows)' : 'Instant Command Translator (Linux ↔ Windows)'}
                </span>
              </div>
              <div
                className="divide-y rounded-xl border"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
              >
                {translatedCommands.map((pair) => (
                  <div key={pair.id} className="grid gap-1.5 px-3.5 py-2.5 sm:grid-cols-12 sm:items-center">
                    <div className="text-xs font-semibold sm:col-span-4" style={{ color: 'var(--color-text-primary)' }}>
                      {pair.concept[lang]}
                    </div>
                    <div className="ltr-isolate font-mono text-xs sm:col-span-4" style={{ color: 'var(--color-os-linux)' }}>
                      {pair.linux}
                    </div>
                    <div className="ltr-isolate font-mono text-xs sm:col-span-4" style={{ color: 'var(--color-os-windows)' }}>
                      {pair.windowsPowerShell}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation & Quick Actions */}
          <div>
            <div
              className={`mb-1.5 px-2 text-[11px] font-semibold ${lang === 'en' ? 'font-mono uppercase tracking-wider' : ''}`}
              style={{ color: 'var(--color-text-muted)' }}
            >
              {lang === 'ar' ? 'الدروس والمختبرات والإجراءات السريعة' : 'Lessons, Labs & Quick Actions'}
            </div>
            {items.length === 0 ? (
              <p className="px-3 py-4 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'لا توجد نتائج مطابقة لبحثك.' : 'No matching items found.'}
              </p>
            ) : (
              <div className="space-y-1">
                {items.map((item, idx) => {
                  const selected = idx === activeIndex;
                  const Icon =
                    item.section === 'lesson'
                      ? BookOpen
                      : item.section === 'lab'
                        ? Terminal
                        : item.section === 'course'
                          ? Compass
                          : item.id === 'action-toggle-theme'
                            ? theme === 'dark'
                              ? Sun
                              : Moon
                            : item.id === 'action-toggle-lang'
                              ? Languages
                              : item.id.startsWith('action-open-ai')
                                ? Bot
                                : Monitor;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onSelect}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start transition-colors"
                      style={{
                        backgroundColor: selected ? 'var(--color-surface-2)' : 'transparent',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">{item.title}</div>
                          <div className="truncate text-xs" style={{ color: 'var(--color-text-muted)' }}>
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                        ↵
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
