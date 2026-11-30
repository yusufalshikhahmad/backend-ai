import React, { useState } from 'react';
import {
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Terminal,
  ShieldCheck,
  Target,
  HelpCircle,
  ExternalLink,
  SearchCheck,
  XCircle,
  Loader2,
  Bot,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';
import { LESSONS, PROJECTS } from '../data/lessonsAndProjects';
import { NotFoundState } from '../components/NotFoundState';
import { OsTrackSwitcher } from '../components/OsTrackSwitcher';
import { evaluateProjectReadiness } from '../engine/projectEvidence';
import { resolveProjectForOs } from '../engine/osContentResolver';
import type { GitHubVerificationReport } from '../engine/githubVerifier';

export const ProjectsPage: React.FC<{ selectedSlug?: string }> = ({ selectedSlug }) => {
  const { lang, navigate, learner, osProfile, updateProjectProgress } = useAcademy();
  const { getIdToken, projectReports, cacheProjectReport } = useAuth();
  const { openAssistantDrawer } = useAssistant();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const rawProject = selectedSlug ? PROJECTS.find((p) => p.slug === selectedSlug) : undefined;
  const project = rawProject ? resolveProjectForOs(rawProject, osProfile) : undefined;
  const [savedMode, setSavedMode] = useState<'none' | 'draft' | 'evidence_ready'>('none');
  const [verifyingRepo, setVerifyingRepo] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [localReport, setLocalReport] = useState<GitHubVerificationReport | null>(null);

  if (selectedSlug && (!project || !rawProject)) {
    return (
      <NotFoundState
        lang={lang}
        titleAr="المشروع المطلوب غير موجود"
        titleEn="Project Not Found"
        descriptionAr={`لا يوجد مشروع بالمعرّف "${selectedSlug}" في هذه النسخة.`}
        descriptionEn={`No project workspace matching "${selectedSlug}" was found.`}
        primaryCtaPath="/projects"
        primaryCtaAr="استعرض المشاريع المتاحة"
        primaryCtaEn="View Available Projects"
      />
    );
  }

  if (project && rawProject) {
    const progress = learner.projects[project.slug] ?? {
      completedMilestones: [],
      completedDeliverables: [],
      artifactUrl: '',
      reflectionNote: '',
    };

    const readiness = evaluateProjectReadiness(rawProject, learner, LESSONS);

    const toggleDeliverable = (key: string) => {
      setSavedMode('none');
      updateProjectProgress(project.slug, (prev) => {
        const exists = prev.completedDeliverables.includes(key);
        const nextDeliverables = exists
          ? prev.completedDeliverables.filter((x) => x !== key)
          : [...prev.completedDeliverables, key];

        const completedMilestones = project.milestones
          .filter((ms) =>
            ms.deliverables.every((_, idx) => nextDeliverables.includes(`${ms.id}-${idx}`))
          )
          .map((ms) => ms.id);

        return {
          ...prev,
          completedDeliverables: nextDeliverables,
          completedMilestones,
          submittedAt: undefined,
        };
      });
    };

    const handleSave = () => {
      const completedMilestones = readiness.milestones
        .filter((m) => m.isEvidenceMet)
        .map((m) => m.id);

      updateProjectProgress(project.slug, (prev) => ({
        ...prev,
        completedMilestones,
        submittedAt: readiness.isEvidenceReady ? Date.now() : undefined,
      }));
      setSavedMode(readiness.isEvidenceReady ? 'evidence_ready' : 'draft');
    };

    const activeReport =
      localReport ?? (projectReports[project.slug] as GitHubVerificationReport | undefined) ?? null;

    const handleVerifyGitHubRepo = async () => {
      setVerifyError(null);
      setVerifyingRepo(true);
      try {
        const token = await getIdToken();
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await fetch('/api/v1/projects/verify-github', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            repoUrl: progress.artifactUrl,
            projectSlug: project.slug,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          report?: GitHubVerificationReport;
          message?: { ar: string; en: string };
          error?: string;
        };

        if (!res.ok || !data.ok || !data.report) {
          setLocalReport(null);
          setVerifyError(
            data.message?.[lang] ??
              (lang === 'ar'
                ? 'تعذّر فحص المستودع. تأكد أن الرابط عام ويبدأ بـ https://github.com/'
                : 'Could not verify repository. Ensure it is a public https://github.com/ URL.')
          );
          return;
        }

        setLocalReport(data.report);
        cacheProjectReport(project.slug, data.report);
      } catch {
        setVerifyError(
          lang === 'ar'
            ? 'تعذّر الاتصال بخدمة التحقق من المستودعات حالياً.'
            : 'Unable to reach repository verification service right now.'
        );
      } finally {
        setVerifyingRepo(false);
      }
    };

    return (
      <main className="mx-auto max-w-[980px] space-y-6 px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="text-sm font-semibold underline"
          style={{ color: 'var(--color-accent-text)' }}
        >
          {lang === 'ar' ? '← العودة إلى المشاريع' : '← Back to Projects'}
        </button>

        <section
          className="rounded-2xl border p-6"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
        >
          {/* Zero-Pill Metadata + OS Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                {project.courseCode}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <span
                className="inline-flex items-center gap-1 font-semibold"
                style={{
                  color:
                    readiness.status === 'evidence_ready'
                      ? 'var(--color-success)'
                      : readiness.status === 'in_progress'
                        ? 'var(--color-info)'
                        : 'var(--color-text-secondary)',
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {readiness.status === 'evidence_ready'
                  ? lang === 'ar'
                    ? 'الأدلة مكتملة — جاهز للمراجعة'
                    : 'Evidence Verified — Ready'
                  : readiness.status === 'in_progress'
                    ? lang === 'ar'
                      ? 'قيد التنفيذ (أدلة جزئية)'
                      : 'In Progress (Partial Evidence)'
                    : lang === 'ar'
                      ? 'لم يبدأ بعد'
                      : 'Not Started'}
              </span>
              {!project.verifiedSource && (
                <>
                  <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--color-warning)' }}>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {lang === 'ar' ? 'مسودة مشروع' : 'Draft project brief'}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {project.courseCode === 'AIB-100' && <OsTrackSwitcher compact />}
              <button
                type="button"
                data-testid="project-ask-ai-btn"
                onClick={() => openAssistantDrawer({ mode: 'project_coach' })}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor: 'var(--color-action-primary)',
                  color: 'var(--color-accent-text)',
                }}
              >
                <Bot className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {lang === 'ar' ? (
                    <>
                      مدرب المشروع (<span className="ltr-isolate">404 Found AI</span>)
                    </>
                  ) : (
                    'Project Coach (404 Found AI)'
                  )}
                </span>
              </button>
            </div>
          </div>

          <h1 className="mt-4 text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {project.title[lang]}
          </h1>
          <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--color-text-secondary)' }}>
            {project.summary[lang]}
          </p>

          {(project.scenario || project.expectedOutcome) && (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {project.scenario && (
                <div
                  className="min-w-0 rounded-xl border p-4"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                >
                  <h2 className="text-xs font-bold" style={{ color: 'var(--color-accent-text)' }}>
                    {lang === 'ar' ? 'السيناريو الهندسي الواقعي' : 'Engineering Scenario'}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    {project.scenario[lang]}
                  </p>
                </div>
              )}
              {project.expectedOutcome && (
                <div
                  className="min-w-0 rounded-xl border p-4"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                >
                  <h2 className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--color-success)' }}>
                    <Target className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'النتيجة النهائية المتوقعة' : 'Expected Deliverable Outcome'}</span>
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    {project.expectedOutcome[lang]}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Automated Evidence Readiness Tracker */}
          <div
            className="mt-5 rounded-xl border p-4"
            style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'حالة التحقق من أدلة المشروع' : 'Project Completion Evidence Tracker'}
              </h2>
              <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                {readiness.completedMilestonesCount}/{readiness.totalMilestonesCount}{' '}
                {lang === 'ar' ? 'محطات مستوفاة' : 'milestones verified'}
              </span>
            </div>
            <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'لا يُعدّ المشروع مكتملاً بمجرد فتح هذه الصفحة — يجب إتمام التمارين المرتبطة، الدروس، قائمة التسليمات، رابط المستودع، وملاحظة التأمل.'
                : 'Opening this page never marks the project complete. All linked lessons, lab exercises, deliverables, artifact URL, and reflection note must be satisfied.'}
            </p>
            <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
              {readiness.totalLessonsCount > 0 && (
                <div className="rounded-lg border px-3 py-2" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'الدروس المرتبطة' : 'Linked Lessons'}</span>
                  <p className="ltr-isolate mt-0.5 font-mono font-bold tabular-nums" style={{ color: readiness.completedLessonsCount === readiness.totalLessonsCount ? 'var(--color-success)' : 'var(--color-text-primary)' }}>
                    {readiness.completedLessonsCount} / {readiness.totalLessonsCount}
                  </p>
                </div>
              )}
              {readiness.totalExercisesCount > 0 && (
                <div className="rounded-lg border px-3 py-2" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'تمارين الطرفية' : 'Terminal Exercises'}</span>
                  <p className="ltr-isolate mt-0.5 font-mono font-bold tabular-nums" style={{ color: readiness.completedExercisesCount === readiness.totalExercisesCount ? 'var(--color-success)' : 'var(--color-text-primary)' }}>
                    {readiness.completedExercisesCount} / {readiness.totalExercisesCount}
                  </p>
                </div>
              )}
              <div className="rounded-lg border px-3 py-2" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'قائمة التسليمات' : 'Deliverables'}</span>
                <p className="ltr-isolate mt-0.5 font-mono font-bold tabular-nums" style={{ color: readiness.completedDeliverablesCount === readiness.totalDeliverablesCount ? 'var(--color-success)' : 'var(--color-text-primary)' }}>
                  {readiness.completedDeliverablesCount} / {readiness.totalDeliverablesCount}
                </p>
              </div>
              <div className="rounded-lg border px-3 py-2" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'الرابط والتوثيق' : 'Artifact & Notes'}</span>
                <p className="mt-0.5 font-semibold" style={{ color: readiness.hasValidArtifactUrl && readiness.hasReflectionNote ? 'var(--color-success)' : 'var(--color-warning)' }}>
                  {readiness.hasValidArtifactUrl && readiness.hasReflectionNote
                    ? lang === 'ar'
                      ? 'جاهز'
                      : 'Ready'
                    : lang === 'ar'
                      ? 'ناقص'
                      : 'Incomplete'}
                </p>
              </div>
            </div>
          </div>

          {/* Milestones & Deliverables */}
          <div className="mt-6 space-y-4">
            <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'محطات التسليم ومعايير القبول' : 'Milestones, Acceptance Criteria & Deliverables'}
            </h2>
            {project.milestones.map((ms, msIdx) => {
              const msStatus = readiness.milestones[msIdx];
              const primaryExerciseId = ms.linkedExerciseIds?.[0];
              return (
                <div
                  key={ms.id}
                  className="rounded-xl border p-4"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: msStatus?.isEvidenceMet ? 'var(--color-success)' : 'var(--color-border)',
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                        {ms.title[lang]}
                      </h3>
                      <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {ms.description[lang]}
                      </p>
                    </div>
                    <span
                      className="text-xs font-semibold"
                      style={{
                        color: msStatus?.isEvidenceMet ? 'var(--color-success)' : 'var(--color-text-muted)',
                      }}
                    >
                      {msStatus?.isEvidenceMet
                        ? lang === 'ar'
                          ? 'الأدلة مكتملة'
                          : 'Evidence Met'
                        : lang === 'ar'
                          ? 'بانتظار الأدلة'
                          : 'Evidence Pending'}
                    </span>
                  </div>

                  {(ms.linkedLessonSlug || primaryExerciseId) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      {ms.linkedLessonSlug && (
                        <button
                          type="button"
                          onClick={() => navigate(`/lesson/${ms.linkedLessonSlug}`)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 font-semibold whitespace-nowrap"
                          style={{
                            backgroundColor: 'var(--color-surface-1)',
                            borderColor: msStatus?.lessonCompleted ? 'var(--color-success)' : 'var(--color-border-strong)',
                            color: msStatus?.lessonCompleted ? 'var(--color-success)' : 'var(--color-accent-text)',
                          }}
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>
                            {msStatus?.lessonCompleted
                              ? lang === 'ar'
                                ? 'الدرس مكتمل'
                                : 'Lesson Complete'
                              : lang === 'ar'
                                ? 'افتح الدرس المرتبط'
                                : 'Open Linked Lesson'}
                          </span>
                        </button>
                      )}
                      {primaryExerciseId && (
                        <button
                          type="button"
                          onClick={() => navigate(`/lab/linux-aib100?ex=${primaryExerciseId}`)}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 font-semibold whitespace-nowrap"
                          style={{
                            backgroundColor: 'var(--color-surface-1)',
                            borderColor:
                              msStatus && msStatus.completedExercisesCount === msStatus.totalExercisesCount
                                ? 'var(--color-success)'
                                : 'var(--color-border-strong)',
                            color:
                              msStatus && msStatus.completedExercisesCount === msStatus.totalExercisesCount
                                ? 'var(--color-success)'
                                : 'var(--color-text-primary)',
                          }}
                        >
                          <Terminal className="h-3.5 w-3.5" />
                          <span className="tabular-nums">
                            {lang === 'ar'
                              ? `تمرين الطرفية (${msStatus?.completedExercisesCount ?? 0}/${msStatus?.totalExercisesCount ?? 0})`
                              : `Lab Exercise (${msStatus?.completedExercisesCount ?? 0}/${msStatus?.totalExercisesCount ?? 0})`}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {ms.acceptanceCriteria && ms.acceptanceCriteria.length > 0 && (
                    <div className="mt-3 rounded-lg border px-3 py-2.5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
                      <p className="text-[11px] font-bold" style={{ color: 'var(--color-text-muted)' }}>
                        {lang === 'ar' ? 'معايير القبول الهندسية:' : 'Acceptance Criteria:'}
                      </p>
                      <ul className="mt-1 space-y-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {ms.acceptanceCriteria.map((ac, acIdx) => (
                          <li key={acIdx}>· {ac[lang]}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-3 space-y-2">
                    {ms.deliverables.map((deliv, i) => {
                      const key = `${ms.id}-${i}`;
                      const checked = progress.completedDeliverables.includes(key);
                      return (
                        <label key={key} className="flex cursor-pointer items-start gap-2.5 text-xs sm:text-sm">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDeliverable(key)}
                            className="mt-1 h-4 w-4"
                          />
                          <span style={{ color: checked ? 'var(--color-success)' : 'var(--color-text-primary)' }}>
                            {deliv[lang]}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rubric */}
          <div className="mt-6 rounded-xl border p-4" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'معايير التقييم (Rubric)' : 'Evaluation Rubric'}
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {project.rubric.map((r, idx) => (
                <li key={idx}>· {r[lang]}</li>
              ))}
            </ul>
          </div>

          {project.reflectionQuestions && project.reflectionQuestions.length > 0 && (
            <div className="mt-4 rounded-xl border p-4" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <h2 className="flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                <HelpCircle className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
                <span>{lang === 'ar' ? 'أسئلة التأمل قبل التسليم' : 'Pre-Submission Reflection Prompts'}</span>
              </h2>
              <ul className="mt-2 space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {project.reflectionQuestions.map((rq, idx) => (
                  <li key={idx}>· {rq[lang]}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Submission & Automated GitHub Rubric Verifier */}
          <div className="mt-6 space-y-4 border-t pt-5" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar' ? 'توثيق التسليم والفحص الآلي لمستودع GitHub' : 'Project Submission & Automated GitHub Rubric Verifier'}
              </h2>
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar'
                  ? 'فحص بنيوي وأمني ساكن (بدون تنفيذ شيفرة)'
                  : 'Static structure & hygiene scan (zero code execution)'}
              </span>
            </div>
            <div>
              <label htmlFor="project-artifact-url" className="mb-1 block text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar'
                  ? 'رابط المستودع أو المستند (مستودع GitHub عام: https://github.com/owner/repo)'
                  : 'Repository or artifact URL (public GitHub: https://github.com/owner/repo)'}
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="project-artifact-url"
                  type="url"
                  value={progress.artifactUrl}
                  onChange={(e) => {
                    setSavedMode('none');
                    setVerifyError(null);
                    updateProjectProgress(project.slug, (prev) => ({
                      ...prev,
                      artifactUrl: e.target.value,
                      submittedAt: undefined,
                    }));
                  }}
                  placeholder="https://github.com/username/aib-100-service"
                  className="ltr-isolate flex-1 rounded-xl border px-3.5 py-2.5 font-mono text-xs sm:text-sm"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                />
                <button
                  type="button"
                  data-testid="verify-github-repo-btn"
                  disabled={verifyingRepo || !progress.artifactUrl.trim()}
                  onClick={() => void handleVerifyGitHubRepo()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-xs font-bold whitespace-nowrap disabled:opacity-50 sm:text-sm"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-accent-text)',
                  }}
                >
                  {verifyingRepo ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <SearchCheck className="h-4 w-4" />
                  )}
                  <span>
                    {verifyingRepo
                      ? lang === 'ar'
                        ? 'جارٍ فحص المستودع...'
                        : 'Scanning Repo...'
                      : lang === 'ar'
                        ? 'فحص المستودع تلقائياً'
                        : 'Verify GitHub Repo'}
                  </span>
                </button>
              </div>
              {verifyError && (
                <p
                  role="alert"
                  data-testid="github-verifier-error"
                  className="mt-2 text-xs font-semibold"
                  style={{ color: 'var(--color-error)' }}
                >
                  {verifyError}
                </p>
              )}
            </div>

            {activeReport && (
              <div
                data-testid="github-verifier-report"
                className="rounded-xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor:
                    activeReport.verdict === 'security_alert'
                      ? 'var(--color-error)'
                      : activeReport.verdict === 'pass'
                        ? 'var(--color-success)'
                        : 'var(--color-warning)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <a
                        href={activeReport.canonicalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ltr-isolate inline-flex items-center gap-1 font-mono font-bold underline"
                        style={{ color: 'var(--color-accent-text)' }}
                      >
                        <span>{activeReport.owner}/{activeReport.repo}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
                      <span className="ltr-isolate font-mono" style={{ color: 'var(--color-text-muted)' }}>
                        branch: {activeReport.defaultBranch} · {activeReport.totalFilesScanned} files
                      </span>
                    </div>
                    <p
                      className="mt-1 text-xs font-bold sm:text-sm"
                      style={{
                        color:
                          activeReport.verdict === 'security_alert'
                            ? 'var(--color-error)'
                            : activeReport.verdict === 'pass'
                              ? 'var(--color-success)'
                              : 'var(--color-warning)',
                      }}
                    >
                      {activeReport.verdict === 'security_alert'
                        ? lang === 'ar'
                          ? 'تنبيه أمني حرج: توجد ملفات أسرار مرفوعة في المستودع'
                          : 'Critical Security Alert: Secret files detected in Git tree'
                        : activeReport.verdict === 'pass'
                          ? lang === 'ar'
                            ? 'اجتياز معايير النظافة الهندسية للمستودع'
                            : 'Repository Passed Engineering Hygiene Checks'
                          : lang === 'ar'
                            ? 'المستودع يحتاج استكمال بعض معايير البنية قبل التسليم'
                            : 'Repository needs a few structural improvements before submission'}
                    </p>
                  </div>
                  <span
                    className="ltr-isolate font-mono text-sm font-bold tabular-nums"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    {activeReport.passedCount}/{activeReport.totalChecks} ({activeReport.scorePercent}%)
                  </span>
                </div>

                <ul className="space-y-2">
                  {activeReport.checks.map((check) => (
                    <li
                      key={check.id}
                      className="rounded-lg border px-3 py-2.5 text-xs"
                      style={{
                        backgroundColor: 'var(--color-surface-1)',
                        borderColor: 'var(--color-border)',
                      }}
                    >
                      <div className="flex items-start gap-2">
                        {check.passed ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-success)' }} />
                        ) : (
                          <XCircle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            style={{ color: check.severity === 'critical' ? 'var(--color-error)' : 'var(--color-warning)' }}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                            {check.label[lang]}
                          </p>
                          <p className="mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                            {check.detail[lang]}
                          </p>
                          {check.evidenceLinks.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-2">
                              {check.evidenceLinks.map((ev) => (
                                <a
                                  key={ev.path}
                                  href={ev.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="ltr-isolate inline-flex items-center gap-1 font-mono text-[11px] underline"
                                  style={{ color: 'var(--color-accent-text)' }}
                                >
                                  <span>{ev.path}</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <label htmlFor="project-reflection-note" className="mb-1 block text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'ملخص Runbook وملاحظات التنفيذ (15 حرفاً على الأقل)' : 'Runbook summary & troubleshooting notes (at least 15 characters)'}
              </label>
              <textarea
                id="project-reflection-note"
                rows={3}
                value={progress.reflectionNote}
                onChange={(e) => {
                  setSavedMode('none');
                  updateProjectProgress(project.slug, (prev) => ({
                    ...prev,
                    reflectionNote: e.target.value,
                    submittedAt: undefined,
                  }));
                }}
                placeholder={lang === 'ar' ? 'ملاحظات التنفيذ، أسباب فشل الخدمة التي أصلحتها، أو ما تعلمته...' : 'Implementation notes, startup faults resolved, or lessons learned...'}
                className="w-full rounded-xl border p-3.5 text-sm"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 text-sm font-bold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--color-action-primary)',
                  color: 'var(--color-action-primary-fg)',
                }}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {readiness.isEvidenceReady
                    ? lang === 'ar'
                      ? 'حفظ وإكمال أدلة المشروع'
                      : 'Save Verified Project Evidence'
                    : lang === 'ar'
                      ? 'حفظ المسودة محلياً'
                      : 'Save Draft Locally'}
                </span>
              </button>
              {savedMode === 'evidence_ready' && (
                <span role="status" className="text-xs font-semibold" style={{ color: 'var(--color-success)' }}>
                  {lang === 'ar'
                    ? 'تم حفظ أدلة المشروع المكتملة محلياً (جاهز لمراجعة المدرس).'
                    : 'Complete project evidence saved locally (ready for instructor review).'}
                </span>
              )}
              {savedMode === 'draft' && (
                <span role="status" className="text-xs font-semibold" style={{ color: 'var(--color-warning)' }}>
                  {lang === 'ar'
                    ? 'تم حفظ المسودة محلياً — ما زالت هناك أدلة ناقصة قبل اعتبار المشروع مكتملاً.'
                    : 'Draft saved locally — some required lessons, exercises, deliverables, or artifact fields are still incomplete.'}
                </span>
              )}
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1100px] space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
          {lang === 'ar' ? 'مساحات المشاريع الهندسية' : 'Engineering Project Workspaces'}
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {lang === 'ar'
            ? 'حوّل المفاهيم إلى أنظمة منظّمة مع محطات تسليم وأدلة تحقق ومعايير تقييم واضحة.'
            : 'Turn concepts into structured services with milestone deliverables, verification evidence, and rubrics.'}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {PROJECTS.map((rawP) => {
          const p = resolveProjectForOs(rawP, osProfile);
          const readiness = evaluateProjectReadiness(rawP, learner, LESSONS);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => navigate(`/projects/${p.slug}`)}
              className="flex min-w-0 flex-col justify-between rounded-2xl border p-5 text-start transition-colors hover:opacity-95 sm:p-6"
              style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                    {p.courseCode}
                  </span>
                  <span className="tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                    {readiness.completedDeliverablesCount}/{readiness.totalDeliverablesCount}{' '}
                    {lang === 'ar' ? 'تسليمات' : 'deliverables'}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <FolderKanban className="h-5 w-5 shrink-0" style={{ color: 'var(--color-accent-text)' }} />
                  <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {p.title[lang]}
                  </h2>
                </div>
                <p className="mt-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {p.summary[lang]}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                  <span>{lang === 'ar' ? 'فتح مساحة المشروع' : 'Open Workspace'}</span>
                  <ArrowIcon className="h-4 w-4" />
                </div>
                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{
                    color: readiness.status === 'evidence_ready' ? 'var(--color-success)' : 'var(--color-text-muted)',
                  }}
                >
                  {readiness.completedMilestonesCount}/{readiness.totalMilestonesCount}{' '}
                  {lang === 'ar' ? 'محطات' : 'milestones'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
};
