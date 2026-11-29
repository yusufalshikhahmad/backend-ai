import React, { useMemo, useState } from 'react';
import {
  FileCode2,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Eye,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { COURSES } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';
import { validateContentBundle, validateSingleLessonDraft } from '../engine/contentValidator';
import { LessonBlockRenderer } from '../components/lesson/LessonBlockRenderer';
import { ContentQualityStatus, ContentTier, Lesson } from '../types/academy';

const SAMPLE_DRAFT_LESSON: Lesson = {
  schemaVersion: 2,
  id: 'draft-sample-l1',
  slug: 'draft-fastapi-healthcheck',
  courseCode: 'AIB-100',
  courseSlug: 'linux-environment',
  qualityStatus: 'draft',
  tier: 'core',
  environmentScope: 'simulated',
  title: {
    ar: 'مسودة نموذجية: نقطة فحص الصحة (/health) وخطوات الإقلاع',
    en: 'Sample Draft: Service /health Endpoint & Startup Trace',
  },
  subtitle: {
    ar: 'معاينة حية لمحتوى مكتوب بصيغة JSON Schema v2 مع تتبع تنفيذ ومطابقة.',
    en: 'Live preview of a schemaVersion 2 JSON lesson draft with code trace and reflection.',
  },
  estimatedMinutes: 10,
  verifiedSource: true,
  sourceRef: {
    ar: 'FastAPI Official Docs — First Steps & Healthchecks',
    en: 'FastAPI Official Docs — First Steps & Healthchecks',
  },
  references: [
    {
      title: { ar: 'توثيق FastAPI الرسمي', en: 'FastAPI First Steps Docs' },
      url: 'https://fastapi.tiangolo.com/tutorial/first-steps/',
      publisher: 'FastAPI',
    },
  ],
  blocks: [
    {
      id: 'draft-b1-outcome',
      type: 'outcome',
      tier: 'core',
      title: { ar: 'الهدف من هذه المعاينة', en: 'Draft Learning Outcome' },
      items: [
        {
          ar: 'تثبت كيف يقرأ المحرك أي درس JSON v2 ويعرضه مباشرة دون كود JSX مخصص.',
          en: 'Demonstrate how the schema-driven engine renders any v2 lesson JSON with zero custom JSX.',
        },
      ],
    },
    {
      id: 'draft-b2-trace',
      type: 'code_trace',
      tier: 'practice',
      title: { ar: 'تتبع مسار /health', en: 'Trace /health Startup' },
      codeTraceConfig: {
        language: 'python',
        summary: {
          ar: 'يتحقق مسار /health من الجاهزية دون كشف أي أسرار بيئة.',
          en: 'A /health endpoint checks readiness without leaking environment secrets.',
        },
        steps: [
          {
            code: 'from fastapi import FastAPI',
            explanation: {
              ar: 'استيراد إطار الخدمة الخلفية.',
              en: 'Import the ASGI web framework.',
            },
            stateTag: 'import',
          },
          {
            code: 'app = FastAPI(title="AI Worker")',
            explanation: {
              ar: 'تهيئة التطبيق مع اسم واضح للخدمة.',
              en: 'Instantiate the FastAPI application.',
            },
            stateTag: 'init',
          },
          {
            code: '@app.get("/health")\ndef health():\n    return {"status": "ok"}',
            explanation: {
              ar: 'إرجاع حالة جاهزية صريحة لـ Docker أو Kubernetes.',
              en: 'Return explicit readiness status for Docker/K8s probes.',
            },
            stateTag: 'ready',
          },
        ],
      },
    },
    {
      id: 'draft-b3-source',
      type: 'source',
      tier: 'reference',
      title: { ar: 'المصادر المرتبطة', en: 'Linked References' },
    },
  ],
};

function getJsonErrorLineCol(source: string, message: string): { line: number; col: number } | null {
  const match = message.match(/position\s+(\d+)/i);
  if (!match) return null;
  const pos = Number(match[1]);
  if (!Number.isFinite(pos) || pos < 0) return null;
  const slice = source.slice(0, pos);
  const lines = slice.split('\n');
  return { line: lines.length, col: (lines[lines.length - 1]?.length ?? 0) + 1 };
}

export const AuthorPreviewPage: React.FC = () => {
  const { lang, navigate } = useAcademy();
  const [activeTab, setActiveTab] = useState<'audit' | 'preview'>('audit');
  const [statusFilter, setStatusFilter] = useState<'all' | ContentQualityStatus>('all');
  const [tierFilter, setTierFilter] = useState<'all' | ContentTier>('all');
  const [draftJson, setDraftJson] = useState(() => JSON.stringify(SAMPLE_DRAFT_LESSON, null, 2));
  const [previewStep, setPreviewStep] = useState(0);
  const [previewCompleted, setPreviewCompleted] = useState<string[]>([]);
  const [previewReflection, setPreviewReflection] = useState('');
  const [previewReflectionSaved, setPreviewReflectionSaved] = useState(false);

  const bundleAudit = useMemo(() => {
    const issues = validateContentBundle({
      courses: COURSES,
      lessonsBySlug: LESSONS,
      questionsById: QUIZ_QUESTIONS,
      exercisesById: TERMINAL_EXERCISES,
      projects: PROJECTS,
    });
    return {
      issues,
      errors: issues.filter((i) => i.severity === 'error'),
      warnings: issues.filter((i) => i.severity === 'warning'),
    };
  }, []);

  const allLessons = useMemo(() => Object.values(LESSONS), []);
  const allQuestions = useMemo(() => Object.values(QUIZ_QUESTIONS), []);

  const filteredLessons = useMemo(
    () =>
      allLessons.filter((l) => {
        const st: ContentQualityStatus = l.qualityStatus ?? (l.verifiedSource ? 'approved' : 'draft');
        const tr: ContentTier = l.tier ?? 'core';
        if (statusFilter !== 'all' && st !== statusFilter) return false;
        if (tierFilter !== 'all' && tr !== tierFilter) return false;
        return true;
      }),
    [allLessons, statusFilter, tierFilter]
  );

  const parsedDraft = useMemo(() => {
    try {
      const obj = JSON.parse(draftJson) as Lesson;
      const issues = validateSingleLessonDraft(obj, {
        courses: COURSES,
        questionsById: QUIZ_QUESTIONS,
        exercisesById: TERMINAL_EXERCISES,
        projects: PROJECTS,
      });
      return { lesson: obj, parseError: null as string | null, errorLoc: null as { line: number; col: number } | null, issues };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
      return {
        lesson: null,
        parseError: msg,
        errorLoc: getJsonErrorLineCol(draftJson, msg),
        issues: [],
      };
    }
  }, [draftJson]);

  const draftErrors = parsedDraft.issues.filter((i) => i.severity === 'error');
  const draftWarnings = parsedDraft.issues.filter((i) => i.severity === 'warning');
  const blocksList = Array.isArray(parsedDraft.lesson?.blocks) ? parsedDraft.lesson.blocks : [];
  const safePreviewStep =
    blocksList.length > 0 ? Math.min(previewStep, blocksList.length - 1) : 0;

  return (
    <main className="mx-auto max-w-[1180px] space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="ltr-isolate rounded-md px-2 py-0.5 font-mono text-xs font-bold"
            style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-accent-text)' }}
          >
            Schema v2 • Author & Preview Studio
          </span>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'استوديو التأليف والتحقق والمعاينة الحية' : 'Content Audit & Live Lesson Preview Studio'}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'تدقيق تلقائي لجميع الدروس والأسئلة، ومحرر JSON لمعاينة أي درس جديد قبل إضافته للمستودع.'
              : 'Live validation audit across all lessons and checkpoints, plus an interactive JSON schema v2 draft previewer.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'ar' ? 'أدوات الاستوديو' : 'Author Studio tools'}
          className="inline-flex rounded-xl border p-1"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'audit'}
            onClick={() => setActiveTab('audit')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-xs font-semibold sm:text-sm"
            style={{
              backgroundColor: activeTab === 'audit' ? 'var(--color-surface-3)' : 'transparent',
              color: activeTab === 'audit' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
            }}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{lang === 'ar' ? 'تدقيق المحتوى' : 'Content Audit'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'preview'}
            onClick={() => setActiveTab('preview')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-xs font-semibold sm:text-sm"
            style={{
              backgroundColor: activeTab === 'preview' ? 'var(--color-surface-3)' : 'transparent',
              color: activeTab === 'preview' ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
            }}
          >
            <Eye className="h-4 w-4" />
            <span>{lang === 'ar' ? 'محرر ومعاينة JSON' : 'JSON Draft Preview'}</span>
          </button>
        </div>
      </div>

      {/* Explicit Local Preview Isolation Notice */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-2xl border p-4 text-xs sm:text-sm"
        style={{ backgroundColor: 'var(--color-info-bg)', borderColor: 'var(--color-border-strong)', color: 'var(--color-text-primary)' }}
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-info)' }} />
        <p>
          {lang === 'ar'
            ? 'معاينة محلية معزولة فقط: مسودة JSON تعمل داخل ذاكرة المتصفح ولا تعدّل الدروس المنشورة ولا تحفظ أو تنشر أي بيانات إلى خادم خارجي. لإضافة درس رسمي للمنهج، راجع docs/32-content-authoring-guide.md.'
            : 'Local browser preview only: Draft edits execute solely in browser memory, never mutate the published curriculum catalog, and are never uploaded to a server. See docs/32-content-authoring-guide.md to commit verified lessons.'}
        </p>
      </div>

      {/* Bundle Validation Summary Banner */}
      <section
        className="grid gap-3 rounded-2xl border p-4 sm:grid-cols-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
      >
        <div>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {lang === 'ar' ? 'أخطاء الحزمة' : 'Bundle Errors'}
          </span>
          <p
            className="mt-1 font-mono text-xl font-bold"
            style={{ color: bundleAudit.errors.length === 0 ? 'var(--color-success)' : 'var(--color-error)' }}
          >
            <span className="ltr-isolate inline-block">{bundleAudit.errors.length}</span>
          </p>
        </div>
        <div>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {lang === 'ar' ? 'تحذيرات' : 'Warnings'}
          </span>
          <p
            className="mt-1 font-mono text-xl font-bold"
            style={{ color: bundleAudit.warnings.length === 0 ? 'var(--color-success)' : 'var(--color-warning)' }}
          >
            <span className="ltr-isolate inline-block">{bundleAudit.warnings.length}</span>
          </p>
        </div>
        <div>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {lang === 'ar' ? 'الدروس المسجلة' : 'Lessons'}
          </span>
          <p className="mt-1 font-mono text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            <span className="ltr-isolate inline-block">{allLessons.length}</span>
          </p>
        </div>
        <div>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {lang === 'ar' ? 'بنك الأسئلة' : 'Checkpoints'}
          </span>
          <p className="mt-1 font-mono text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            <span className="ltr-isolate inline-block">{allQuestions.length}</span>
          </p>
        </div>
      </section>

      {activeTab === 'audit' ? (
        <section className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              <span>{lang === 'ar' ? 'الحالة:' : 'Status:'}</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | ContentQualityStatus)}
                className="min-h-[40px] rounded-xl border px-3 text-xs"
                style={{
                  backgroundColor: 'var(--color-surface-1)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <option value="all">{lang === 'ar' ? 'الكل' : 'All'}</option>
                <option value="approved">approved</option>
                <option value="published">published</option>
                <option value="in_review">in_review</option>
                <option value="draft">draft</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
              <span>{lang === 'ar' ? 'المستوى:' : 'Tier:'}</span>
              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value as 'all' | ContentTier)}
                className="min-h-[40px] rounded-xl border px-3 text-xs"
                style={{
                  backgroundColor: 'var(--color-surface-1)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <option value="all">{lang === 'ar' ? 'الكل' : 'All'}</option>
                <option value="core">core</option>
                <option value="practice">practice</option>
                <option value="enrichment">enrichment</option>
                <option value="reference">reference</option>
              </select>
            </label>
          </div>

          {/* Lessons Table */}
          <div
            className="overflow-x-auto rounded-2xl border"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <table className="w-full border-collapse text-start text-xs sm:text-sm">
              <thead>
                <tr className="border-b" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                  <th className="p-3.5 font-semibold">{lang === 'ar' ? 'الدرس' : 'Lesson'}</th>
                  <th className="p-3.5 font-semibold">Schema</th>
                  <th className="p-3.5 font-semibold">{lang === 'ar' ? 'الحالة' : 'Quality'}</th>
                  <th className="p-3.5 font-semibold">{lang === 'ar' ? 'الخطوات' : 'Blocks'}</th>
                  <th className="p-3.5 font-semibold">{lang === 'ar' ? 'المراجع' : 'Refs'}</th>
                  <th className="p-3.5 font-semibold">{lang === 'ar' ? 'معاينة' : 'Open'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredLessons.map((lesson) => {
                  const status = lesson.qualityStatus ?? (lesson.verifiedSource ? 'approved' : 'draft');
                  return (
                    <tr key={lesson.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--color-border)' }}>
                      <td className="p-3.5">
                        <div className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                          {lesson.title[lang]}
                        </div>
                        <div className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                          {lesson.courseCode} • {lesson.slug}
                        </div>
                      </td>
                      <td className="ltr-isolate p-3.5 font-mono">v{lesson.schemaVersion ?? 1}</td>
                      <td className="p-3.5">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: status === 'approved' || status === 'published' ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
                            color: status === 'approved' || status === 'published' ? 'var(--color-success)' : 'var(--color-warning)',
                          }}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="ltr-isolate p-3.5 font-mono">{lesson.blocks.length}</td>
                      <td className="ltr-isolate p-3.5 font-mono">{lesson.references?.length ?? 0}</td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/lesson/${lesson.slug}`)}
                          className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border px-3 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--color-surface-2)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-accent-text)',
                          }}
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>{lang === 'ar' ? 'فتح' : 'Open'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {bundleAudit.issues.length > 0 && (
            <div
              className="rounded-2xl border p-4 space-y-2"
              style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
            >
              <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'ملاحظات المدقق' : 'Validator Diagnostics'}
              </h2>
              <ul className="space-y-1 text-xs">
                {bundleAudit.issues.map((issue, i) => (
                  <li key={i} className="ltr-isolate font-mono" style={{ color: issue.severity === 'error' ? 'var(--color-error)' : 'var(--color-warning)' }}>
                    [{issue.severity.toUpperCase()}] {issue.code}: {issue.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ) : (
        <section className="grid gap-5 lg:grid-cols-12">
          {/* JSON Editor */}
          <div className="min-w-0 space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                <FileCode2 className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
                <span>{lang === 'ar' ? 'مخطط الدرس (JSON v2)' : 'Lesson JSON Schema v2'}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftJson(JSON.stringify(SAMPLE_DRAFT_LESSON, null, 2));
                  setPreviewStep(0);
                  setPreviewCompleted([]);
                  setPreviewReflection('');
                  setPreviewReflectionSaved(false);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{lang === 'ar' ? 'استعادة المثال' : 'Reset Sample'}</span>
              </button>
            </div>

            <label htmlFor="author-draft-json" className="sr-only">
              {lang === 'ar' ? 'محرر JSON لمسودة الدرس' : 'Draft lesson JSON editor'}
            </label>
            <textarea
              id="author-draft-json"
              rows={20}
              value={draftJson}
              onChange={(e) => setDraftJson(e.target.value)}
              spellCheck={false}
              className="ltr-isolate w-full rounded-2xl border p-3.5 font-mono text-xs leading-relaxed outline-none"
              style={{
                backgroundColor: '#090B10',
                borderColor: parsedDraft.parseError || draftErrors.length > 0 ? 'var(--color-error)' : 'var(--color-border)',
                color: '#E2E8F0',
              }}
            />

            {parsedDraft.parseError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border p-3 text-xs"
                style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-error)', color: 'var(--color-error)' }}
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="ltr-isolate font-mono space-y-0.5">
                  <p>{parsedDraft.parseError}</p>
                  {parsedDraft.errorLoc && (
                    <p className="text-[11px]">
                      Line {parsedDraft.errorLoc.line}, Column {parsedDraft.errorLoc.col}
                    </p>
                  )}
                </div>
              </div>
            ) : draftErrors.length > 0 ? (
              <div
                role="alert"
                className="space-y-1 rounded-xl border p-3 text-xs"
                style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-error)', color: 'var(--color-error)' }}
              >
                {draftErrors.map((err, i) => (
                  <p key={i} className="ltr-isolate font-mono">
                    [{err.severity.toUpperCase()}] {err.path ? `${err.path} • ` : ''}{err.code}: {err.message}
                  </p>
                ))}
              </div>
            ) : (
              <div
                role="status"
                className="space-y-1 rounded-xl border p-3 text-xs font-semibold"
                style={{ backgroundColor: 'var(--color-success-bg)', borderColor: 'var(--color-success)', color: 'var(--color-success)' }}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {lang === 'ar'
                      ? `المسودة صالحة ومتوافقة مع Schema v2 (0 أخطاء${draftWarnings.length > 0 ? `، ${draftWarnings.length} تحذير` : ''})`
                      : `Draft valid against Schema v2 (0 errors${draftWarnings.length > 0 ? `, ${draftWarnings.length} warning(s)` : ''})`}
                  </span>
                </div>
                {draftWarnings.map((w, i) => (
                  <p key={i} className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-warning)' }}>
                    [WARNING] {w.path ? `${w.path} • ` : ''}{w.code}: {w.message}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Live Rendered Preview */}
          <div className="min-w-0 space-y-4 lg:col-span-7">
            {parsedDraft.lesson && blocksList.length > 0 && draftErrors.length === 0 ? (
              <div
                className="rounded-2xl border p-4 sm:p-6"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--color-border)' }}>
                  <div>
                    <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                      {parsedDraft.lesson.title?.[lang] ?? parsedDraft.lesson.slug}
                    </h2>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      {parsedDraft.lesson.subtitle?.[lang] ?? ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {blocksList.map((blk, idx) => (
                      <button
                        key={blk.id ?? idx}
                        type="button"
                        onClick={() => setPreviewStep(idx)}
                        className="min-h-[44px] rounded-lg border px-3 text-xs font-semibold"
                        style={{
                          backgroundColor: idx === safePreviewStep ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                          borderColor: idx === safePreviewStep ? 'var(--color-cyan)' : 'var(--color-border)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {idx + 1}. {blk.type}
                      </button>
                    ))}
                  </div>
                </div>

                <LessonBlockRenderer
                  key={blocksList[safePreviewStep].id ?? `preview-${safePreviewStep}`}
                  lesson={parsedDraft.lesson}
                  block={blocksList[safePreviewStep]}
                  lang={lang}
                  isCompleted={previewCompleted.includes(blocksList[safePreviewStep].id)}
                  completedExercises={[]}
                  questionsById={QUIZ_QUESTIONS}
                  exercisesById={TERMINAL_EXERCISES}
                  reflectionText={previewReflection}
                  onReflectionChange={(text) => {
                    setPreviewReflection(text);
                    setPreviewReflectionSaved(false);
                  }}
                  onSaveReflection={() => setPreviewReflectionSaved(true)}
                  reflectionSaved={previewReflectionSaved}
                  onMarkBlockCompleted={(id) =>
                    setPreviewCompleted((prev) => (prev.includes(id) ? prev : [...prev, id]))
                  }
                  onMarkExerciseCompleted={() => {}}
                  onNavigate={navigate}
                />

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-4" style={{ borderColor: 'var(--color-border)' }}>
                  <button
                    type="button"
                    disabled={safePreviewStep === 0}
                    onClick={() => setPreviewStep(Math.max(0, safePreviewStep - 1))}
                    className="min-h-[44px] rounded-full border px-4 text-xs font-semibold disabled:opacity-40"
                    style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                  >
                    {lang === 'ar' ? 'السابق' : 'Previous'}
                  </button>
                  <button
                    type="button"
                    disabled={safePreviewStep >= blocksList.length - 1}
                    onClick={() => setPreviewStep(Math.min(blocksList.length - 1, safePreviewStep + 1))}
                    className="min-h-[44px] rounded-full px-5 text-xs font-bold disabled:opacity-40"
                    style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
                  >
                    {lang === 'ar' ? 'التالي' : 'Next Block'}
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="rounded-2xl border p-8 text-center text-sm"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
              >
                {lang === 'ar'
                  ? 'أصلح صيغة JSON أو أخطاء المخطط في المحرر لعرض المعاينة الحية للدرس.'
                  : 'Fix JSON syntax or schema errors in the editor to render the live lesson preview.'}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
};
