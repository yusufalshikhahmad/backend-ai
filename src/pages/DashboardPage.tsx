import React, { useState } from 'react';
import {
  BookOpen,
  Terminal,
  RotateCcw,
  FolderKanban,
  Compass,
  CheckCircle2,
  Search,
  Award,
  Sliders,
  Code2,
  AlertOctagon,
  Network,
  Languages,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { COURSES, SEMESTER_META } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { getCourseStatus } from '../state/learnerStore';
import { getDueReviewAttempts } from '../engine/quizGrader';
import { StatusBadge } from '../components/StatusBadge';
import { OsTrackSwitcher } from '../components/OsTrackSwitcher';
import { DiagnosticPlacementModal } from '../components/DiagnosticPlacementModal';
import { resolveLessonForOs, resolveProjectForOs } from '../engine/osContentResolver';
import {
  AIB100_LESSON_SLUGS_ORDER,
  evaluateProjectReadiness,
  getAib100ProgressSummary,
  isLessonCompleted,
} from '../engine/projectEvidence';
import {
  getAcademyProgressSummary,
  getCoreCourses,
  getCourseMasterySummary,
  getLessonMasterySummary,
  isCoursePublished,
} from '../engine/masteryEngine';
import { evaluateSkillKnowledgeGraph } from '../engine/skillGraphEngine';

export const DashboardPage: React.FC = () => {
  const { lang, navigate, learner, osProfile, effectiveShellMode, setCommandPaletteOpen } = useAcademy();
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);
  const aibSummary = getAib100ProgressSummary(learner, LESSONS);
  const courseMastery = getCourseMasterySummary(COURSES[0], learner, LESSONS, QUIZ_QUESTIONS);
  const academyProgress = getAcademyProgressSummary(COURSES, learner, LESSONS, QUIZ_QUESTIONS);
  const skillNodes = evaluateSkillKnowledgeGraph(learner, QUIZ_QUESTIONS);
  const aibDiagnostic = learner.diagnosticResults?.['AIB-100'];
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
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <section
            aria-label={lang === 'ar' ? 'متابعة المقرر الحالي' : 'Continue active course'}
            className="min-w-0 rounded-2xl border p-5 sm:p-6"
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

          {/* Diagnostic Placement Check — balanced right beneath active course */}
          <div
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: aibDiagnostic?.passed ? 'var(--color-success)' : 'var(--color-border)' }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  <Award className="h-4 w-4" style={{ color: aibDiagnostic?.passed ? 'var(--color-success)' : 'var(--color-accent-text)' }} />
                  <span>{lang === 'ar' ? 'اختبار تحديد المستوى (AIB-100)' : 'Placement Check (AIB-100)'}</span>
                </h3>
                {aibDiagnostic?.passed && (
                  <span className="text-xs font-bold" style={{ color: 'var(--color-success)' }}>
                    {lang === 'ar' ? 'تم الاجتياز' : 'Tested Out'}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                {aibDiagnostic?.passed
                  ? lang === 'ar'
                    ? `اجتزت الاختبار بنتيجة ${aibDiagnostic.score}/${aibDiagnostic.total} — مسار AIB-101 مفتوح الآن.`
                    : `Passed with ${aibDiagnostic.score}/${aibDiagnostic.total} — AIB-101 is now unlocked.`
                  : lang === 'ar'
                    ? 'هل تتقن أساسيات الطرفية و Docker مسبقاً؟ أجب عن 6 أسئلة بدون تلميحات لفتح AIB-101 فوراً.'
                    : 'Already strong with CLI & Docker? Pass 6 zero-hint questions (>=5/6) to unlock AIB-101 immediately.'}
              </p>
            </div>
            <button
              type="button"
              data-testid="open-diagnostic-btn"
              onClick={() => setDiagnosticOpen(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              {aibDiagnostic?.passed
                ? lang === 'ar'
                  ? 'مراجعة نتيجة التقييم'
                  : 'Review Placement Check'
                : lang === 'ar'
                  ? 'ابدأ اختبار تحديد المستوى (6 أسئلة)'
                  : 'Start Placement Check (6 Questions)'}
            </button>
          </div>
        </div>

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

      {/* M2 Skill Knowledge Graph Heatmap */}
      <section
        data-testid="skill-knowledge-graph"
        className="rounded-2xl border p-5 sm:p-6"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              <Network className="h-5 w-5" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'خريطة إتقان المهارات الهندسية (Skill Knowledge Graph)' : 'Engineering Skill Knowledge Graph'}</span>
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'تمييز واضح بين الإتقان المستقل (بدون تلميحات)، التقدّم بتلميح، والمهارات التي تحتاج مراجعة FSRS.'
                : 'Separates independent zero-hint mastery from hint-assisted practice and skills due for FSRS review.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--color-success)' }} />
              {lang === 'ar' ? 'إتقان مستقل' : 'Independent'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--color-warning)' }} />
              {lang === 'ar' ? 'قيد التثبيت' : 'In Progress'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--color-danger)' }} />
              {lang === 'ar' ? 'يحتاج مراجعة' : 'Needs Review'}
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {skillNodes.map((node) => {
            const statusColor =
              node.status === 'mastered_independent'
                ? 'var(--color-success)'
                : node.status === 'needs_review'
                  ? 'var(--color-danger)'
                  : node.status === 'hint_assisted'
                    ? 'var(--color-warning)'
                    : 'var(--color-text-muted)';
            const statusLabel =
              node.status === 'mastered_independent'
                ? lang === 'ar'
                  ? 'إتقان مستقل'
                  : 'Mastered'
                : node.status === 'needs_review'
                  ? lang === 'ar'
                    ? 'مراجعة مستحقة'
                    : 'Needs Review'
                  : node.status === 'hint_assisted'
                    ? lang === 'ar'
                      ? 'قيد التثبيت'
                      : 'Practicing'
                    : lang === 'ar'
                      ? 'لم يُختبر بعد'
                      : 'Untested';

            return (
              <button
                key={node.domain.id}
                type="button"
                onClick={() => navigate(`/lesson/${node.domain.lessonSlug}`)}
                className="flex flex-col justify-between rounded-xl border p-4 text-start transition-colors hover:opacity-95"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor: node.status === 'untested' ? 'var(--color-border)' : statusColor,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                    {node.domain.label[lang]}
                  </span>
                  <span className="ltr-isolate shrink-0 font-mono text-xs font-bold tabular-nums" style={{ color: statusColor }}>
                    {node.masteryPct}%
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-surface-3)' }}>
                  <div className="h-full rounded-full" style={{ width: `${node.masteryPct}%`, backgroundColor: statusColor }} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold" style={{ color: statusColor }}>
                    {statusLabel}
                  </span>
                  <span className="ltr-isolate font-mono tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                    {node.avgRetrievabilityPct !== null ? `R=${node.avgRetrievabilityPct}%` : node.domain.courseCode}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Engineering Studios & Advanced NLP Specialization Quick Access */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            path: '/tracks/advanced-nlp',
            icon: Languages,
            titleAr: 'تخصص Advanced NLP العربي',
            titleEn: 'Advanced Arabic NLP Track',
            descAr: '6 وحدات متخصصة (NLP-A←NLP-F)، مختبر Unicode/Fertility/NER، ومشروع التخرج.',
            descEn: '6 modules (NLP-A→NLP-F), Arabic NLP Studio lab, and production capstone.',
          },
          {
            path: '/lab/ai-simulators',
            icon: Sliders,
            titleAr: 'محاكيات هندسة AI العميقة',
            titleEn: 'Deep AI Systems Simulators',
            descAr: 'VRAM & KV-Cache، فضاء المتجهات + BM25، التقطيع BPE، وخط FastAPI Async.',
            descEn: 'VRAM & KV-Cache, 2D Vector + BM25, BPE Attention, and FastAPI Async Loop.',
          },
          {
            path: '/lab/python-sandbox',
            icon: Code2,
            titleAr: 'مختبر بايثون داخل المتصفح',
            titleEn: 'Browser Python Sandbox',
            descAr: 'تحديات هندسة خلفية حقيقية (Logs، pathlib، Cosine) مع اختبارات مرئية ومخفية.',
            descEn: 'Real AI backend Python challenges (Logs, pathlib, Cosine) with hidden tests.',
          },
          {
            path: '/lab/incident-triage',
            icon: AlertOctagon,
            titleAr: 'محاكاة أعطال الإنتاج (503)',
            titleEn: 'Production Incident Triage (503)',
            descAr: 'تحقيق On-Call فوري في السجلات و .env وإغلاق الحادث بتقرير Postmortem.',
            descEn: 'On-call 02:14 UTC 503 outage triage, .env hardening, and postmortem logger.',
          },
        ].map((studio) => {
          const Icon = studio.icon;
          return (
            <button
              key={studio.path}
              type="button"
              onClick={() => navigate(studio.path)}
              className="flex flex-col items-start rounded-2xl border p-4 text-start transition-colors hover:opacity-95"
              style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
            >
              <Icon className="h-5 w-5" style={{ color: 'var(--color-accent-text)' }} />
              <div className="mt-2.5 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? studio.titleAr : studio.titleEn}
              </div>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? studio.descAr : studio.descEn}
              </p>
            </button>
          );
        })}
      </section>

      <DiagnosticPlacementModal open={diagnosticOpen} onClose={() => setDiagnosticOpen(false)} />

      {/* Curriculum Journey Preview */}
      <section className="rounded-2xl border p-5 sm:p-6" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'نظرة على الفصول الأربعة' : '4-Semester Curriculum Overview'}
          </h2>
          <p className="text-xs tabular-nums" style={{ color: 'var(--color-text-secondary)' }} data-testid="dashboard-published-denominator">
            {academyProgress.catalogOnlyCoursesCount === 0 ? (
              lang === 'ar' ? (
                <>
                  التقدّم النشط:{' '}
                  <span className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                    {academyProgress.completedLessonsCount}/{academyProgress.totalPublishedLessonsCount}
                  </span>{' '}
                  درس منشور (عبر{' '}
                  <span className="ltr-isolate font-mono font-semibold">
                    {academyProgress.publishedCoursesCount}/{academyProgress.totalCatalogCount}
                  </span>{' '}
                  مقرراً أساسياً منشوراً +{' '}
                  <span className="ltr-isolate font-mono">{academyProgress.specializationCoursesCount}</span>{' '}
                  وحدات تخصص)
                </>
              ) : (
                <>
                  Active Progress:{' '}
                  <span className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                    {academyProgress.completedLessonsCount}/{academyProgress.totalPublishedLessonsCount}
                  </span>{' '}
                  published lessons ({academyProgress.publishedCoursesCount}/{academyProgress.totalCatalogCount} core courses + {academyProgress.specializationCoursesCount} specialization modules)
                </>
              )
            ) : lang === 'ar' ? (
              <>
                التقدّم النشط:{' '}
                <span className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                  {academyProgress.completedLessonsCount}/{academyProgress.totalPublishedLessonsCount}
                </span>{' '}
                درس منشور (عبر{' '}
                <span className="ltr-isolate font-mono font-semibold">{academyProgress.publishedCoursesCount}</span>{' '}
                مقرراً منشوراً ·{' '}
                <span className="ltr-isolate font-mono">{academyProgress.catalogOnlyCoursesCount}</span>{' '}
                مخطط مستبعد)
              </>
            ) : (
              <>
                Active Progress:{' '}
                <span className="ltr-isolate font-mono font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                  {academyProgress.completedLessonsCount}/{academyProgress.totalPublishedLessonsCount}
                </span>{' '}
                published lessons ({academyProgress.publishedCoursesCount} published courses · {academyProgress.catalogOnlyCoursesCount} planned excluded)
              </>
            )}
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {([1, 2, 3, 4] as const).map((sem) => {
            const semCourses = getCoreCourses(COURSES).filter((c) => c.semester === sem);
            const publishedInSem = semCourses.filter(isCoursePublished).length;
            return (
              <button
                key={sem}
                type="button"
                onClick={() => navigate('/learn')}
                className="min-w-0 rounded-xl border p-4 text-start transition-colors hover:opacity-95"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                    {SEMESTER_META[sem].title[lang]}
                  </span>
                  <span className="ltr-isolate font-mono text-[11px] tabular-nums" style={{ color: publishedInSem > 0 ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                    {publishedInSem}/{semCourses.length}
                  </span>
                </div>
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
