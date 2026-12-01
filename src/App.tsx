import React, { Suspense, lazy } from 'react';
import { AcademyProvider, useAcademy } from './context/AcademyContext';
import { AuthProvider } from './context/AuthContext';
import { AssistantProvider } from './context/AssistantContext';
import { Navbar } from './components/Navbar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotFoundState } from './components/NotFoundState';
import { OsOnboardingScreen } from './components/OsOnboardingScreen';
import { CommandPalette } from './components/CommandPalette';
import { AssistantDrawer } from './components/assistant/AssistantDrawer';
import { HomePage } from './pages/HomePage';

const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const CurriculumMapPage = lazy(() => import('./pages/CurriculumMapPage').then((m) => ({ default: m.CurriculumMapPage })));
const LessonPlayerPage = lazy(() => import('./pages/LessonPlayerPage').then((m) => ({ default: m.LessonPlayerPage })));
const LabPage = lazy(() => import('./pages/LabPage').then((m) => ({ default: m.LabPage })));
const ReviewPage = lazy(() => import('./pages/ReviewPage').then((m) => ({ default: m.ReviewPage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AuthorPreviewPage = lazy(() => import('./pages/AuthorPreviewPage').then((m) => ({ default: m.AuthorPreviewPage })));
const AdvancedNlpTrackPage = lazy(() => import('./pages/AdvancedNlpTrackPage').then((m) => ({ default: m.AdvancedNlpTrackPage })));
const ReferenceHubPage = lazy(() => import('./pages/ReferenceHubPage').then((m) => ({ default: m.ReferenceHubPage })));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));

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
    if (cleanRoute === '/tracks/advanced-nlp') {
      return <AdvancedNlpTrackPage />;
    }
    if (cleanRoute === '/reference') {
      return <ReferenceHubPage />;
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
    if (cleanRoute === '/assistant') {
      return <AssistantPage />;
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
      <AssistantDrawer />
      <ErrorBoundary>
        <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <Suspense
            fallback={
              <main
                className="mx-auto max-w-[1200px] px-4 py-12 text-center text-sm"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {lang === 'ar' ? 'جارٍ تحميل المسار...' : 'Loading workspace...'}
              </main>
            }
          >
            {renderPage()}
          </Suspense>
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
            AI Engineering Academy by 404 Found · Linux &amp; Windows/WSL2
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/assistant')}
              className="ltr-isolate font-semibold underline"
              style={{ color: 'var(--color-accent-text)' }}
            >
              404 Found AI
            </button>
            <button
              type="button"
              onClick={() => navigate('/reference')}
              className="font-semibold underline"
              style={{ color: 'var(--color-accent-text)' }}
            >
              {lang === 'ar' ? 'مركز المراجع والملحقات' : 'Reference Hub'}
            </button>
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
                ? 'محاكي الطرفية و BYOK يعملان محلياً بأمان مع مزامنة تقدم سحابية اختيارية'
                : 'Terminal sandbox & BYOK AI run client-side with optional progress sync'}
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
        <AssistantProvider>
          <AppRouter />
        </AssistantProvider>
      </AuthProvider>
    </AcademyProvider>
  );
};

export default App;
