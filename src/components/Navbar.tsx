import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Terminal,
  FolderKanban,
  RotateCcw,
  LayoutDashboard,
  Settings,
  Sun,
  Moon,
  Languages,
  Menu,
  X,
  Search,
  Monitor,
  LogIn,
  UserCheck,
  Bot,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const {
    lang,
    toggleLang,
    theme,
    toggleTheme,
    osProfile,
    setOsTrack,
    setCommandPaletteOpen,
    route,
    navigate,
  } = useAcademy();
  const { user, authLoading, signInWithGoogle } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    {
      path: '/learn',
      label: lang === 'ar' ? 'المسار' : 'Curriculum',
      icon: Compass,
      match: (r: string) => r.startsWith('/learn') || r.startsWith('/course') || r.startsWith('/lesson'),
    },
    {
      path: '/lab/linux-aib100',
      label: lang === 'ar' ? 'المختبرات' : 'Labs',
      icon: Terminal,
      match: (r: string) => r.startsWith('/lab'),
    },
    {
      path: '/projects',
      label: lang === 'ar' ? 'المشاريع' : 'Projects',
      icon: FolderKanban,
      match: (r: string) => r.startsWith('/projects'),
    },
    {
      path: '/review',
      label: lang === 'ar' ? 'المراجعة' : 'Review',
      icon: RotateCcw,
      match: (r: string) => r.startsWith('/review'),
    },
    {
      path: '/dashboard',
      label: lang === 'ar' ? 'لوحة التعلم' : 'Dashboard',
      icon: LayoutDashboard,
      match: (r: string) => r.startsWith('/dashboard'),
    },
    {
      path: '/assistant',
      label: '404 Found AI',
      icon: Bot,
      match: (r: string) => r.startsWith('/assistant'),
      ltrLabel: true,
    },
  ];

  const handleNav = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  const toggleOsQuick = () => {
    setOsTrack(osProfile.track === 'linux' ? 'windows' : 'linux');
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: theme === 'dark' ? 'rgba(10, 13, 18, 0.9)' : 'rgba(248, 250, 252, 0.92)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-1.5 text-start transition-opacity hover:opacity-90"
        >
          <span
            aria-hidden="true"
            className="brand-mark-bg flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold"
          >
            AE
          </span>
          <div className="flex flex-col leading-tight">
            <span className="ltr-isolate whitespace-nowrap text-xs font-bold tracking-tight sm:text-sm" style={{ color: 'var(--color-text-primary)' }}>
              AI Engineering Academy
            </span>
            <span className="ltr-isolate hidden font-mono text-[10px] font-medium xl:inline" style={{ color: 'var(--color-text-muted)' }}>
              by 404 Found
            </span>
          </div>
        </button>

        {/* Zone 2: Primary Text Navigation (6 crisp links with underline active state) */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden h-full items-center gap-0.5 lg:flex xl:gap-1"
        >
          {navItems.map((item) => {
            const active = item.match(route);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                aria-current={active ? 'page' : undefined}
                className="relative flex h-full items-center whitespace-nowrap px-2.5 text-xs font-semibold transition-colors xl:px-3 xl:text-sm"
                style={{
                  color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                }}
              >
                <span className={item.ltrLabel ? 'ltr-isolate' : undefined}>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2.5 bottom-0 h-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--color-action-primary)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Focused Studio Utility Controls */}
        <div className="flex items-center gap-1.5">
          {/* Command Palette Trigger */}
          <button
            type="button"
            data-testid="navbar-command-palette-btn"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label={lang === 'ar' ? 'فتح لوحة الأوامر والترجمة (Ctrl+K)' : 'Open Command Palette & Translator (Ctrl+K)'}
            className="hidden min-h-[40px] items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition-colors md:inline-flex"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Search className="h-3.5 w-3.5" />
            <span className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              ⌘K
            </span>
          </button>

          {/* Compact OS Track Toggle */}
          <button
            type="button"
            data-testid="navbar-os-toggle"
            onClick={toggleOsQuick}
            aria-label={
              osProfile.track === 'linux'
                ? lang === 'ar'
                  ? 'المسار النشط: Linux — اضغط للتبديل إلى Windows'
                  : 'Active track: Linux — click to switch to Windows'
                : lang === 'ar'
                  ? 'المسار النشط: Windows — اضغط للتبديل إلى Linux'
                  : 'Active track: Windows — click to switch to Linux'
            }
            title={osProfile.track === 'linux' ? 'Linux (Bash)' : 'Windows (PowerShell 7 + WSL2)'}
            className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors sm:inline-flex"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: osProfile.track === 'linux' ? 'var(--color-os-linux)' : 'var(--color-os-windows)',
            }}
          >
            {osProfile.track === 'linux' ? (
              <Terminal className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Monitor className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="ltr-isolate">{osProfile.track === 'linux' ? 'Linux' : 'Windows'}</span>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === 'ar' ? 'Switch to English (LTR)' : 'التبديل إلى العربية (RTL)'}
            title={lang === 'ar' ? 'English' : 'العربية'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <Languages className="h-4 w-4" />
            <span className="hidden sm:inline">{lang === 'ar' ? 'EN' : 'عربي'}</span>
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
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-secondary)',
            }}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('/profile')}
            aria-label={lang === 'ar' ? 'الإعدادات والتفضيلات' : 'Settings & accessibility'}
            aria-current={route === '/profile' ? 'page' : undefined}
            className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition-colors sm:flex"
            style={{
              backgroundColor: route === '/profile' ? 'var(--color-surface-2)' : 'var(--color-surface-1)',
              borderColor: route === '/profile' ? 'var(--color-border-strong)' : 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            <Settings className="h-4 w-4" />
          </button>

          {!authLoading &&
            (user ? (
              <button
                type="button"
                data-testid="navbar-account-btn"
                onClick={() => handleNav('/profile')}
                aria-label={
                  lang === 'ar'
                    ? `حسابك: ${user.displayName || user.email || 'متعلم'}`
                    : `Account: ${user.displayName || user.email || 'Learner'}`
                }
                title={user.displayName || user.email || ''}
                className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors sm:inline-flex"
                style={{
                  backgroundColor: 'var(--color-surface-1)',
                  borderColor: 'var(--color-success)',
                  color: 'var(--color-text-primary)',
                }}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <UserCheck className="h-4 w-4" style={{ color: 'var(--color-success)' }} />
                )}
                <span className="hidden max-w-[96px] truncate xl:inline">
                  {user.displayName?.split(' ')[0] || (lang === 'ar' ? 'حسابي' : 'Account')}
                </span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="navbar-signin-btn"
                onClick={() => void signInWithGoogle()}
                aria-label={lang === 'ar' ? 'تسجيل الدخول عبر Google للمزامنة' : 'Sign in with Google to sync'}
                className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors sm:inline-flex"
                style={{
                  backgroundColor: 'var(--color-surface-1)',
                  borderColor: 'var(--color-border-strong)',
                  color: 'var(--color-accent-text)',
                }}
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden whitespace-nowrap xl:inline">
                  {lang === 'ar' ? 'دخول' : 'Sign in'}
                </span>
              </button>
            ))}

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={lang === 'ar' ? 'قائمة التنقل' : 'Navigation menu'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border lg:hidden"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-primary)',
            }}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="border-t px-4 py-3 lg:hidden"
          style={{
            backgroundColor: 'var(--color-surface-1)',
            borderColor: 'var(--color-border)',
          }}
        >
          <nav aria-label={lang === 'ar' ? 'التنقل على الجوال' : 'Mobile navigation'} className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.match(route);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  aria-current={active ? 'page' : undefined}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-medium"
                  style={{
                    backgroundColor: active ? 'var(--color-surface-2)' : 'transparent',
                    color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCommandPaletteOpen(true);
              }}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-medium"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              <Search className="h-4 w-4 shrink-0" />
              <span>{lang === 'ar' ? 'البحث ومترجم الأوامر (⌘K)' : 'Search & Command Translator (⌘K)'}</span>
            </button>

            <button
              type="button"
              onClick={toggleOsQuick}
              className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-start text-sm font-medium"
              style={{
                color: osProfile.track === 'linux' ? 'var(--color-os-linux)' : 'var(--color-os-windows)',
              }}
            >
              <span className="flex items-center gap-3">
                {osProfile.track === 'linux' ? <Terminal className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
                <span>
                  {lang === 'ar'
                    ? `نظام الدراسة: ${osProfile.track === 'linux' ? 'Linux (Bash)' : 'Windows (PowerShell)'}`
                    : `OS Track: ${osProfile.track === 'linux' ? 'Linux (Bash)' : 'Windows (PowerShell)'}`}
                </span>
              </span>
              <span className="text-xs underline" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'تبديل' : 'Switch'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('/profile')}
              aria-current={route === '/profile' ? 'page' : undefined}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-medium"
              style={{
                backgroundColor: route === '/profile' ? 'var(--color-surface-2)' : 'transparent',
                color: route === '/profile' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              }}
            >
              <Settings className="h-4 w-4 shrink-0" />
              <span>{lang === 'ar' ? 'الإعدادات وسهولة الوصول' : 'Settings & Accessibility'}</span>
            </button>

            {!authLoading &&
              (user ? (
                <button
                  type="button"
                  onClick={() => handleNav('/profile')}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-semibold"
                  style={{ color: 'var(--color-success)' }}
                >
                  <UserCheck className="h-4 w-4 shrink-0" />
                  <span className="truncate">{user.displayName || user.email}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signInWithGoogle();
                  }}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-semibold"
                  style={{ color: 'var(--color-accent-text)' }}
                >
                  <LogIn className="h-4 w-4 shrink-0" />
                  <span>{lang === 'ar' ? 'تسجيل الدخول عبر Google للمزامنة' : 'Sign in with Google to Sync'}</span>
                </button>
              ))}
          </nav>
        </div>
      )}
    </header>
  );
};
