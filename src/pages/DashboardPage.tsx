import React from 'react';
import { BookOpen, Terminal, RotateCcw, FolderKanban, Compass, CheckCircle2 } from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { COURSES, SEMESTER_META } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { getCourseStatus } from '../state/learnerStore';
import { getDueReviewAttempts } from '../engine/quizGrader';
import { StatusBadge } from '../components/StatusBadge';
import {
  AIB100_LESSON_SLUGS_ORDER,
  evaluateProjectReadiness,
  getAib100ProgressSummary,
  isLessonCompleted,
} from '../engine/projectEvidence';
import { getCourseMasterySummary, getLessonMasterySummary } from '../engine/masteryEngine';

export const DashboardPage: React.FC = () => {
  const { lang, navigate, learner } = useAcademy();
  const aibSummary = getAib100ProgressSummary(learner, LESSONS);
  const courseMastery = getCourseMasterySummary(COURSES[0], learner, LESSONS, QUIZ_QUESTIONS);
  const activeLesson = LESSONS[aibSummary.activeLessonSlug] ?? LESSONS['aib-100-linux-files-terminal'];

  const aibObjectiveQuestions = Object.values(QUIZ_QUESTIONS).filter(
    (q) => q.courseCode === 'AIB-100' && q.type !== 'short_answer'
  );
  const passedAibObjective = aibObjectiveQuestions.filter((q) => {
    const a = learner.attempts[q.id];
    return a && !a.isDemo && a.correctness === 'correct';
  }).length;

  const attemptList = Object.values(learner.attempts);
  const dueList = getDueReviewAttempts(learner.attempts, Date.now(), learner.reviewConfig);
  const project = PROJECTS[0];
  const projectReadiness = evaluateProjectReadiness(project, learner, LESSONS);

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
      {/* Greeting & Today's Goal */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-accent-text)' }}>
            {lang === 'ar' ? 'لوحة التعلم الشخصية' : 'Learner Cockpit'}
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
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 text-sm font-semibold"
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

      {/* Dominant Continue Learning + Secondary Queue */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section
          aria-label={lang === 'ar' ? 'متابعة المقرر الحالي' : 'Continue active course'}
          className="min-w-0 rounded-2xl border p-4 sm:p-6 lg:col-span-2"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="ltr-isolate rounded-lg px-2.5 py-1 font-mono text-xs font-bold" style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-accent-text)' }}>
              AIB-100 • {lang === 'ar' ? `الفصل الأول (${aibSummary.totalLessons} دروس)` : `Semester 1 (${aibSummary.totalLessons} Lessons)`}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="ltr-isolate rounded-full border px-2.5 py-0.5 font-mono text-[11px]" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? `متقن: ${courseMastery.masteredCount}/${courseMastery.totalLessons}`
                  : `Mastered: ${courseMastery.masteredCount}/${courseMastery.totalLessons}`}
              </span>
              <StatusBadge status={getCourseStatus(COURSES[0], learner)} lang={lang} />
            </div>
          </div>

          <h2 className="mt-4 text-xl font-bold sm:text-2xl" style={{ color: 'var(--color-text-primary)' }}>
            {activeLesson.title[lang]}
          </h2>
          <p className="mt-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {activeLesson.subtitle[lang]}
          </p>

          {/* Aggregate AIB-100 Progress Bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <span>
                {lang === 'ar'
                  ? `التقدّم الإجمالي في AIB-100 (${aibSummary.completedLessons}/${aibSummary.totalLessons} دروس مكتملة)`
                  : `Overall AIB-100 Progress (${aibSummary.completedLessons}/${aibSummary.totalLessons} lessons done)`}
              </span>
              <span className="ltr-isolate font-mono">
                {aibSummary.completedBlocks} / {aibSummary.totalBlocks} {lang === 'ar' ? 'خطوات' : 'blocks'} ({aibSummary.pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-surface-3)' }}>
              <div className="brand-gradient-bg h-full rounded-full" style={{ width: `${aibSummary.pct}%` }} />
            </div>
          </div>

          {/* Per-Lesson Quick Switcher Pills (all 6 lessons + mastery indicator) */}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {AIB100_LESSON_SLUGS_ORDER.map((lSlug, idx) => {
              const l = LESSONS[lSlug];
              if (!l) return null;
              const done = isLessonCompleted(l, learner);
              const lessonMastery = getLessonMasterySummary(l, learner, QUIZ_QUESTIONS);
              const isActive = lSlug === activeLesson.slug;
              return (
                <button
                  key={lSlug}
                  type="button"
                  onClick={() => navigate(`/lesson/${lSlug}`)}
                  className="flex min-w-0 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs transition-colors hover:opacity-95"
                  style={{
                    backgroundColor: isActive ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                    borderColor: done ? 'var(--color-success)' : isActive ? 'var(--color-cyan)' : 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {idx + 1}. {l.title[lang]}
                  </span>
                  <span className="ltr-isolate shrink-0 font-mono text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                    {lessonMastery.level !== 'not_started' ? lessonMastery.level : ''}
                  </span>
                  <CheckCircle2
                    className="h-4 w-4 shrink-0"
                    style={{ color: done ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(`/lesson/${activeLesson.slug}`)}
              className="brand-gradient-bg inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-bold text-[#07111D]"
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
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 text-sm font-semibold"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <Terminal className="h-4 w-4" />
              <span>
                {lang === 'ar'
                  ? `مختبر Linux (${aibSummary.completedExercises}/${aibSummary.totalExercises})`
                  : `Linux Lab (${aibSummary.completedExercises}/${aibSummary.totalExercises})`}
              </span>
            </button>
          </div>
        </section>

        {/* Right column: Today's sequence + Review + Project */}
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border p-4 sm:p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'مسار إتقان AIB-100' : 'AIB-100 Completion Path'}
            </h3>
            <ul className="mt-3 space-y-2 text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: aibSummary.completedLessons === aibSummary.totalLessons ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                />
                <span>
                  {lang === 'ar'
                    ? `1. إتمام الدروس التفاعلية (${aibSummary.completedLessons}/${aibSummary.totalLessons})`
                    : `1. Finish interactive lessons (${aibSummary.completedLessons}/${aibSummary.totalLessons})`}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: aibSummary.completedExercises === aibSummary.totalExercises ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                />
                <span>
                  {lang === 'ar'
                    ? `2. اجتياز تمارين الطرفية (${aibSummary.completedExercises}/${aibSummary.totalExercises})`
                    : `2. Pass Linux lab exercises (${aibSummary.completedExercises}/${aibSummary.totalExercises})`}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: passedAibObjective === aibObjectiveQuestions.length ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                />
                <span>
                  {lang === 'ar'
                    ? `3. اجتياز الاختبارات الموضوعية (${passedAibObjective}/${aibObjectiveQuestions.length})`
                    : `3. Pass objective checkpoints (${passedAibObjective}/${aibObjectiveQuestions.length})`}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: projectReadiness.status === 'evidence_ready' ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                />
                <span>
                  {lang === 'ar'
                    ? `4. استيفاء أدلة المشروع (${projectReadiness.completedMilestonesCount}/${projectReadiness.totalMilestonesCount})`
                    : `4. Verify project evidence (${projectReadiness.completedMilestonesCount}/${projectReadiness.totalMilestonesCount})`}
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                <RotateCcw className="h-4 w-4" style={{ color: 'var(--color-warning)' }} />
                <span>{lang === 'ar' ? 'قائمة المراجعة' : 'Review Queue'}</span>
              </h3>
              <span className="ltr-isolate font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {dueList.length} due / {attemptList.length} logged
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
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border text-xs font-semibold"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
            >
              {lang === 'ar' ? 'فتح جلسة المراجعة' : 'Start Review Session'}
            </button>
          </div>

          <div className="rounded-2xl border p-5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                <FolderKanban className="h-4 w-4" style={{ color: 'var(--color-violet)' }} />
                <span>{lang === 'ar' ? 'المشروع الحالي' : 'Current Project'}</span>
              </h3>
              <span className="ltr-isolate font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {projectReadiness.completedMilestonesCount}/{projectReadiness.totalMilestonesCount}{' '}
                {lang === 'ar' ? 'محطات' : 'milestones'}
              </span>
            </div>
            <p className="mt-2 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              {project.title[lang]}
            </p>
            <button
              type="button"
              onClick={() => navigate(`/projects/${project.slug}`)}
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border text-xs font-semibold"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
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
                <p className="mt-1.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {semCourses.map((c) => c.code).join(' • ')}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
