import React from 'react';
import { AcademyProvider, useAcademy } from './context/AcademyContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotFoundState } from './components/NotFoundState';
import { OsOnboardingScreen } from './components/OsOnboardingScreen';
import { CommandPalette } from './components/CommandPalette';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { CurriculumMapPage } from './pages/CurriculumMapPage';
import { LessonPlayerPage } from './pages/LessonPlayerPage';
import { LabPage } from './pages/LabPage';
import { ReviewPage } from './pages/ReviewPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthorPreviewPage } from './pages/AuthorPreviewPage';

const AppRouter: React.FC = () => {
  const { route, lang, navigate, osProfile } = useAcademy();

  // First-visit OS Selection Canvas before entering the academy
  if (!osProfile.onboardingCompleted) {
    return (
      <ErrorBoundary>
        <OsOnboardingScreen />
      </ErrorBoundary>
    );
  }

  const renderPage = () => {
    const pathnameOnly = route.split('?')[0] || '/';
    const cleanRoute = pathnameOnly.length > 1 && pathnameOnly.endsWith('/') ? pathnameOnly.slice(0, -1) : pathnameOnly;

    if (cleanRoute === '/' || cleanRoute === '') {
      return <HomePage />;
    }
    if (cleanRoute === '/dashboard') {
      return <DashboardPage />;
    }
    if (cleanRoute === '/learn') {
      return <CurriculumMapPage />;
    }
    if (cleanRoute.startsWith('/course/')) {
      const slug = cleanRoute.slice('/course/'.length);
      if (slug && !slug.includes('/')) {
        return <CurriculumMapPage selectedSlug={slug} />;
      }
    }
    if (cleanRoute.startsWith('/lesson/')) {
      const slug = cleanRoute.slice('/lesson/'.length);
      if (slug && !slug.includes('/')) {
        return <LessonPlayerPage slug={slug} />;
      }
    }
    if (cleanRoute.startsWith('/lab/')) {
      const slug = cleanRoute.slice('/lab/'.length);
      if (slug && !slug.includes('/')) {
        return <LabPage slug={slug} />;
      }
    }
    if (cleanRoute === '/review') {
      return <ReviewPage />;
    }
    if (cleanRoute === '/projects') {
      return <ProjectsPage />;
    }
    if (cleanRoute.startsWith('/projects/')) {
      const slug = cleanRoute.slice('/projects/'.length);
      if (slug && !slug.includes('/')) {
        return <ProjectsPage selectedSlug={slug} />;
      }
    }
    if (cleanRoute === '/profile') {
      return <ProfilePage />;
    }
    if (cleanRoute === '/author') {
      return <AuthorPreviewPage />;
    }

    return (
      <NotFoundState
        lang={lang}
        titleAr="الصفحة المطلوبة غير موجودة"
        titleEn="Page Not Found"
        descriptionAr={`المسار "${route}" غير متاح في هذه النسخة.`}
        descriptionEn={`The route "${route}" does not exist.`}
        primaryCtaPath="/"
        primaryCtaAr="العودة إلى الرئيسية"
        primaryCtaEn="Return Home"
      />
    );
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        {lang === 'ar' ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content'}
      </a>
      <Navbar />
      <CommandPalette />
      <ErrorBoundary>
        <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {renderPage()}
        </div>
      </ErrorBoundary>
      <footer
        className="border-t px-4 py-5 text-center text-xs"
        style={{
          backgroundColor: 'var(--color-surface-1)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-muted)',
        }}
      >
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-2">
          <span className="ltr-isolate font-mono">
            AI Engineering Academy · Linux &amp; Windows/WSL2
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/author')}
              className="font-semibold underline"
              style={{ color: 'var(--color-accent-text)' }}
            >
              {lang === 'ar' ? 'استوديو التأليف والمعاينة' : 'Author Studio'}
            </button>
            <span>
              {lang === 'ar'
                ? 'محاكي الطرفية يعمل محلياً بأمان مع مزامنة سحابية اختيارية'
                : 'Terminal sandbox runs safely in-browser with optional cloud sync'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AcademyProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </AcademyProvider>
  );
};

export default App;
