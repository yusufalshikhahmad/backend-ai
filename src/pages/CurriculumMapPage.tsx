import React, { useState, useMemo } from 'react';
import {
  List,
  LayoutGrid,
  GitBranch,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  BookOpen,
  Terminal,
  Lock,
  FileCode2,
  Languages,
  FlaskConical,
  Library,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { COURSES, SEMESTER_META } from '../data/curriculum';
import { LESSONS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { evaluateAllCourses } from '../state/learnerStore';
import {
  getAcademyProgressSummary,
  getCoreCourses,
  getLessonMasterySummary,
  getSpecializationCourses,
  isCoursePublished,
} from '../engine/masteryEngine';
import { resolveLessonForOs } from '../engine/osContentResolver';
import { StatusBadge } from '../components/StatusBadge';
import { NotFoundState } from '../components/NotFoundState';
import { Course } from '../types/academy';

interface GraphNodePos {
  course: Course;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const CurriculumMapPage: React.FC<{ selectedSlug?: string }> = ({ selectedSlug }) => {
  const { lang, navigate, learner, osProfile } = useAcademy();
  const [viewMode, setViewMode] = useState<'map' | 'graph' | 'list'>('map');
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [openSemesters, setOpenSemesters] = useState<Record<number, boolean>>({ 1: true, 2: true, 3: true, 4: true });

  const evaluations = useMemo(() => evaluateAllCourses(learner), [learner]);
  const academySummary = useMemo(
    () => getAcademyProgressSummary(COURSES, learner, LESSONS, QUIZ_QUESTIONS),
    [learner]
  );

  const selectedCourse: Course | undefined = selectedSlug
    ? COURSES.find((c) => c.slug === selectedSlug)
    : undefined;

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const coreCourses = useMemo(() => getCoreCourses(COURSES), []);
  const advancedNlpCourses = useMemo(() => getSpecializationCourses(COURSES, 'advanced_nlp'), []);

  // Deterministic 4-semester SVG layout for Interactive Dependency Graph (Core 16 Courses)
  const graphData = useMemo(() => {
    const colWidth = 265;
    const rowHeight = 122;
    const nodeW = 210;
    const nodeH = 82;
    const padX = 28;
    const padY = 54;

    const nodes: GraphNodePos[] = [];
    const byCode: Record<string, GraphNodePos> = {};

    ([1, 2, 3, 4] as const).forEach((sem, semIdx) => {
      const semCourses = coreCourses.filter((c) => c.semester === sem);
      semCourses.forEach((course, rowIdx) => {
        const pos: GraphNodePos = {
          course,
          x: padX + semIdx * colWidth,
          y: padY + rowIdx * rowHeight,
          w: nodeW,
          h: nodeH,
        };
        nodes.push(pos);
        byCode[course.code] = pos;
      });
    });

    const edges: { from: string; to: string; kind: 'required' | 'recommended' }[] = [];
    for (const c of coreCourses) {
      for (const req of c.prerequisitesRequired) {
        if (byCode[req]) edges.push({ from: req, to: c.code, kind: 'required' });
      }
      for (const rec of c.prerequisitesRecommended) {
        if (byCode[rec]) edges.push({ from: rec, to: c.code, kind: 'recommended' });
      }
    }

    return {
      nodes,
      byCode,
      edges,
      width: padX * 2 + colWidth * 3 + nodeW,
      height: padY + rowHeight * 5 + 28,
    };
  }, [coreCourses]);

  if (selectedSlug && !selectedCourse) {
    return (
      <NotFoundState
        lang={lang}
        titleAr="المقرر المطلوب غير موجود"
        titleEn="Course Not Found"
        descriptionAr={`لم يتم العثور على مقرر بالمعرّف "${selectedSlug}" في خريطة المنهج الحالية.`}
        descriptionEn={`No course matching "${selectedSlug}" was found in the current curriculum catalog.`}
      />
    );
  }

  if (selectedCourse) {
    const evalInfo = evaluations[selectedCourse.code];
    const status = evalInfo?.status ?? 'not_started';
    const missingReq = evalInfo?.missingRequiredPrereqs ?? [];
    const missingRec = evalInfo?.missingRecommendedPrereqs ?? [];

    return (
      <main className="mx-auto max-w-[960px] space-y-6 px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => navigate('/learn')}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold"
          style={{ color: 'var(--color-accent-text)' }}
        >
          <span>{lang === 'ar' ? '← العودة إلى خريطة المنهج' : '← Back to Curriculum Map'}</span>
        </button>

        <div
          className="rounded-2xl border p-6"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
        >
          {/* Zero-Pill Metadata Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                {selectedCourse.code}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <StatusBadge status={status} lang={lang} />
              {selectedCourse.osAdaptive && (
                <>
                  <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
                  <span style={{ color: 'var(--color-text-secondary)' }}>
                    {lang === 'ar' ? 'مكيّف لـ Linux و Windows/WSL2' : 'Linux & Windows/WSL2 Adaptive'}
                  </span>
                </>
              )}
              {!isCoursePublished(selectedCourse) && (
                <>
                  <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
                  <span className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--color-warning)' }}>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {lang === 'ar' ? 'مخطط في الفهرس — قريباً (الفصل الرابع)' : 'Catalog Planned — Semester 4'}
                  </span>
                </>
              )}
            </div>
            <span style={{ color: 'var(--color-text-muted)' }}>
              {selectedCourse.track === 'advanced_nlp'
                ? lang === 'ar'
                  ? 'مسار التخصص المتقدم — TRACK-NLP-AR'
                  : 'Advanced Specialization — TRACK-NLP-AR'
                : SEMESTER_META[selectedCourse.semester].title[lang]}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
            {selectedCourse.title[lang]}
          </h1>
          <p className="mt-2 text-base" style={{ color: 'var(--color-text-secondary)' }}>
            {selectedCourse.purpose[lang]}
          </p>

          {status === 'locked' && missingReq.length > 0 && (
            <div
              className="mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs sm:text-sm"
              style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-border-strong)' }}
            >
              <Lock className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-warning)' }} />
              <div style={{ color: 'var(--color-text-primary)' }}>
                <strong>{lang === 'ar' ? 'المتطلبات الإلزامية غير المكتملة: ' : 'Unmet required prerequisites: '}</strong>
                <span className="ltr-isolate font-mono font-semibold">{missingReq.join(', ')}</span>
                <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'يُفتح هذا المقرر تلقائياً بعد التمرّن أو إتقان المقررات المذكورة أعلاه.'
                    : 'Unlocks automatically once you practice or master the required prerequisite course(s) above.'}
                </p>
              </div>
            </div>
          )}

          {!evalInfo?.hasPublishedContent && (
            <div
              className="mt-4 rounded-xl border p-3.5 text-xs sm:text-sm"
              style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
            >
              {lang === 'ar'
                ? 'هذا المقرر ضمن خطة الفصل الرابع (Catalog Only) ومستبعد حالياً من نسبة إنجازك الإجمالية حتى نشر دروسه ومشاريعه المعتمدة.'
                : 'This Semester 4 course is currently Catalog Only (planned) and excluded from your active completion percentage until its verified lessons are published.'}
            </div>
          )}

          {/* Prerequisites */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <p className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'المتطلبات الإلزامية (Required)' : 'Required Prerequisites'}
              </p>
              <p className="ltr-isolate mt-1 font-mono text-sm" style={{ color: 'var(--color-text-primary)' }}>
                {selectedCourse.prerequisitesRequired.length > 0
                  ? selectedCourse.prerequisitesRequired.join(', ')
                  : lang === 'ar'
                    ? 'لا يوجد — نقطة بداية مباشرة'
                    : 'None — direct entry'}
              </p>
            </div>
            <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <p className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'المتطلبات الموصى بها (Recommended)' : 'Recommended Prerequisites'}
              </p>
              <p className="ltr-isolate mt-1 font-mono text-sm" style={{ color: 'var(--color-text-primary)' }}>
                {selectedCourse.prerequisitesRecommended.length > 0
                  ? `${selectedCourse.prerequisitesRecommended.join(', ')}${
                      missingRec.length > 0 ? (lang === 'ar' ? ' (غير مكتمل بعد)' : ' (not yet completed)') : ''
                    }`
                  : '—'}
              </p>
            </div>
          </div>

          {/* Modules */}
          <div className="mt-6">
            <h2 className="mb-3 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'الوحدات والدروس المتاحة' : 'Modules & Activities'}
            </h2>
            <div className="space-y-3">
              {selectedCourse.modules.map((mod) => {
                const rawLesson = mod.lessonSlug ? LESSONS[mod.lessonSlug] : undefined;
                const resolvedLesson = rawLesson ? resolveLessonForOs(rawLesson, osProfile) : undefined;
                const modDoneIds = mod.lessonSlug ? (learner.completedBlockIds[mod.lessonSlug] ?? []) : [];
                const modLessonDone = modDoneIds.length > 0;
                const mastery = rawLesson ? getLessonMasterySummary(rawLesson, learner, QUIZ_QUESTIONS) : null;
                return (
                  <div
                    key={mod.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
                    style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                          {resolvedLesson ? resolvedLesson.title[lang] : mod.title[lang]}
                        </h3>
                        {mastery && mastery.level !== 'not_started' && (
                          <span
                            className="ltr-isolate font-mono text-[11px] font-semibold tabular-nums"
                            style={{
                              color:
                                mastery.level === 'mastered' || mastery.level === 'completed'
                                  ? 'var(--color-success)'
                                  : 'var(--color-accent-text)',
                            }}
                          >
                            · {mastery.level} ({mastery.pct}%)
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                        ~{mod.estimatedMinutes} {lang === 'ar' ? 'دقيقة' : 'min'}
                        {modLessonDone && (
                          <span className="ms-2 font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                            · {modDoneIds.length} {lang === 'ar' ? 'خطوات منجزة' : 'blocks completed'}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {mod.lessonSlug && (
                        <button
                          type="button"
                          onClick={() => navigate(`/lesson/${mod.lessonSlug}`)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
                          style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>{lang === 'ar' ? 'افتح الدرس' : 'Open Lesson'}</span>
                        </button>
                      )}
                      {mod.labSlug && (
                        <button
                          type="button"
                          onClick={() => navigate(`/lab/${mod.labSlug}`)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
                          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}
                        >
                          <Terminal className="h-3.5 w-3.5" />
                          <span>{lang === 'ar' ? 'افتح المختبر' : 'Open Lab'}</span>
                        </button>
                      )}
                      {!mod.lessonSlug && !mod.labSlug && (
                        <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                          {lang === 'ar' ? 'مخطط قادم (قيد الإعداد والتحقق)' : 'Planned (content pending)'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'خريطة منهج هندسة الذكاء الاصطناعي الخلفية' : 'AI Backend Engineering Curriculum Map'}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }} data-testid="curriculum-release-summary">
            {academySummary.catalogOnlyCoursesCount === 0 ? (
              lang === 'ar' ? (
                <>
                  <span className="ltr-isolate font-mono font-semibold">{academySummary.publishedCoursesCount}/{academySummary.totalCatalogCount}</span>{' '}
                  مقرراً أساسياً منشوراً بالكامل (الفصول ١–٤،{' '}
                  <span className="ltr-isolate font-mono font-semibold">{academySummary.totalPublishedLessonsCount}</span>{' '}
                  درساً تفاعلياً) +{' '}
                  <span className="ltr-isolate font-mono font-semibold">{academySummary.specializationCoursesCount}</span>{' '}
                  وحدات تخصص متقدم (TRACK-NLP-AR).
                </>
              ) : (
                <>
                  <span className="ltr-isolate font-mono font-semibold">{academySummary.publishedCoursesCount}/{academySummary.totalCatalogCount}</span>{' '}
                  core courses fully published (Semesters 1–4,{' '}
                  <span className="ltr-isolate font-mono font-semibold">{academySummary.totalPublishedLessonsCount}</span>{' '}
                  interactive lessons) +{' '}
                  <span className="ltr-isolate font-mono font-semibold">{academySummary.specializationCoursesCount}</span>{' '}
                  Advanced NLP specialization modules.
                </>
              )
            ) : lang === 'ar' ? (
              <>
                <span className="ltr-isolate font-mono font-semibold">{academySummary.publishedCoursesCount}/{academySummary.totalCatalogCount}</span>{' '}
                مقرراً منشوراً بالكامل (
                <span className="ltr-isolate font-mono font-semibold">{academySummary.totalPublishedLessonsCount}</span>{' '}
                درساً تفاعلياً) و{' '}
                <span className="ltr-isolate font-mono font-semibold">{academySummary.catalogOnlyCoursesCount}</span>{' '}
                مقررات مخططة مستبعدة من نسبة الإنجاز حتى نشرها.
              </>
            ) : (
              <>
                <span className="ltr-isolate font-mono font-semibold">{academySummary.publishedCoursesCount}/{academySummary.totalCatalogCount}</span>{' '}
                courses published (
                <span className="ltr-isolate font-mono font-semibold">{academySummary.totalPublishedLessonsCount}</span>{' '}
                interactive lessons) and{' '}
                <span className="ltr-isolate font-mono font-semibold">{academySummary.catalogOnlyCoursesCount}</span>{' '}
                catalog-only courses excluded from completion math.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="curriculum-open-reference-btn"
            onClick={() => navigate('/reference')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-accent-text)',
            }}
          >
            <Library className="h-4 w-4" />
            <span>{lang === 'ar' ? 'مركز المراجع والملحقات' : 'Reference Hub'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/author')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap"
            style={{
              backgroundColor: 'var(--color-surface-1)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-accent-text)',
            }}
          >
            <FileCode2 className="h-4 w-4" />
            <span>{lang === 'ar' ? 'استوديو التأليف' : 'Author Studio'}</span>
          </button>

          {/* Accessible Map / Dependency Graph / List Toggle */}
          <div
            className="flex max-w-full flex-wrap items-center gap-1 rounded-xl border p-1"
            role="group"
            aria-label={lang === 'ar' ? 'طريقة العرض' : 'View format'}
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap sm:px-3"
              style={{
                backgroundColor: viewMode === 'map' ? 'var(--color-surface-3)' : 'transparent',
                color: viewMode === 'map' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              }}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'خريطة الفصول' : 'Semester Map'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              aria-pressed={viewMode === 'graph'}
              data-testid="curriculum-view-graph"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap sm:px-3"
              style={{
                backgroundColor: viewMode === 'graph' ? 'var(--color-surface-3)' : 'transparent',
                color: viewMode === 'graph' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              }}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'مخطط الاعتماديات' : 'Dependency Graph'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap sm:px-3"
              style={{
                backgroundColor: viewMode === 'list' ? 'var(--color-surface-3)' : 'transparent',
                color: viewMode === 'list' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              }}
            >
              <List className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'قائمة نصية' : 'Accessible List'}</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'graph' ? (
        /* Interactive SVG Dependency Graph View */
        <section
          className="rounded-2xl border p-4 sm:p-6"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
          data-testid="curriculum-dependency-graph"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <p style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'مرّر المؤشر أو ركّز على أي مقرر لإبراز متطلباته والمقررات التي يفتحها، ثم انقر لفتح تفاصيله.'
                : 'Hover or focus any course node to highlight prerequisite chains, then click to open course details.'}
            </p>
            <div className="flex items-center gap-4" style={{ color: 'var(--color-text-muted)' }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-5" style={{ backgroundColor: 'var(--color-accent-text)' }} />
                {lang === 'ar' ? 'متطلب إلزامي' : 'Required'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-5 border-t border-dashed" style={{ borderColor: 'var(--color-text-muted)' }} />
                {lang === 'ar' ? 'موصى به' : 'Recommended'}
              </span>
            </div>
          </div>

          <div className="ltr-isolate overflow-x-auto pb-2">
            <svg
              viewBox={`0 0 ${graphData.width} ${graphData.height}`}
              className="h-auto w-full min-w-[920px]"
              role="group"
              aria-label={lang === 'ar' ? 'مخطط اعتماديات مقررات المنهج' : 'Curriculum prerequisite dependency graph'}
            >
              <defs>
                <marker
                  id="arrow-req"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-accent-text)" />
                </marker>
                <marker
                  id="arrow-dim"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-border-strong)" />
                </marker>
              </defs>

              {/* Column Headers */}
              {([1, 2, 3, 4] as const).map((sem, idx) => (
                <text
                  key={sem}
                  x={28 + idx * 265 + 105}
                  y={28}
                  textAnchor="middle"
                  fill="var(--color-text-muted)"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {lang === 'ar' ? `الفصل ${sem}` : `SEMESTER ${sem}`}
                </text>
              ))}

              {/* Prerequisite Bezier Edges */}
              {graphData.edges.map((edge, idx) => {
                const fromNode = graphData.byCode[edge.from];
                const toNode = graphData.byCode[edge.to];
                if (!fromNode || !toNode) return null;

                const isHighlighted = hoveredCode === edge.from || hoveredCode === edge.to;
                const isDimmed = hoveredCode !== null && !isHighlighted;

                const x1 = fromNode.x + fromNode.w;
                const y1 = fromNode.y + fromNode.h / 2;
                const x2 = toNode.x;
                const y2 = toNode.y + toNode.h / 2;
                const dx = Math.max(40, (x2 - x1) * 0.45);
                const d =
                  fromNode.course.semester === toNode.course.semester
                    ? `M ${fromNode.x + fromNode.w / 2} ${fromNode.y + fromNode.h} C ${fromNode.x + fromNode.w / 2} ${fromNode.y + fromNode.h + 24}, ${toNode.x + toNode.w / 2} ${toNode.y - 24}, ${toNode.x + toNode.w / 2} ${toNode.y}`
                    : `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

                return (
                  <path
                    key={idx}
                    d={d}
                    fill="none"
                    stroke={isHighlighted ? 'var(--color-accent-text)' : 'var(--color-border-strong)'}
                    strokeWidth={isHighlighted ? 2.2 : 1.3}
                    strokeDasharray={edge.kind === 'recommended' ? '4 4' : undefined}
                    opacity={isDimmed ? 0.2 : isHighlighted ? 1 : 0.65}
                    markerEnd={isHighlighted ? 'url(#arrow-req)' : 'url(#arrow-dim)'}
                  />
                );
              })}

              {/* Course Nodes */}
              {graphData.nodes.map((node) => {
                const { course, x, y, w, h } = node;
                const evalInfo = evaluations[course.code];
                const status = evalInfo?.status ?? 'not_started';
                const isConnected =
                  hoveredCode === null ||
                  hoveredCode === course.code ||
                  graphData.edges.some(
                    (e) =>
                      (e.from === hoveredCode && e.to === course.code) ||
                      (e.to === hoveredCode && e.from === course.code)
                  );
                const isActiveFocus = course.code === 'AIB-100';
                const isMastered = status === 'mastered';
                const strokeColor =
                  hoveredCode === course.code
                    ? 'var(--color-action-primary)'
                    : isMastered
                      ? 'var(--color-success)'
                      : isActiveFocus
                        ? 'var(--color-accent-text)'
                        : 'var(--color-border-strong)';

                return (
                  <g
                    key={course.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${course.code}: ${course.title[lang]}`}
                    onClick={() => navigate(`/course/${course.slug}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/course/${course.slug}`);
                      }
                    }}
                    onMouseEnter={() => setHoveredCode(course.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    onFocus={() => setHoveredCode(course.code)}
                    onBlur={() => setHoveredCode(null)}
                    style={{ cursor: 'pointer', opacity: isConnected ? 1 : 0.35 }}
                  >
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={12}
                      fill="var(--color-surface-2)"
                      stroke={strokeColor}
                      strokeWidth={hoveredCode === course.code || isActiveFocus ? 2 : 1.2}
                    />
                    <text
                      x={x + 12}
                      y={y + 22}
                      fill="var(--color-accent-text)"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="var(--font-mono)"
                    >
                      {course.code}
                    </text>
                    <text
                      x={x + w - 12}
                      y={y + 22}
                      textAnchor="end"
                      fill={isMastered ? 'var(--color-success)' : 'var(--color-text-muted)'}
                      fontSize="10"
                      fontFamily={lang === 'ar' ? 'inherit' : 'var(--font-mono)'}
                    >
                      {status === 'mastered'
                        ? lang === 'ar'
                          ? 'متقن'
                          : 'Mastered'
                        : status === 'in_progress'
                          ? lang === 'ar'
                            ? 'قيد التعلّم'
                            : 'In Progress'
                          : status === 'available'
                            ? lang === 'ar'
                              ? 'متاح'
                              : 'Available'
                            : status === 'locked'
                              ? lang === 'ar'
                                ? 'مقفل'
                                : 'Locked'
                              : lang === 'ar'
                                ? 'لم يبدأ'
                                : 'Not Started'}
                    </text>
                    <foreignObject x={x + 12} y={y + 30} width={w - 24} height={44}>
                      <div
                        style={{
                          color: 'var(--color-text-primary)',
                          fontSize: '12px',
                          fontWeight: 600,
                          lineHeight: 1.3,
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          direction: lang === 'ar' ? 'rtl' : 'ltr',
                        }}
                      >
                        {course.title[lang]}
                      </div>
                    </foreignObject>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>
      ) : viewMode === 'map' ? (
        <div className="space-y-6">
          {([1, 2, 3, 4] as const).map((sem) => {
            const semCourses = coreCourses.filter((c) => c.semester === sem);
            const isOpen = openSemesters[sem];
            return (
              <section
                key={sem}
                className="rounded-2xl border p-4 sm:p-6"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
              >
                <button
                  type="button"
                  onClick={() => setOpenSemesters((s) => ({ ...s, [sem]: !s[sem] }))}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 text-start"
                >
                  <div>
                    <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {SEMESTER_META[sem].title[lang]}
                    </h2>
                    <p className="text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                      {SEMESTER_META[sem].subtitle[lang]}
                    </p>
                  </div>
                  <span className="text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--color-accent-text)' }}>
                    {isOpen ? (lang === 'ar' ? 'إخفاء' : 'Collapse') : (lang === 'ar' ? 'عرض' : 'Expand')}
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {semCourses.map((course) => {
                      const evalInfo = evaluations[course.code];
                      const status = evalInfo?.status ?? 'not_started';
                      const isActiveFocus = course.code === 'AIB-100';
                      return (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => navigate(`/course/${course.slug}`)}
                          className="flex min-w-0 flex-col justify-between rounded-2xl border p-4 text-start transition-colors hover:opacity-95"
                          style={{
                            backgroundColor: 'var(--color-surface-2)',
                            borderColor: isActiveFocus ? 'var(--color-action-primary)' : 'var(--color-border)',
                          }}
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                                {course.code}
                              </span>
                              <StatusBadge status={status} lang={lang} />
                            </div>
                            <h3 className="mt-3 text-sm font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                              {course.title[lang]}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                              {course.purpose[lang]}
                            </p>
                          </div>

                          <div className="mt-4 space-y-1.5 pt-2">
                            {course.osAdaptive && (
                              <p className="text-[11px] font-medium" style={{ color: 'var(--color-accent-text)' }}>
                                {lang === 'ar' ? '· مكيّف لـ Linux و Windows/WSL2' : '· Linux & Windows/WSL2 adaptive'}
                              </p>
                            )}
                            {evalInfo && evalInfo.missingRequiredPrereqs.length > 0 && (
                              <p className="text-[11px]" style={{ color: 'var(--color-warning)' }}>
                                {lang === 'ar' ? 'يتطلب: ' : 'Requires: '}
                                <span className="ltr-isolate font-mono">{evalInfo.missingRequiredPrereqs.join(', ')}</span>
                              </p>
                            )}
                            {isCoursePublished(course) ? (
                              <p className="text-[11px] font-medium" style={{ color: 'var(--color-success)' }}>
                                {lang === 'ar' ? (
                                  <>
                                    · منشور (<span className="ltr-isolate font-mono">{course.modules.filter((m) => Boolean(m.lessonSlug)).length}</span> دروس)
                                  </>
                                ) : (
                                  <>
                                    · Published ({course.modules.filter((m) => Boolean(m.lessonSlug)).length} lessons)
                                  </>
                                )}
                              </p>
                            ) : (
                              <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                                {lang === 'ar' ? '· مخطط في الفهرس — قريباً (الفصل الرابع)' : '· Catalog Planned — Semester 4'}
                              </p>
                            )}
                            <div className="flex items-center gap-1 pt-1 text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                              <span>{lang === 'ar' ? 'عرض التفاصيل' : 'Course details'}</span>
                              <ArrowIcon className="h-3.5 w-3.5" />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}

          {/* Dedicated Advanced Specialization Track (TRACK-NLP-AR) */}
          <section
            data-testid="curriculum-advanced-nlp-section"
            className="rounded-2xl border p-5 sm:p-6"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-action-primary)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Languages className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
                  <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                    TRACK-NLP-AR · {advancedNlpCourses.length} {lang === 'ar' ? 'وحدات منشورة' : 'Published Modules'}
                  </span>
                </div>
                <h2 className="mt-1.5 text-lg font-bold sm:text-xl" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar'
                    ? 'مسار التخصص المتقدم: معالجة اللغة المتقدمة وذكاء اللغة العربية'
                    : 'Advanced Specialization: Advanced NLP & Arabic Language Intelligence'}
                </h2>
                <p className="mt-1 max-w-3xl text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'مسار تخصصي متكامل يبني فوق AIB-120 و AIB-203 بدون تكرار: Unicode العربي، الزوائد الصرفية، خصوبة التقطيع، BIO NER، الاسترجاع الهجين وتقطيع الأخطاء، وتقديم ONNX INT8 وحجب PII العربي.'
                    : 'Production specialization building on AIB-120 & AIB-203 with zero duplication: Arabic Unicode, clitics, tokenizer fertility, BIO NER, hybrid search error slicing, and ONNX INT8 serving.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="curriculum-open-nlp-track-btn"
                  onClick={() => navigate('/tracks/advanced-nlp')}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
                  style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
                >
                  <span>{lang === 'ar' ? 'افتح صفحة التخصص' : 'Open Track Overview'}</span>
                  <ArrowIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/lab/arabic-nlp-studio')}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'مختبر NLP العربي' : 'Arabic NLP Studio'}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {advancedNlpCourses.map((course) => {
                const evalInfo = evaluations[course.code];
                const status = evalInfo?.status ?? 'not_started';
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => navigate(`/course/${course.slug}`)}
                    className="flex min-w-0 flex-col justify-between rounded-2xl border p-4 text-start transition-colors hover:opacity-95"
                    style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                          {course.code}
                        </span>
                        <StatusBadge status={status} lang={lang} />
                      </div>
                      <h3 className="mt-2.5 text-sm font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                        {course.title[lang]}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                        {course.purpose[lang]}
                      </p>
                    </div>
                    <div className="mt-3.5 flex items-center justify-between gap-2 pt-2 text-xs">
                      <span className="text-[11px] font-medium" style={{ color: 'var(--color-success)' }}>
                        {lang === 'ar' ? '· منشور (وحدة متكاملة)' : '· Published Module'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                        <span>{lang === 'ar' ? 'فتح' : 'Open'}</span>
                        <ArrowIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* Accessible Structured Table/List Alternative */
        <div
          className="overflow-x-auto rounded-2xl border"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                <th className="p-3.5 font-semibold">{lang === 'ar' ? 'الرمز' : 'Code'}</th>
                <th className="p-3.5 font-semibold">{lang === 'ar' ? 'المقرر' : 'Course'}</th>
                <th className="p-3.5 font-semibold">{lang === 'ar' ? 'الفصل' : 'Semester'}</th>
                <th className="p-3.5 font-semibold">{lang === 'ar' ? 'المتطلبات' : 'Prerequisites'}</th>
                <th className="p-3.5 font-semibold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {COURSES.map((course) => (
                <tr key={course.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--color-border)' }}>
                  <td className="ltr-isolate p-3.5 font-mono text-xs font-bold" style={{ color: 'var(--color-accent-text)' }}>
                    {course.code}
                  </td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/course/${course.slug}`)}
                      className="font-semibold underline"
                      style={{ color: 'var(--color-text-primary)' }}
                    >
                      {course.title[lang]}
                    </button>
                  </td>
                  <td className="ltr-isolate p-3.5 font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
                    {course.track === 'advanced_nlp' ? 'TRACK-NLP-AR' : course.semester}
                  </td>
                  <td className="ltr-isolate p-3.5 font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
                    {course.prerequisitesRequired.join(', ') || '—'}
                  </td>
                  <td className="p-3.5">
                    <StatusBadge status={evaluations[course.code]?.status ?? 'not_started'} lang={lang} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};
