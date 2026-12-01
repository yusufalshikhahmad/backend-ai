import React, { useMemo, useState } from 'react';
import {
  Search,
  BookOpen,
  HelpCircle,
  ExternalLink,
  Terminal,
  ChevronDown,
  ChevronUp,
  Languages,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Library,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import {
  ReferenceHubTab,
  getReferenceHubCourseCodes,
  searchReferenceHub,
} from '../engine/referenceHubEngine';

export const ReferenceHubPage: React.FC = () => {
  const { lang, navigate } = useAcademy();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ReferenceHubTab>('all');
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const [expandedQaIds, setExpandedQaIds] = useState<Record<string, boolean>>({
    'qa-01-async-blocking': true,
    'qa-07-multitenant-rag': true,
  });

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const courseCodes = useMemo(() => getReferenceHubCourseCodes(), []);
  const results = useMemo(() => searchReferenceHub(query, courseFilter), [query, courseFilter]);

  const toggleQa = (id: string) => {
    setExpandedQaIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tabs: Array<{ id: ReferenceHubTab; labelAr: string; labelEn: string; count: number }> = [
    { id: 'all', labelAr: 'الكل', labelEn: 'All', count: results.totalCount },
    { id: 'glossary', labelAr: 'المسرد الهندسي', labelEn: 'Glossary', count: results.glossary.length },
    { id: 'interview', labelAr: 'أسئلة المقابلات', labelEn: 'Interview Q&A', count: results.interview.length },
    { id: 'resources', labelAr: 'الكتب والوثائق الرسمية', labelEn: 'Books & Docs', count: results.resources.length },
    { id: 'cheatsheet', labelAr: 'مرجع الأوامر اليومي', labelEn: 'Linux vs Windows CLI', count: results.cheatsheet.length },
  ];

  const showGlossary = activeTab === 'all' || activeTab === 'glossary';
  const showInterview = activeTab === 'all' || activeTab === 'interview';
  const showResources = activeTab === 'all' || activeTab === 'resources';
  const showCheatsheet = activeTab === 'all' || activeTab === 'cheatsheet';

  const difficultyLabel = (d: 'foundational' | 'production' | 'senior') => {
    if (d === 'foundational') return lang === 'ar' ? 'تأسيسي' : 'Foundational';
    if (d === 'production') return lang === 'ar' ? 'إنتاجي' : 'Production';
    return lang === 'ar' ? 'مهندس أول' : 'Senior';
  };

  const resourceKindLabel = (k: 'book' | 'course' | 'official_doc' | 'standard') => {
    if (k === 'book') return lang === 'ar' ? 'كتاب مرجعي' : 'Book';
    if (k === 'course') return lang === 'ar' ? 'محاضرات جامعية' : 'University Course';
    if (k === 'standard') return lang === 'ar' ? 'معيار صناعي' : 'Industry Standard';
    return lang === 'ar' ? 'توثيق رسمي' : 'Official Docs';
  };

  return (
    <main
      data-testid="reference-hub-page"
      className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6"
    >
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--color-border)' }}>
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
            <Library className="h-4 w-4" />
            <span>
              {lang === 'ar'
                ? 'الملحقات السبعة الرسمية · مركز المراجع القابل للبحث'
                : 'Official 7 Curriculum Appendices · Searchable Reference Hub'}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'مركز المراجع والمسرد وأسئلة المقابلات' : 'Reference Hub, Glossary & Interview Bank'}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'مسرد هندسي ثنائي اللغة، بنك أسئلة مقابلات مهندس AI Backend، المراجع الجامعية والوثائق الرسمية الموثقة، وجدول أوامر Linux Bash مقابل Windows PowerShell 7 اليومي.'
              : 'Bilingual engineering glossary, senior AI Backend interview Q&A bank, verified university courses & primary docs, and a side-by-side Linux Bash vs Windows PowerShell 7 CLI cheatsheet.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/learn')}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
          style={{
            backgroundColor: 'var(--color-surface-1)',
            borderColor: 'var(--color-border-strong)',
            color: 'var(--color-text-primary)',
          }}
        >
          <span>{lang === 'ar' ? 'خريطة الـ 16 مقرراً' : '16-Course Curriculum Map'}</span>
          <ArrowIcon className="h-3.5 w-3.5" />
        </button>
      </header>

      {/* Search & Filter Controls */}
      <section
        aria-label={lang === 'ar' ? 'بحث وتصفية المراجع' : 'Search and filter references'}
        className="space-y-4 rounded-2xl border p-4 sm:p-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
      >
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <label htmlFor="reference-hub-search" className="sr-only">
              {lang === 'ar' ? 'ابحث في المسرد وأسئلة المقابلات والوثائق والأوامر' : 'Search glossary, interview Q&A, docs, and CLI commands'}
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 start-3.5"
              style={{ color: 'var(--color-text-muted)' }}
            />
            <input
              id="reference-hub-search"
              data-testid="reference-hub-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث بالعربية أو الإنجليزية (مثل: PagedAttention، حقن الأوامر، Nginx، NFKC، AIB-304...)'
                  : 'Search in Arabic or English (e.g. PagedAttention, Prompt Injection, Nginx, NFKC, AIB-304...)'
              }
              className="min-h-[44px] w-full rounded-xl border bg-transparent pe-4 ps-10 text-sm outline-none"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="reference-course-filter" className="sr-only">
              {lang === 'ar' ? 'تصفية حسب المقرر' : 'Filter by course'}
            </label>
            <select
              id="reference-course-filter"
              data-testid="reference-course-filter"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border px-3 text-sm outline-none"
              style={{
                backgroundColor: 'var(--color-surface-2)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              <option value="ALL">{lang === 'ar' ? 'كل المقررات (AIB + NLP)' : 'All Courses (AIB + NLP)'}</option>
              {courseCodes.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label={lang === 'ar' ? 'أقسام مركز المراجع' : 'Reference Hub sections'}
          className="flex flex-wrap gap-1.5"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`reference-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--color-action-primary)' : 'var(--color-surface-2)',
                  borderColor: active ? 'var(--color-action-primary)' : 'var(--color-border)',
                  color: active ? 'var(--color-action-primary-fg)' : 'var(--color-text-primary)',
                }}
              >
                <span>{lang === 'ar' ? tab.labelAr : tab.labelEn}</span>
                <span className="ltr-isolate font-mono text-[11px] tabular-nums opacity-85">
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {results.totalCount === 0 && (
        <div
          data-testid="reference-empty-state"
          className="rounded-2xl border p-8 text-center"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar' ? 'لا توجد نتائج مطابقة لهذا البحث.' : 'No reference entries matched your query.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCourseFilter('ALL');
              setActiveTab('all');
            }}
            className="mt-3 inline-flex min-h-[40px] items-center rounded-xl border px-4 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-accent-text)',
            }}
          >
            {lang === 'ar' ? 'إعادة تعيين البحث' : 'Reset Search'}
          </button>
        </div>
      )}

      {/* 1. Bilingual Technical Glossary */}
      {showGlossary && results.glossary.length > 0 && (
        <section data-testid="reference-glossary-section" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              <BookOpen className="h-5 w-5" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'المسرد الهندسي الثنائي اللغة (AR / EN)' : 'Bilingual Technical Glossary (AR / EN)'}</span>
            </h2>
            <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
              {results.glossary.length}
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {results.glossary.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border p-4"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                      {item.courseCode}
                    </span>
                    <span
                      className={lang === 'ar' ? 'ltr-isolate font-mono text-[11px]' : 'text-[11px] font-medium'}
                      dir={lang === 'ar' ? 'ltr' : 'rtl'}
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {lang === 'ar' ? item.termEn : item.termAr}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {lang === 'ar' ? item.termAr : item.termEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {item.definition[lang]}
                  </p>
                </div>
                <div className="mt-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/lesson/${item.lessonSlug}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold underline"
                    style={{ color: 'var(--color-accent-text)' }}
                  >
                    <span>{lang === 'ar' ? 'انتقل للدرس المرتبط' : 'Open linked lesson'}</span>
                    <ArrowIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 2. AI Backend Interview Q&A Bank */}
      {showInterview && results.interview.length > 0 && (
        <section data-testid="reference-interview-section" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              <HelpCircle className="h-5 w-5" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'بنك أسئلة المقابلات الهندسية (AI Backend)' : 'Senior AI Backend Interview Q&A Bank'}</span>
            </h2>
            <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
              {results.interview.length}
            </span>
          </div>
          <div className="space-y-3">
            {results.interview.map((qa) => {
              const isOpen = Boolean(expandedQaIds[qa.id]);
              return (
                <article
                  key={qa.id}
                  className="rounded-2xl border"
                  style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
                >
                  <button
                    type="button"
                    data-testid={`interview-toggle-${qa.id}`}
                    aria-expanded={isOpen}
                    onClick={() => toggleQa(qa.id)}
                    className="flex w-full items-start justify-between gap-4 p-4 text-start"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                          {qa.courseCode}
                        </span>
                        <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
                        <span style={{ color: 'var(--color-text-muted)' }}>{difficultyLabel(qa.difficulty)}</span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold leading-snug sm:text-base" style={{ color: 'var(--color-text-primary)' }}>
                        {qa.question[lang]}
                      </h3>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="mt-1 h-4 w-4 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
                    ) : (
                      <ChevronDown className="mt-1 h-4 w-4 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
                    )}
                  </button>
                  {isOpen && (
                    <div
                      data-testid={`interview-answer-${qa.id}`}
                      className="space-y-3 border-t px-4 pb-4 pt-3 text-sm"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <p className="leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                        {qa.answer[lang]}
                      </p>
                      <div
                        className="flex items-start gap-2 rounded-xl border p-3 text-xs"
                        style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-border)' }}
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-warning)' }} />
                        <div style={{ color: 'var(--color-text-primary)' }}>
                          <strong>{lang === 'ar' ? 'إشارة خطر في المقابلة: ' : 'Interview Red Flag: '}</strong>
                          {qa.redFlag[lang]}
                        </div>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => navigate(`/lesson/${qa.lessonSlug}`)}
                          className="inline-flex items-center gap-1 text-xs font-semibold underline"
                          style={{ color: 'var(--color-accent-text)' }}
                        >
                          <span>{lang === 'ar' ? 'راجع الدرس التفاعلي المرتبط' : 'Review linked interactive lesson'}</span>
                          <ArrowIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Curated Books, University Courses & Official Docs */}
      {showResources && results.resources.length > 0 && (
        <section data-testid="reference-resources-section" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              <ExternalLink className="h-5 w-5" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'المراجع الجامعية والكتب والوثائق الرسمية المعتمدة' : 'Verified University Courses, Books & Official Docs'}</span>
            </h2>
            <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
              {results.resources.length}
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {results.resources.map((res) => (
              <article
                key={res.id}
                className="flex flex-col justify-between rounded-2xl border p-4"
                style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                      {resourceKindLabel(res.kind)}
                    </span>
                    <span className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                      {res.courseCodes.join(' · ')}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
                    {res.title[lang]}
                  </h3>
                  <p className="mt-0.5 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    {res.publisher}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {res.summary[lang]}
                  </p>
                </div>
                <div className="mt-3 pt-2">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold underline"
                    style={{ color: 'var(--color-accent-text)' }}
                  >
                    <span>{lang === 'ar' ? 'فتح المصدر الرسمي' : 'Open Official Source'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 4. Daily Linux Bash vs Windows PowerShell 7 CLI Cheatsheet */}
      {showCheatsheet && results.cheatsheet.length > 0 && (
        <section data-testid="reference-cheatsheet-section" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
              <Terminal className="h-5 w-5" style={{ color: 'var(--color-accent-text)' }} />
              <span>{lang === 'ar' ? 'مرجع الأوامر اليومي (Linux Bash ↔ Windows PowerShell 7)' : 'Daily Workstation CLI Cheatsheet (Linux Bash ↔ PowerShell 7)'}</span>
            </h2>
            <span className="ltr-isolate font-mono text-xs tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
              {results.cheatsheet.length}
            </span>
          </div>
          <div
            className="overflow-x-auto rounded-2xl border"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <table className="w-full min-w-[740px] border-collapse text-start text-xs sm:text-sm">
              <thead>
                <tr className="border-b" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                  <th className="p-3.5 font-semibold">{lang === 'ar' ? 'المهمة' : 'Task'}</th>
                  <th className="p-3.5 font-semibold">Linux / WSL2 Bash</th>
                  <th className="p-3.5 font-semibold">Windows PowerShell 7</th>
                  <th className="p-3.5 font-semibold">{lang === 'ar' ? 'ملاحظة هندسية' : 'Engineering Note'}</th>
                </tr>
              </thead>
              <tbody>
                {results.cheatsheet.map((row) => (
                  <tr key={row.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--color-border)' }}>
                    <td className="p-3.5 align-top font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                      <div>{row.task[lang]}</div>
                      <span className="ltr-isolate font-mono text-[11px]" style={{ color: 'var(--color-accent-text)' }}>
                        {row.courseCode}
                      </span>
                    </td>
                    <td className="p-3.5 align-top">
                      <code
                        className="ltr-isolate block rounded-lg border px-2.5 py-1.5 font-mono text-xs"
                        style={{
                          backgroundColor: 'var(--color-surface-2)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {row.linuxBash}
                      </code>
                    </td>
                    <td className="p-3.5 align-top">
                      <code
                        className="ltr-isolate block rounded-lg border px-2.5 py-1.5 font-mono text-xs"
                        style={{
                          backgroundColor: 'var(--color-surface-2)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        {row.windowsPowerShell}
                      </code>
                    </td>
                    <td className="p-3.5 align-top text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      {row.note[lang]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Post-Program Specialization & Capstone Bridge */}
      <section
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
      >
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
            <Languages className="h-4 w-4" />
            <span>{lang === 'ar' ? 'الملحق السابع · مسار التخصص ومشروع التخرج' : 'Appendix 7 · Post-Program Specialization & Capstone'}</span>
          </div>
          <h2 className="mt-1.5 text-base font-bold sm:text-lg" style={{ color: 'var(--color-text-primary)' }}>
            {lang === 'ar'
              ? 'جاهز للانتقال من المقررات إلى الإنتاج أو التخصص في العربية؟'
              : 'Ready for Production Capstone or Arabic Language Intelligence?'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            {lang === 'ar'
              ? 'افتح مشروع التخرج الهندسي AIB-490 لتوثيق نظامك الإنتاجي الكامل، أو تابع مسار التخصص TRACK-NLP-AR (٦ وحدات متقدمة في NLP العربي).'
              : 'Open the AIB-490 Capstone brief to ship and defend a full production AI backend, or specialize in TRACK-NLP-AR (6 advanced Arabic NLP modules).'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/projects/ai-backend-production-capstone')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
            style={{ backgroundColor: 'var(--color-action-primary)', color: 'var(--color-action-primary-fg)' }}
          >
            <span>{lang === 'ar' ? 'مشروع التخرج AIB-490' : 'AIB-490 Capstone Brief'}</span>
            <ArrowIcon className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/tracks/advanced-nlp')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold whitespace-nowrap"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text-primary)',
            }}
          >
            <span>{lang === 'ar' ? 'تخصص TRACK-NLP-AR' : 'TRACK-NLP-AR Specialization'}</span>
          </button>
        </div>
      </section>
    </main>
  );
};
