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
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { LESSONS, PROJECTS } from '../data/lessonsAndProjects';
import { NotFoundState } from '../components/NotFoundState';
import { evaluateProjectReadiness } from '../engine/projectEvidence';

export const ProjectsPage: React.FC<{ selectedSlug?: string }> = ({ selectedSlug }) => {
  const { lang, navigate, learner, updateProjectProgress } = useAcademy();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const project = selectedSlug ? PROJECTS.find((p) => p.slug === selectedSlug) : undefined;
  const [savedMode, setSavedMode] = useState<'none' | 'draft' | 'evidence_ready'>('none');

  if (selectedSlug && !project) {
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

  if (project) {
    const progress = learner.projects[project.slug] ?? {
      completedMilestones: [],
      completedDeliverables: [],
      artifactUrl: '',
      reflectionNote: '',
    };

    const readiness = evaluateProjectReadiness(project, learner, LESSONS);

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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="ltr-isolate rounded-lg px-2.5 py-1 font-mono text-xs font-bold"
                style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-accent-text)' }}
              >
                {project.courseCode}
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor:
                    readiness.status === 'evidence_ready'
                      ? 'var(--color-success-bg)'
                      : readiness.status === 'in_progress'
                        ? 'var(--color-info-bg)'
                        : 'var(--color-surface-3)',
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
            </div>

            {!project.verifiedSource && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs"
                style={{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning)' }}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                {lang === 'ar' ? 'مسودة مشروع (بانتظار مراجعة PDF المنهج)' : 'Draft project brief (pending source PDF)'}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {project.title[lang]}
          </h1>
          <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--color-text-secondary)' }}>
            {project.summary[lang]}
          </p>

          {/* Engineering Scenario & Expected Outcome */}
          {(project.scenario || project.expectedOutcome) && (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {project.scenario && (
                <div
                  className="min-w-0 rounded-xl border p-4"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                >
                  <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-accent-text)' }}>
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
                  <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-success)' }}>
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
              <span className="ltr-isolate font-mono text-xs" style={{ color: 'var(--color-text-muted)' }}>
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
                  <p className="ltr-isolate mt-0.5 font-mono font-bold" style={{ color: readiness.completedLessonsCount === readiness.totalLessonsCount ? 'var(--color-success)' : 'var(--color-text-primary)' }}>
                    {readiness.completedLessonsCount} / {readiness.totalLessonsCount}
                  </p>
                </div>
              )}
              {readiness.totalExercisesCount > 0 && (
                <div className="rounded-lg border px-3 py-2" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'تمارين الطرفية' : 'Terminal Exercises'}</span>
                  <p className="ltr-isolate mt-0.5 font-mono font-bold" style={{ color: readiness.completedExercisesCount === readiness.totalExercisesCount ? 'var(--color-success)' : 'var(--color-text-primary)' }}>
                    {readiness.completedExercisesCount} / {readiness.totalExercisesCount}
                  </p>
                </div>
              )}
              <div className="rounded-lg border px-3 py-2" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'قائمة التسليمات' : 'Deliverables'}</span>
                <p className="ltr-isolate mt-0.5 font-mono font-bold" style={{ color: readiness.completedDeliverablesCount === readiness.totalDeliverablesCount ? 'var(--color-success)' : 'var(--color-text-primary)' }}>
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
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: msStatus?.isEvidenceMet ? 'var(--color-success-bg)' : 'var(--color-surface-3)',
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

                  {/* Linked Lesson / Exercise Action Pills */}
                  {(ms.linkedLessonSlug || primaryExerciseId) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      {ms.linkedLessonSlug && (
                        <button
                          type="button"
                          onClick={() => navigate(`/lesson/${ms.linkedLessonSlug}`)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 font-semibold"
                          style={{
                            backgroundColor: 'var(--color-surface-1)',
                            borderColor: msStatus?.lessonCompleted ? 'var(--color-success)' : 'var(--color-border)',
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
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 font-semibold"
                          style={{
                            backgroundColor: 'var(--color-surface-1)',
                            borderColor:
                              msStatus && msStatus.completedExercisesCount === msStatus.totalExercisesCount
                                ? 'var(--color-success)'
                                : 'var(--color-border)',
                            color:
                              msStatus && msStatus.completedExercisesCount === msStatus.totalExercisesCount
                                ? 'var(--color-success)'
                                : 'var(--color-text-primary)',
                          }}
                        >
                          <Terminal className="h-3.5 w-3.5" />
                          <span>
                            {lang === 'ar'
                              ? `تمرين الطرفية (${msStatus?.completedExercisesCount ?? 0}/${msStatus?.totalExercisesCount ?? 0})`
                              : `Lab Exercise (${msStatus?.completedExercisesCount ?? 0}/${msStatus?.totalExercisesCount ?? 0})`}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Acceptance Criteria */}
                  {ms.acceptanceCriteria && ms.acceptanceCriteria.length > 0 && (
                    <div className="mt-3 rounded-lg border px-3 py-2.5" style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}>
                      <p className="text-[11px] font-bold" style={{ color: 'var(--color-text-muted)' }}>
                        {lang === 'ar' ? 'معايير القبول الهندسية:' : 'Acceptance Criteria:'}
                      </p>
                      <ul className="mt-1 space-y-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {ms.acceptanceCriteria.map((ac, acIdx) => (
                          <li key={acIdx}>• {ac[lang]}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Interactive Deliverable Checklist */}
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
                <li key={idx}>• {r[lang]}</li>
              ))}
            </ul>
          </div>

          {/* Reflection Prompts */}
          {project.reflectionQuestions && project.reflectionQuestions.length > 0 && (
            <div className="mt-4 rounded-xl border p-4" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
              <h2 className="flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                <HelpCircle className="h-4 w-4" style={{ color: 'var(--color-cyan)' }} />
                <span>{lang === 'ar' ? 'أسئلة التأمل قبل التسليم' : 'Pre-Submission Reflection Prompts'}</span>
              </h2>
              <ul className="mt-2 space-y-1.5 text-xs sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {project.reflectionQuestions.map((rq, idx) => (
                  <li key={idx}>• {rq[lang]}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Local Prototype Submission */}
          <div className="mt-6 space-y-3 border-t pt-5" style={{ borderColor: 'var(--color-border)' }}>
            <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? 'توثيق التسليم (حفظ محلي تجريبي فقط)' : 'Local Prototype Submission (Browser Storage Only)'}
            </h2>
            <div>
              <label htmlFor="project-artifact-url" className="mb-1 block text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {lang === 'ar' ? 'رابط المستودع أو المستند (يجب أن يبدأ بـ https:// أو http://)' : 'Repository or artifact URL (must start with https:// or http://)'}
              </label>
              <input
                id="project-artifact-url"
                type="url"
                value={progress.artifactUrl}
                onChange={(e) => {
                  setSavedMode('none');
                  updateProjectProgress(project.slug, (prev) => ({
                    ...prev,
                    artifactUrl: e.target.value,
                    submittedAt: undefined,
                  }));
                }}
                placeholder="https://github.com/username/aib-100-service"
                className="ltr-isolate w-full rounded-xl border px-3.5 py-2.5 font-mono text-xs sm:text-sm"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              />
            </div>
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
                className="brand-gradient-bg inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-bold text-[#07111D]"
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
        {PROJECTS.map((p) => {
          const readiness = evaluateProjectReadiness(p, learner, LESSONS);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => navigate(`/projects/${p.slug}`)}
              className="flex min-w-0 flex-col justify-between rounded-2xl border p-5 sm:p-6 text-start transition-colors hover:opacity-95"
              style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="ltr-isolate rounded-lg px-2.5 py-1 font-mono text-xs font-bold"
                    style={{ backgroundColor: 'var(--color-surface-3)', color: 'var(--color-accent-text)' }}
                  >
                    {p.courseCode}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                    {readiness.completedDeliverablesCount}/{readiness.totalDeliverablesCount}{' '}
                    {lang === 'ar' ? 'تسليمات' : 'deliverables'}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <FolderKanban className="h-5 w-5 shrink-0" style={{ color: 'var(--color-violet)' }} />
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
                  className="text-xs font-semibold"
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
