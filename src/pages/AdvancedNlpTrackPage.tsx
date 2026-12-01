import React, { useMemo } from 'react';
import {
  Languages,
  BookOpen,
  FlaskConical,
  FolderKanban,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  Bot,
  ShieldCheck,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { useAssistant } from '../context/AssistantContext';
import { COURSES } from '../data/curriculum';
import { LESSONS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { evaluateAllCourses } from '../state/learnerStore';
import { getLessonMasterySummary, getSpecializationCourses } from '../engine/masteryEngine';
import { StatusBadge } from '../components/StatusBadge';

export const AdvancedNlpTrackPage: React.FC = () => {
  const { lang, navigate, learner } = useAcademy();
  const { openAssistantDrawer } = useAssistant();

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const nlpCourses = useMemo(() => getSpecializationCourses(COURSES, 'advanced_nlp'), []);
  const evaluations = useMemo(() => evaluateAllCourses(learner), [learner]);

  const aib120Status = evaluations['AIB-120']?.status ?? 'not_started';
  const aib203Status = evaluations['AIB-203']?.status ?? 'not_started';
  const prereqsReady =
    (aib120Status === 'practiced' || aib120Status === 'mastered') &&
    (aib203Status === 'practiced' || aib203Status === 'mastered');

  const completedNlpLessons = useMemo(() => {
    let done = 0;
    for (const c of nlpCourses) {
      for (const m of c.modules) {
        if (!m.lessonSlug) continue;
        const lesson = LESSONS[m.lessonSlug];
        if (!lesson) continue;
        const mastery = getLessonMasterySummary(lesson, learner, QUIZ_QUESTIONS);
        if (mastery.level === 'completed' || mastery.level === 'mastered') {
          done += 1;
        }
      }
    }
    return done;
  }, [nlpCourses, learner]);

  return (
    <main
      className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6"
      data-testid="advanced-nlp-track-page"
    >
      {/* Breadcrumb Back */}
      <button
        type="button"
        onClick={() => navigate('/learn')}
        className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold"
        style={{ color: 'var(--color-accent-text)' }}
      >
        <span>{lang === 'ar' ? '← العودة إلى خريطة المنهج الكاملة' : '← Back to Full Curriculum Map'}</span>
      </button>

      {/* Hero Header */}
      <section
        className="rounded-2xl border p-6"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                TRACK-NLP-AR
              </span>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <span style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? 'مسار تخصصي متقدم — 6 وحدات منشورة + مختبر + مشروع تخرج' : 'Advanced Specialization — 6 Published Modules + Studio Lab + Capstone'}
              </span>
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? (
                <>
                  تخصص معالجة اللغة المتقدمة وذكاء اللغة العربية —{' '}
                  <span className="ltr-isolate">Advanced NLP</span>
                </>
              ) : (
                'Advanced NLP & Arabic Language Intelligence'
              )}
            </h1>

            <p className="text-sm leading-relaxed sm:text-base" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'يبني هذا المسار مباشرة فوق أسس AIB-203 (المحولات و BPE و AraBERT) دون تكرار، لينقلك إلى الهندسة الإنتاجية العميقة للغة العربية: تشخيص Unicode وأشكال عرض PDF، التمثيل المزدوج، الزوائد الصرفية، اقتصاديات خصوبة التقطيع و KV-Cache، محاذاة BIO للـ NER، الاسترجاع الهجين وتقطيع الأخطاء، والتقديم المتدرج ONNX INT8 وحجب PII العربي.'
                : 'Built directly on top of AIB-203 foundations without duplication, taking you into production Arabic NLP engineering: PDF/OCR Unicode hygiene, Dual Representation, clitics & dialects, tokenizer fertility & KV-cache economics, BIO -100 NER alignment, hybrid RRF/reranking error slices, and ONNX INT8 serving with Arabic PII redaction.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="track-open-arabic-lab-btn"
              onClick={() => navigate('/lab/arabic-nlp-studio')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
              style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
            >
              <FlaskConical className="h-4 w-4" />
              <span>{lang === 'ar' ? 'افتح مختبر Arabic NLP Studio' : 'Open Arabic NLP Studio'}</span>
            </button>
            <button
              type="button"
              data-testid="track-open-capstone-btn"
              onClick={() => navigate('/projects/nlp-ar-intelligence-service')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              <FolderKanban className="h-4 w-4" />
              <span>{lang === 'ar' ? 'مشروع التخرج التخصصي' : 'Specialization Capstone'}</span>
            </button>
            <button
              type="button"
              onClick={() => openAssistantDrawer({ mode: 'explain_concept' })}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-accent-text)',
              }}
            >
              <Bot className="h-4 w-4" />
              <span>
                {lang === 'ar' ? (
                  <>
                    اسأل <span className="ltr-isolate">404 Found AI</span>
                  </>
                ) : (
                  'Ask 404 Found AI'
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Readiness & Non-Duplication Strip */}
        <div className="mt-5 grid gap-3 border-t pt-4 sm:grid-cols-3" style={{ borderColor: 'var(--color-border)' }}>
          <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
              {prereqsReady ? (
                <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--color-success)' }} />
              ) : (
                <Lock className="h-4 w-4" style={{ color: 'var(--color-warning)' }} />
              )}
              <span>{lang === 'ar' ? 'جاهزية المتطلبات الأساسية' : 'Core Prerequisites Readiness'}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar' ? (
                <>
                  يتطلب <span className="ltr-isolate font-mono font-bold">AIB-120</span> و{' '}
                  <span className="ltr-isolate font-mono font-bold">AIB-203</span> (يمكنك تصفّح الدروس والمختبر بحرية للتحضير).
                </>
              ) : (
                <>
                  Requires <span className="ltr-isolate font-mono font-bold">AIB-120</span> &{' '}
                  <span className="ltr-isolate font-mono font-bold">AIB-203</span> (lessons & studio remain inspectable anytime).
                </>
              )}
            </p>
          </div>

          <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
              <ShieldCheck className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'عقد عدم التكرار مع المنهج الأساسي' : 'Non-Duplication Contract'}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'AIB-203 يغطي أساسيات المحولات و BPE؛ هذا التخصص يركّز على الصرف العربي، خصوبة التقطيع، NER، الاسترجاع الهجين و ONNX.'
                : 'AIB-203 owns Transformer & BPE fundamentals; this track owns Arabic morphology, fertility, NER, hybrid IR, and ONNX serving.'}
            </p>
          </div>

          <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>
              <Languages className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'تقدمك في مسار التخصص' : 'Specialization Progress'}</span>
            </div>
            <p className="mt-1.5 text-lg font-bold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
              <span className="ltr-isolate font-mono">
                {completedNlpLessons}/{nlpCourses.length}
              </span>{' '}
              <span className="text-xs font-normal" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? 'وحدات مكتملة (منفصلة عن نسبة المنهج الأساسي)' : 'modules completed (separate from core %)'}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 6 Modules Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold sm:text-xl" style={{ color: 'var(--color-text-primary)' }}>
          {lang === 'ar' ? 'وحدات التخصص الستة (NLP-A ← NLP-F)' : 'The Six Specialization Modules (NLP-A → NLP-F)'}
        </h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="advanced-nlp-modules-grid">
          {nlpCourses.map((course) => {
            const evalInfo = evaluations[course.code];
            const status = evalInfo?.status ?? 'not_started';
            const lessonSlug = course.primaryLessonSlug;
            const rawLesson = lessonSlug ? LESSONS[lessonSlug] : undefined;
            const mastery = rawLesson ? getLessonMasterySummary(rawLesson, learner, QUIZ_QUESTIONS) : null;

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border p-5"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                      {course.code}
                    </span>
                    <StatusBadge status={status} lang={lang} />
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                    {course.title[lang]}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {course.purpose[lang]}
                  </p>

                  {course.prerequisitesRequired.length > 0 && (
                    <p className="mt-3 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                      {lang === 'ar' ? 'المتطلب: ' : 'Prerequisite: '}
                      <span className="ltr-isolate font-mono font-semibold">{course.prerequisitesRequired.join(', ')}</span>
                    </p>
                  )}
                  {mastery && mastery.level !== 'not_started' && (
                    <p className="ltr-isolate mt-1 font-mono text-[11px] font-semibold" style={{ color: 'var(--color-success)' }}>
                      {mastery.level} · {mastery.pct}%
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t pt-3.5" style={{ borderColor: 'var(--color-border)' }}>
                  {lessonSlug && (
                    <button
                      type="button"
                      data-testid={`open-module-${course.code.toLowerCase()}`}
                      onClick={() => navigate(`/lesson/${lessonSlug}`)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold whitespace-nowrap"
                      style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{lang === 'ar' ? 'افتح الوحدة' : 'Open Module'}</span>
                      <ArrowIcon className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate(`/course/${course.slug}`)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl border px-3 text-xs font-semibold whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {lang === 'ar' ? 'التفاصيل' : 'Details'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
};
