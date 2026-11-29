import React from 'react';
import { BookOpen, Terminal, RotateCcw, FolderKanban, Compass, CheckCircle2, Search } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { COURSES, SEMESTER_META } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { getCourseStatus } from '../state/learnerStore';
import { getDueReviewAttempts } from '../engine/quizGrader';
import { StatusBadge } from '../components/StatusBadge';
import { OsTrackSwitcher } from '../components/OsTrackSwitcher';
import { resolveLessonForOs, resolveProjectForOs } from '../engine/osContentResolver';
import {
  AIB100_LESSON_SLUGS_ORDER,
  evaluateProjectReadiness,
  getAib100ProgressSummary,
  isLessonCompleted,
} from '../engine/projectEvidence';
import { getCourseMasterySummary, getLessonMasterySummary } from '../engine/masteryEngine';

export const DashboardPage: React.FC = () => {
  const { lang, navigate, learner, osProfile, effectiveShellMode, setCommandPaletteOpen } = useAcademy();
  const aibSummary = getAib100ProgressSummary(learner, LESSONS);
  const courseMastery = getCourseMasterySummary(COURSES[0], learner, LESSONS, QUIZ_QUESTIONS);
  const rawActiveLesson = LESSONS[aibSummary.activeLessonSlug] ?? LESSONS['aib-100-linux-files-terminal'];
  const activeLesson = resolveLessonForOs(rawActiveLesson, osProfile);

  const aibObjectiveQuestions = Object.values(QUIZ_QUESTIONS).filter(
    (q) => q.courseCode === 'AIB-100' && q.type !== 'short_answer'
  );
  const passedAibObjective = aibObjectiveQuestions.filter((q) => {
    const a = learner.attempts[q.id];
    return a && !a.isDemo && a.correctness === 'correct';
  }).length;

  const attemptList = Object.values(learner.attempts);
  const dueList = getDueReviewAttempts(learner.attempts, Date.now(), learner.reviewConfig);
  const project = resolveProjectForOs(PROJECTS[0], osProfile);
  const projectReadiness = evaluateProjectReadiness(PROJECTS[0], learner, LESSONS);
  const isWindowsPs = osProfile.track === 'windows' && effectiveShellMode === 'powershell';

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
      {/* Greeting & Primary Navigation */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
            {lang === 'ar' ? 'لوحة التعلم الشخصية' : 'Learner Focus Cockpit'}
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'مرحباً بك في رحلتك الهندسية' : 'Welcome to Your Engineering Journey'}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'كل التقدّم المحفوظ هنا مبني على تفاعلك الفعلي داخل المتصفح (localStorage).'
              : 'All progress displayed here reflects your actual local browser activity.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/learn')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-sm font-semibold whitespace-nowrap"
          style={{
            backgroundColor: 'var(--color-surface-1)',
            borderColor: 'var(--color-border-strong)',
            color: 'var(--color-text-primary)',
          }}
        >
          <Compass className="h-4 w-4" />
          <span>{lang === 'ar' ? 'خريطة المنهج الكاملة' : 'Full Curriculum Map'}</span>
        </button>
      </div>

      {/* Focus Cockpit: 8-col Primary Track + 4-col OS & Queues Sidebar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-label={lang === 'ar' ? 'متابعة المقرر الحالي' : 'Continue active course'}
          className="min-w-0 rounded-2xl border p-5 sm:p-6 lg:col-span-8"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
        >
          {/* Zero-Pill Course Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                AIB-100
              </span>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <span style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? `الفصل الأول (${aibSummary.totalLessons} دروس)` : `Semester 1 (${aibSummary.totalLessons} Lessons)`}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <span className="tabular-nums font-mono" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? `متقن ${courseMastery.masteredCount}/${courseMastery.totalLessons}`
                  : `Mastered ${courseMastery.masteredCount}/${courseMastery.totalLessons}`}
              </span>
            </div>
            <StatusBadge status={getCourseStatus(COURSES[0], learner)} lang={lang} />
          </div>

          <h2 className="mt-4 text-xl font-bold sm:text-2xl" style={{ color: 'var(--color-text-primary)' }}>
            {activeLesson.title[lang]}
          </h2>
          <p className="mt-1.5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {activeLesson.subtitle[lang]}
          </p>

          {/* Aggregate AIB-100 Progress Bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <span className="tabular-nums">
                {lang === 'ar'
                  ? `التقدّم الإجمالي في AIB-100 (${aibSummary.completedLessons}/${aibSummary.totalLessons} دروس مكتملة)`
                  : `Overall AIB-100 Progress (${aibSummary.completedLessons}/${aibSummary.totalLessons} lessons done)`}
              </span>
              <span className="ltr-isolate font-mono tabular-nums font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                {aibSummary.completedBlocks} / {aibSummary.totalBlocks} ({aibSummary.pct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-surface-3)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${aibSummary.pct}%`, backgroundColor: 'var(--color-action-primary)' }}
              />
            </div>
          </div>

          {/* Structured Lesson List with Tabular Progress */}
          <div className="mt-5 divide-y border-y" style={{ borderColor: 'var(--color-border)' }}>
            {AIB100_LESSON_SLUGS_ORDER.map((lSlug, idx) => {
              const rawL = LESSONS[lSlug];
              if (!rawL) return null;
              const l = resolveLessonForOs(rawL, osProfile);
              const done = isLessonCompleted(rawL, learner);
              const lessonMastery = getLessonMasterySummary(rawL, learner, QUIZ_QUESTIONS);
              const isActive = lSlug === activeLesson.slug;
              return (
                <button
                  key={lSlug}
                  type="button"
                  onClick={() => navigate(`/lesson/${lSlug}`)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 px-2 py-2.5 text-start text-xs transition-colors hover:opacity-90 sm:text-sm"
                  style={{
                    backgroundColor: isActive ? 'var(--color-surface-2)' : 'transparent',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                      0{idx + 1}.
                    </span>
                    <span className="min-w-0 truncate font-medium">{l.title[lang]}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="ltr-isolate font-mono text-[11px] tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                      {lessonMastery.pct}%
                    </span>
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      style={{ color: done ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(`/lesson/${activeLesson.slug}`)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 text-sm font-bold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-action-primary)',
                color: 'var(--color-action-primary-fg)',
              }}
            >
              <BookOpen className="h-4 w-4" />
              <span>
                {aibSummary.completedBlocks > 0
                  ? lang === 'ar'
                    ? 'متابعة الدرس النشط'
                    : 'Continue Active Lesson'
                  : lang === 'ar'
                    ? 'ابدأ الدرس الأول'
                    : 'Start First Lesson'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/lab/linux-aib100')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-5 text-sm font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              <Terminal className="h-4 w-4" />
              <span className="tabular-nums">
                {isWindowsPs
                  ? lang === 'ar'
                    ? `مختبر PowerShell (${aibSummary.completedExercises}/${aibSummary.totalExercises})`
                    : `PowerShell Lab (${aibSummary.completedExercises}/${aibSummary.totalExercises})`
                  : lang === 'ar'
                    ? `مختبر Linux (${aibSummary.completedExercises}/${aibSummary.totalExercises})`
                    : `Linux Lab (${aibSummary.completedExercises}/${aibSummary.totalExercises})`}
              </span>
            </button>
          </div>
        </section>

        {/* Right Column (4 cols): Active OS Track + Completion Path + Review + Project */}
        <div className="min-w-0 space-y-4 lg:col-span-4">
          {/* Active OS Profile Card */}
          <div
            className="rounded-2xl border p-5"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'بيئة التعلم المختارة' : 'Active OS Environment'}
            </h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'بدّل بين Linux و Windows في أي وقت مع الحفاظ الكامل على تقدمك.'
                : 'Switch between Linux and Windows anytime with 100% progress preserved.'}
            </p>
            <div className="mt-3">
              <OsTrackSwitcher lessonSlug={activeLesson.slug} />
            </div>
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-accent-text)',
              }}
            >
              <Search className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'مترجم الأوامر Linux ↔ Windows (⌘K)' : 'Linux ↔ Windows Translator (⌘K)'}</span>
            </button>
          </div>

          {/* AIB-100 Completion Path */}
          <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'مسار إتقان AIB-100' : 'AIB-100 Completion Path'}
            </h3>
            <ul className="mt-3 space-y-2 text-xs tabular-nums sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: aibSummary.completedLessons === aibSummary.totalLessons ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                />
                <span>
                  {lang === 'ar'
                    ? `1. الدروس التفاعلية (${aibSummary.completedLessons}/${aibSummary.totalLessons})`
                    : `1. Interactive lessons (${aibSummary.completedLessons}/${aibSummary.totalLessons})`}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: aibSummary.completedExercises === aibSummary.totalExercises ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                />
                <span>
                  {lang === 'ar'
                    ? `2. تمارين الطرفية (${aibSummary.completedExercises}/${aibSummary.totalExercises})`
                    : `2. Terminal lab exercises (${aibSummary.completedExercises}/${aibSummary.totalExercises})`}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: passedAibObjective === aibObjectiveQuestions.length ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                />
                <span>
                  {lang === 'ar'
                    ? `3. الاختبارات الموضوعية (${passedAibObjective}/${aibObjectiveQuestions.length})`
                    : `3. Objective checkpoints (${passedAibObjective}/${aibObjectiveQuestions.length})`}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: projectReadiness.status === 'evidence_ready' ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                />
                <span>
                  {lang === 'ar'
                    ? `4. أدلة المشروع (${projectReadiness.completedMilestonesCount}/${projectReadiness.totalMilestonesCount})`
                    : `4. Project evidence (${projectReadiness.completedMilestonesCount}/${projectReadiness.totalMilestonesCount})`}
                </span>
              </li>
            </ul>
          </div>

          {/* Review Queue */}
          <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                <RotateCcw className="h-4 w-4" style={{ color: 'var(--color-warning)' }} />
                <span>{lang === 'ar' ? 'قائمة المراجعة' : 'Review Queue'}</span>
              </h3>
              <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                {dueList.length} due · {attemptList.length} logged
              </span>
            </div>
            <p className="mt-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {attemptList.length === 0
                ? lang === 'ar'
                  ? 'لا توجد أخطاء مسجلة بعد. أجب عن الأسئلة أو حمّل أمثلة تجريبية في صفحة المراجعة.'
                  : 'No recorded attempts yet. Complete checkpoints or load starter demo items in Review.'
                : lang === 'ar'
                  ? `لديك ${dueList.length} مفاهيم مستحقة للمراجعة التقديرية.`
                  : `You have ${dueList.length} concept(s) due under the starter review schedule.`}
            </p>
            <button
              type="button"
              onClick={() => navigate('/review')}
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border text-xs font-semibold whitespace-nowrap"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}
            >
              {lang === 'ar' ? 'فتح جلسة المراجعة' : 'Start Review Session'}
            </button>
          </div>

          {/* Current Project */}
          <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                <FolderKanban className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
                <span>{lang === 'ar' ? 'المشروع الحالي' : 'Current Project'}</span>
              </h3>
              <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                {projectReadiness.completedMilestonesCount}/{projectReadiness.totalMilestonesCount}
              </span>
            </div>
            <p className="mt-2 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              {project.title[lang]}
            </p>
            <button
              type="button"
              onClick={() => navigate(`/projects/${project.slug}`)}
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border text-xs font-semibold whitespace-nowrap"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}
            >
              {lang === 'ar' ? 'فتح مساحة المشروع' : 'Open Project Workspace'}
            </button>
          </div>
        </div>
      </div>

      {/* Curriculum Journey Preview */}
      <section className="rounded-2xl border p-5 sm:p-6" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
        <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
          {lang === 'ar' ? 'نظرة على الفصول الأربعة' : '4-Semester Curriculum Overview'}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {([1, 2, 3, 4] as const).map((sem) => {
            const semCourses = COURSES.filter((c) => c.semester === sem);
            return (
              <button
                key={sem}
                type="button"
                onClick={() => navigate('/learn')}
                className="min-w-0 rounded-xl border p-4 text-start transition-colors hover:opacity-95"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
              >
                <span className="text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                  {SEMESTER_META[sem].title[lang]}
                </span>
                <p className="ltr-isolate mt-1.5 font-mono text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {semCourses.map((c) => c.code).join(' · ')}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
