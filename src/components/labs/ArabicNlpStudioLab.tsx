import React, { useMemo, useState } from 'react';
import {
  Languages,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Search,
  Scissors,
  SlidersHorizontal,
} from 'lucide-react';
import { useAcademy } from '../../context/AcademyContext';
import {
  ARABIC_UNICODE_PRESETS,
  ArabicNormFlags,
  CLITIC_PRESETS,
  DEFAULT_ARABIC_NORM_FLAGS,
  FERTILITY_PRESETS,
  RetrievalMode,
  compareTokenizerFertility,
  evaluateArabicHybridSearchSlices,
  evaluateBioSubwordAlignment,
  inspectUnicodeCodePoints,
  normalizeArabicText,
  segmentArabicClitics,
} from '../../engine/arabicNlpEngine';

type StudioTab = 'unicode_morph' | 'fertility_cost' | 'bio_hybrid_eval';

export const ArabicNlpStudioLab: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  const { lang } = useAcademy();
  const [activeTab, setActiveTab] = useState<StudioTab>('unicode_morph');

  // Tab 1: Unicode, Normalization & Clitic Segmentation
  const [sourceText, setSourceText] = useState<string>(ARABIC_UNICODE_PRESETS[0].text);
  const [normFlags, setNormFlags] = useState<ArabicNormFlags>(DEFAULT_ARABIC_NORM_FLAGS);
  const [cliticInput, setCliticInput] = useState<string>(CLITIC_PRESETS[0]);

  // Tab 2: Tokenizer Fertility & Cost Economics
  const [fertilityText, setFertilityText] = useState<string>(FERTILITY_PRESETS[0].text);

  // Tab 3: BIO Subword Alignment & Hybrid Search Error Slicing
  const [maskSubwords, setMaskSubwords] = useState<boolean>(true);
  const [splitClitic, setSplitClitic] = useState<boolean>(false);
  const [retrievalMode, setRetrievalMode] = useState<RetrievalMode>('bm25_only');
  const [verifiedDone, setVerifiedDone] = useState<boolean>(false);

  const unicodeReport = useMemo(() => inspectUnicodeCodePoints(sourceText), [sourceText]);
  const normResult = useMemo(() => normalizeArabicText(sourceText, normFlags), [sourceText, normFlags]);
  const cliticResult = useMemo(() => segmentArabicClitics(cliticInput), [cliticInput]);
  const fertilityMetrics = useMemo(() => compareTokenizerFertility(fertilityText), [fertilityText]);
  const bioRows = useMemo(() => evaluateBioSubwordAlignment(maskSubwords, splitClitic), [maskSubwords, splitClitic]);
  const searchEval = useMemo(() => evaluateArabicHybridSearchSlices(retrievalMode), [retrievalMode]);

  const toggleFlag = (key: keyof ArabicNormFlags) => {
    setNormFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleMarkVerified = () => {
    setVerifiedDone(true);
    onComplete?.();
  };

  const normFlagMeta: {
    key: keyof ArabicNormFlags;
    labelAr: string;
    labelEn: string;
    destructive?: boolean;
  }[] = [
    { key: 'normalizeNfkc', labelAr: 'توحيد NFKC (إصلاح PDF/OCR)', labelEn: 'NFKC (Fix PDF Presentation Forms)' },
    { key: 'stripTatweel', labelAr: 'حذف التطويل (U+0640)', labelEn: 'Strip Tatweel (U+0640)' },
    { key: 'normalizeDigits', labelAr: 'توحيد الأرقام الهندية (٥٠٣ → 503)', labelEn: 'Normalize Digits (٥٠٣ → 503)' },
    { key: 'stripDiacritics', labelAr: 'حذف التشكيل (Diacritics)', labelEn: 'Strip Diacritics' },
    { key: 'normalizeAlef', labelAr: 'توحيد الألف (أ/إ/آ → ا)', labelEn: 'Unify Alef (أ/إ/آ → ا)' },
    { key: 'foldTaaMarbuta', labelAr: 'دمج ة → ه (هدّام للـ NER!)', labelEn: 'Fold ة → ه (Destructive for NER!)', destructive: true },
    { key: 'foldAlefMaksura', labelAr: 'دمج ى → ي (هدّام: على/علي!)', labelEn: 'Fold ى → ي (Destructive: على/علي!)', destructive: true },
  ];

  const hasCleanBioPipeline = maskSubwords && splitClitic;

  return (
    <section
      className="space-y-6"
      data-testid="arabic-nlp-studio-lab"
      aria-label={lang === 'ar' ? 'مختبر معالجة اللغة العربية المتقدم' : 'Arabic NLP Studio'}
    >
      {/* Header Banner */}
      <div
        className="rounded-2xl border p-5"
        style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border-strong)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="ltr-isolate font-mono font-bold" style={{ color: 'var(--color-accent-text)' }}>
                TRACK-NLP-AR · LAB
              </span>
              <span aria-hidden="true" style={{ color: 'var(--color-text-muted)' }}>·</span>
              <span style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? 'بيئة تشخيص حتمية داخل المتصفح' : 'Deterministic In-Browser Diagnostic Lab'}
              </span>
            </div>
            <h2 className="text-xl font-bold sm:text-2xl" style={{ color: 'var(--color-text-primary)' }}>
              {lang === 'ar'
                ? 'مختبر ذكاء اللغة العربية — Arabic NLP Studio'
                : 'Arabic NLP Studio — Production Diagnostics'}
            </h2>
            <p className="max-w-3xl text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {lang === 'ar'
                ? 'افحص نقاط Unicode الخفية وتصادمات التطبيع الهدّام، قِس خصوبة التقطيع وتضخم ذاكرة KV-Cache في العربية، واختبر محاذاة وسوم NER ومصفوفة شرائح الاسترجاع الهجين.'
                : 'Inspect hidden Unicode artifacts and destructive normalization collisions, measure Arabic tokenizer fertility and KV-cache economics, and audit BIO subword masking and hybrid retrieval error slices.'}
            </p>
          </div>

          <button
            type="button"
            data-testid="arabic-nlp-complete-btn"
            onClick={handleMarkVerified}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap"
            style={{
              backgroundColor: verifiedDone ? 'var(--color-success)' : 'var(--color-action-primary)',
              color: 'var(--color-action-primary-fg)',
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {verifiedDone
                ? lang === 'ar'
                  ? 'تم تسجيل إتمام المختبر'
                  : 'Lab Verified & Logged'
                : lang === 'ar'
                  ? 'تسجيل إتمام تجربة المختبر'
                  : 'Log Lab Completion'}
            </span>
          </button>
        </div>

        {/* Sub-Lab Mode Switcher */}
        <div
          className="mt-5 flex flex-wrap gap-1.5 border-t pt-4"
          role="tablist"
          aria-label={lang === 'ar' ? 'أقسام مختبر اللغة العربية' : 'Arabic NLP Studio Modules'}
          style={{ borderColor: 'var(--color-border)' }}
        >
          {[
            {
              id: 'unicode_morph' as const,
              icon: Languages,
              labelAr: '١. Unicode والتطبيع والزوائد الصرفية',
              labelEn: '1. Unicode, Normalization & Clitics',
            },
            {
              id: 'fertility_cost' as const,
              icon: Cpu,
              labelAr: '٢. خصوبة التقطيع وتكلفة KV-Cache',
              labelEn: '2. Tokenizer Fertility & KV-Cache Cost',
            },
            {
              id: 'bio_hybrid_eval' as const,
              icon: Search,
              labelAr: '٣. محاذاة BIO للـ NER وتقطيع أخطاء البحث',
              labelEn: '3. BIO Subword Alignment & Search Slices',
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`arabic-nlp-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                  borderColor: active ? 'var(--color-action-primary)' : 'var(--color-border)',
                  color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{lang === 'ar' ? tab.labelAr : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Unicode, Normalization & Clitics */}
      {activeTab === 'unicode_morph' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div
              className="rounded-2xl border p-5"
              style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'فاحص Unicode وسياسة التطبيع المزدوجة' : 'Unicode Inspector & Dual Normalization Policy'}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {ARABIC_UNICODE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSourceText(preset.text)}
                      className="rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: sourceText === preset.text ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                        borderColor: sourceText === preset.text ? 'var(--color-action-primary)' : 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {preset.label[lang]}
                    </button>
                  ))}
                </div>
              </div>

              <label className="mt-3 block text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar' ? 'النص العربي الخام (جرّب تعديله أو لصق نص OCR):' : 'Raw Arabic Input (edit or paste OCR text):'}
                <textarea
                  rows={3}
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  data-testid="arabic-unicode-input"
                  className="mt-1.5 w-full rounded-xl border p-3 text-sm leading-relaxed"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </label>

              {/* Diagnostic KPI Strip */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  {
                    label: lang === 'ar' ? 'نقاط Unicode' : 'Code Points',
                    value: unicodeReport.totalCodePoints,
                    warn: false,
                  },
                  {
                    label: lang === 'ar' ? 'التشكيل / التطويل' : 'Diacritics / Tatweel',
                    value: `${unicodeReport.diacriticCount} / ${unicodeReport.tatweelCount}`,
                    warn: unicodeReport.tatweelCount > 0,
                  },
                  {
                    label: lang === 'ar' ? 'أرقام هندية' : 'Arabic-Indic Digits',
                    value: unicodeReport.arabicIndicDigitCount,
                    warn: unicodeReport.arabicIndicDigitCount > 0,
                  },
                  {
                    label: lang === 'ar' ? 'أشكال PDF/OCR' : 'Presentation Forms',
                    value: unicodeReport.presentationFormCount,
                    warn: unicodeReport.presentationFormCount > 0,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border p-3"
                    style={{
                      backgroundColor: 'var(--color-surface-2)',
                      borderColor: stat.warn ? 'var(--color-warning)' : 'var(--color-border)',
                    }}
                  >
                    <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                      {stat.label}
                    </p>
                    <p
                      className="ltr-isolate mt-1 font-mono text-base font-bold tabular-nums"
                      style={{ color: stat.warn ? 'var(--color-warning)' : 'var(--color-text-primary)' }}
                    >
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Risky Code Points Highlight */}
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'تفكيك نقاط Unicode الخطرة أو غير القياسية (تظهر بوضوح قبل التطبيع):'
                    : 'Flagged Non-Canonical Code Points (detected before normalization):'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {unicodeReport.items
                    .filter((item) => item.risk !== 'none')
                    .slice(0, 18)
                    .map((item, idx) => (
                      <div
                        key={`${item.hex}-${idx}`}
                        title={item.note[lang]}
                        className="flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs"
                        style={{
                          backgroundColor:
                            item.risk === 'high' ? 'var(--color-warning-bg)' : 'var(--color-surface-2)',
                          borderColor: item.risk === 'high' ? 'var(--color-warning)' : 'var(--color-border)',
                        }}
                      >
                        <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>
                          {item.char}
                        </span>
                        <span className="ltr-isolate font-mono text-[10px]" style={{ color: 'var(--color-accent-text)' }}>
                          {item.hex}
                        </span>
                      </div>
                    ))}
                  {unicodeReport.items.filter((i) => i.risk !== 'none').length === 0 && (
                    <span className="text-xs" style={{ color: 'var(--color-success)' }}>
                      {lang === 'ar'
                        ? 'النص نظيف من أشكال العرض والتطويل والتشكيل.'
                        : 'Clean canonical Unicode — no Tatweel, diacritics, or PDF artifacts.'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Normalization Pipeline Controls & Diff */}
            <div
              className="rounded-2xl border p-5"
              style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'مفاتيح التطبيع (آمن للفهرسة مقابل هدّام للـ NER)' : 'Normalization Toggles (Search-Safe vs Destructive)'}
                </h3>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {normFlagMeta.map((item) => (
                  <label
                    key={item.key}
                    className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: normFlags[item.key] ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                      borderColor:
                        normFlags[item.key] && item.destructive
                          ? 'var(--color-warning)'
                          : normFlags[item.key]
                            ? 'var(--color-action-primary)'
                            : 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={normFlags[item.key]}
                      onChange={() => toggleFlag(item.key)}
                      data-testid={`norm-flag-${item.key}`}
                      className="h-4 w-4 accent-[var(--color-action-primary)]"
                    />
                    <span className="font-medium">{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                  </label>
                ))}
              </div>

              <div
                className="mt-4 rounded-xl border p-3.5"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)' }}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                    {lang === 'ar' ? 'الناتج بعد التطبيع (Indexed Key):' : 'Normalized Output (Indexed Key):'}
                  </span>
                  <span className="text-xs font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                    <span className="ltr-isolate font-mono">Δ {normResult.changedCharsCount}</span>{' '}
                    {lang === 'ar' ? 'تغيير' : 'edits'}
                  </span>
                </div>
                <p
                  data-testid="arabic-normalized-output"
                  className="mt-2 text-base font-medium leading-relaxed"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {normResult.normalized}
                </p>
              </div>

              {normResult.warnings.length > 0 && (
                <div
                  data-testid="arabic-norm-warnings"
                  className="mt-3 space-y-2 rounded-xl border p-3.5 text-xs"
                  style={{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-warning)' }}
                >
                  {normResult.warnings.map((w, idx) => (
                    <div key={idx} className="flex items-start gap-2" style={{ color: 'var(--color-text-primary)' }}>
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--color-warning)' }} />
                      <span>{w[lang]}</span>
                    </div>
                  ))}
                  <div className="border-t pt-2" style={{ borderColor: 'var(--color-border)' }}>
                    {normResult.collisionExamples.map((ex) => (
                      <p key={ex.pair} className="mt-1 text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                        <strong className="font-mono" style={{ color: 'var(--color-text-primary)' }}>
                          {ex.pair}:
                        </strong>{' '}
                        {ex.meaningDifference[lang]}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Clitic Segmentation Analyzer */}
          <div className="space-y-4 lg:col-span-5">
            <div
              className="rounded-2xl border p-5"
              style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex items-center gap-2">
                <Scissors className="h-4 w-4" style={{ color: 'var(--color-accent-text)' }} />
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'محلل الزوائد اللصيقة (Proclitics / Stem / Enclitics)' : 'Arabic Clitic Segmenter'}
                </h3>
              </div>
              <p className="mt-1.5 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'الكلمة العربية الواحدة تجمع العطف والجر والتعريف والجذع والضمير في سلسلة متصلة واحدة. اختبر كيف يفكّكها محلل الصرف:'
                  : 'A single Arabic whitespace token fuses conjunctions, prepositions, determiners, stems, and pronouns:'}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {CLITIC_PRESETS.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => setCliticInput(word)}
                    className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: cliticInput === word ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                      borderColor: cliticInput === word ? 'var(--color-action-primary)' : 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {word}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={cliticInput}
                onChange={(e) => setCliticInput(e.target.value)}
                aria-label={lang === 'ar' ? 'أدخل كلمة عربية لتحليل زوائدها' : 'Enter Arabic word for clitic segmentation'}
                className="mt-3 w-full rounded-xl border px-3.5 py-2.5 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--color-surface-2)',
                  borderColor: 'var(--color-border-strong)',
                  color: 'var(--color-text-primary)',
                }}
              />

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                  <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    {lang === 'ar' ? 'السوابق (Proclitics)' : 'Proclitics'}
                  </p>
                  <p className="mt-1.5 text-base font-bold" style={{ color: 'var(--color-accent-text)' }}>
                    {cliticResult.proclitics.length > 0 ? cliticResult.proclitics.join(' + ') : '—'}
                  </p>
                </div>
                <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-action-primary)' }}>
                  <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    {lang === 'ar' ? 'الجذع (Stem)' : 'Stem'}
                  </p>
                  <p data-testid="clitic-stem-output" className="mt-1.5 text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {cliticResult.stem}
                  </p>
                </div>
                <div className="rounded-xl border p-3" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                  <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    {lang === 'ar' ? 'اللواحق (Enclitics)' : 'Enclitics'}
                  </p>
                  <p className="mt-1.5 text-base font-bold" style={{ color: 'var(--color-accent-text)' }}>
                    {cliticResult.enclitics.length > 0 ? cliticResult.enclitics.join(' + ') : '—'}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                {cliticResult.gloss[lang]}
              </p>

              <div
                className="mt-4 rounded-xl border p-3.5 text-xs"
                style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
              >
                <p className="font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar' ? 'القاعدة الذهبية في الإنتاج (Dual Representation):' : 'Production Rule (Dual Representation):'}
                </p>
                <p className="mt-1 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'احتفظ دائماً بالنص الخام للعرض والاقتباس ولـ NER، ولا تُطبّق التطبيع العدواني (ة→ه، ى→ي) إلا على مفتاح فهرس البحث (Index Key) مع اختبار تصادم الدلالات.'
                    : 'Always keep raw Unicode text for display, citations, and NER; apply aggressive folding (ة→ه, ى→ي) strictly on secondary search index keys after collision testing.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Tokenizer Fertility & KV-Cache Cost */}
      {activeTab === 'fertility_cost' && (
        <div
          className="space-y-5 rounded-2xl border p-5"
          style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {lang === 'ar'
                  ? 'مقارنة خصوبة التقطيع (Tokenizer Fertility) وتضخّم التكلفة وذاكرة KV-Cache'
                  : 'Arabic vs English Tokenizer Fertility & KV-Cache Economics'}
              </h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {lang === 'ar'
                  ? 'خصوبة التقطيع = متوسط عدد التوكنات لكل كلمة. ارتفاعها من 1.3 إلى 4.0 يعني نافذة سياق أصغر بـ 3× وتكلفة فوترة أعلى بـ 3× وزمن Prefill/KV-Cache أثقل.'
                  : 'Fertility = average tokens per word. Jumping from 1.3 to 4.0 shrinks effective context by 3x and triples token billing & KV-cache footprint.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FERTILITY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setFertilityText(preset.text)}
                  className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                  style={{
                    backgroundColor: fertilityText === preset.text ? 'var(--color-surface-3)' : 'var(--color-surface-2)',
                    borderColor: fertilityText === preset.text ? 'var(--color-action-primary)' : 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {preset.label[lang]}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={fertilityText}
            onChange={(e) => setFertilityText(e.target.value)}
            aria-label={lang === 'ar' ? 'نص قياس خصوبة التقطيع' : 'Tokenizer fertility sample text'}
            className="w-full rounded-xl border p-3 text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--color-surface-2)',
              borderColor: 'var(--color-border-strong)',
              color: 'var(--color-text-primary)',
            }}
          />

          <div className="grid gap-4 md:grid-cols-3" data-testid="fertility-comparison-grid">
            {fertilityMetrics.map((m) => {
              const highPenalty = m.fertility >= 2.8;
              return (
                <div
                  key={m.profile}
                  className="rounded-2xl border p-4"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: highPenalty ? 'var(--color-warning)' : 'var(--color-border-strong)',
                  }}
                >
                  <p className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {m.label[lang]}
                  </p>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      {lang === 'ar' ? 'الخصوبة (Tokens/Word)' : 'Fertility (Tok/Word)'}
                    </span>
                    <span
                      data-testid={`fertility-score-${m.profile}`}
                      className="ltr-isolate font-mono text-2xl font-bold tabular-nums"
                      style={{ color: highPenalty ? 'var(--color-warning)' : 'var(--color-accent-text)' }}
                    >
                      {m.fertility}×
                    </span>
                  </div>

                  {/* Bar */}
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-surface-3)' }}>
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((m.fertility / 5) * 100))}%`,
                        backgroundColor: highPenalty ? 'var(--color-warning)' : 'var(--color-action-primary)',
                      }}
                    />
                  </div>

                  <dl className="mt-4 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'إجمالي التوكنات / الكلمات' : 'Total Tokens / Words'}</dt>
                      <dd className="ltr-isolate font-mono font-semibold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
                        {m.tokens} / {m.words}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'سعة نافذة 8K (بالكلمات)' : 'Effective 8K Window'}</dt>
                      <dd className="ltr-isolate font-mono font-semibold tabular-nums" style={{ color: 'var(--color-text-primary)' }}>
                        ~{m.effectiveContext8kWords} {lang === 'ar' ? 'كلمة' : 'words'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: 'var(--color-text-muted)' }}>{lang === 'ar' ? 'مضاعف التكلفة و KV-Cache' : 'Cost & KV-Cache Multiplier'}</dt>
                      <dd className="ltr-isolate font-mono font-semibold tabular-nums" style={{ color: highPenalty ? 'var(--color-warning)' : 'var(--color-success)' }}>
                        {m.costMultiplierVsEnglish}×
                      </dd>
                    </div>
                  </dl>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: BIO Subword Alignment & Hybrid Search Error Slicing */}
      {activeTab === 'bio_hybrid_eval' && (
        <div className="space-y-6">
          {/* BIO Alignment Auditor */}
          <div
            className="rounded-2xl border p-5"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar'
                    ? 'مدقّق محاذاة وسوم BIO للمقاطع الفرعية والزوائد الصرفية (Arabic NER)'
                    : 'Arabic NER BIO Subword & Clitic Boundary Auditor'}
                </h3>
                <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'الجملة الاختبارية: "سافر أحمد بالقاهرة لشركة 404 Found" — فعّل الخيارين أدناه لإصلاح تسرب الخسارة على المقاطع الفرعية وخطأ التصاق حرف الجر بالكيان.'
                    : 'Test sentence: "سافر أحمد بالقاهرة لشركة 404 Found" — toggle both safeguards below to fix subword loss leakage and clitic-entity boundary corruption.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)' }}
                >
                  <input
                    type="checkbox"
                    checked={maskSubwords}
                    onChange={(e) => setMaskSubwords(e.target.checked)}
                    data-testid="bio-mask-subwords-toggle"
                    className="h-4 w-4 accent-[var(--color-action-primary)]"
                  />
                  <span>{lang === 'ar' ? 'إخفاء المقاطع الفرعية بـ -100' : 'Mask Subwords (-100)'}</span>
                </label>
                <label
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)' }}
                >
                  <input
                    type="checkbox"
                    checked={splitClitic}
                    onChange={(e) => setSplitClitic(e.target.checked)}
                    data-testid="bio-split-clitic-toggle"
                    className="h-4 w-4 accent-[var(--color-action-primary)]"
                  />
                  <span>{lang === 'ar' ? 'فصل السوابق الصرفية (بـ / لـ)' : 'Segment Proclitics (بـ / لـ)'}</span>
                </label>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--color-border)' }}>
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                    <th className="p-3 font-semibold">{lang === 'ar' ? 'المقطع (Token)' : 'Token Piece'}</th>
                    <th className="p-3 font-semibold">{lang === 'ar' ? 'الوسم الذهبي' : 'Gold BIO'}</th>
                    <th className="p-3 font-semibold">{lang === 'ar' ? 'هدف الخسارة (Loss)' : 'Loss Target'}</th>
                    <th className="p-3 font-semibold">{lang === 'ar' ? 'التشخيص الهندسي' : 'Engineering Diagnostic'}</th>
                  </tr>
                </thead>
                <tbody>
                  {bioRows.map((row, idx) => {
                    const isBug = row.boundaryStatus === 'clitic_boundary_bug' || row.boundaryStatus === 'subword_leak_bug';
                    return (
                      <tr key={`${row.piece}-${idx}`} className="border-b last:border-b-0" style={{ borderColor: 'var(--color-border)' }}>
                        <td className="p-3 font-mono font-bold" style={{ color: 'var(--color-text-primary)' }}>
                          {row.piece}
                        </td>
                        <td className="ltr-isolate p-3 font-mono font-semibold" style={{ color: 'var(--color-accent-text)' }}>
                          {row.goldLabel}
                        </td>
                        <td
                          className="ltr-isolate p-3 font-mono font-bold"
                          style={{ color: isBug ? 'var(--color-warning)' : 'var(--color-success)' }}
                        >
                          {row.lossLabel}
                        </td>
                        <td className="p-3 leading-relaxed" style={{ color: isBug ? 'var(--color-warning)' : 'var(--color-text-secondary)' }}>
                          {row.note[lang]}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p
              data-testid="bio-pipeline-status"
              className="mt-3 text-xs font-semibold"
              style={{ color: hasCleanBioPipeline ? 'var(--color-success)' : 'var(--color-warning)' }}
            >
              {hasCleanBioPipeline
                ? lang === 'ar'
                  ? '✓ خط تدريب NER سليم: حدود الكيانات نظيفة من حروف الجر، والمقاطع الفرعية محمية بـ -100.'
                  : '✓ Clean NER pipeline: clitics separated from entity spans and subwords masked with -100.'
                : lang === 'ar'
                  ? '⚠ يوجد خلل حدودي أو تسرب خسارة في المقاطع الفرعية — راجع الصفوف المميزة أعلاه.'
                  : '⚠ Boundary or subword loss defect detected — inspect highlighted rows above.'}
            </p>
          </div>

          {/* Arabic Hybrid Retrieval Error-Slice Evaluator */}
          <div
            className="rounded-2xl border p-5"
            style={{ backgroundColor: 'var(--color-surface-1)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {lang === 'ar'
                    ? 'مصفوفة تقطيع الأخطاء للاسترجاع العربي (Error Slicing: BM25 vs Dense vs Hybrid RRF)'
                    : 'Arabic Retrieval Error-Slicing Matrix (BM25 vs Dense vs Hybrid RRF)'}
                </h3>
                <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {lang === 'ar'
                    ? 'لا تعتمد على متوسط واحد؛ قارن الأداء على 4 شرائح حرجة: الأكواد الدقيقة، الصرف الفصيح، اللهجة العامية، والنفي.'
                    : 'Never trust a single aggregate score; compare performance across 4 critical slices: exact IDs, MSA clitics, dialects, and negation.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'bm25_only', labelAr: 'BM25 فقط', labelEn: 'BM25 Only' },
                    { id: 'dense_only', labelAr: 'Dense فقط', labelEn: 'Dense Only' },
                    { id: 'hybrid_rrf', labelAr: 'Hybrid RRF + Reranker', labelEn: 'Hybrid RRF + Reranker' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`retrieval-mode-${m.id}`}
                    onClick={() => setRetrievalMode(m.id)}
                    className="min-h-[38px] rounded-xl border px-3 text-xs font-semibold"
                    style={{
                      backgroundColor: retrievalMode === m.id ? 'var(--color-action-primary)' : 'var(--color-surface-2)',
                      borderColor: retrievalMode === m.id ? 'var(--color-action-primary)' : 'var(--color-border)',
                      color: retrievalMode === m.id ? 'var(--color-action-primary-fg)' : 'var(--color-text-primary)',
                    }}
                  >
                    {lang === 'ar' ? m.labelAr : m.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs">
              <div className="rounded-xl border px-3.5 py-2" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Recall@3: </span>
                <strong data-testid="hybrid-recall-metric" className="ltr-isolate font-mono" style={{ color: 'var(--color-accent-text)' }}>
                  {Math.round(searchEval.recallAt3 * 100)}% ({searchEval.passedSlices}/{searchEval.totalSlices})
                </strong>
              </div>
              <div className="rounded-xl border px-3.5 py-2" style={{ backgroundColor: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>MRR: </span>
                <strong className="ltr-isolate font-mono" style={{ color: 'var(--color-accent-text)' }}>
                  {searchEval.mrr.toFixed(2)}
                </strong>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {searchEval.slices.map((slice) => (
                <div
                  key={slice.id}
                  className="rounded-xl border p-3.5"
                  style={{
                    backgroundColor: 'var(--color-surface-2)',
                    borderColor: slice.passed ? 'var(--color-success)' : 'var(--color-warning)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <strong style={{ color: 'var(--color-text-primary)' }}>{slice.sliceName[lang]}</strong>
                    <span
                      className="ltr-isolate font-mono font-bold"
                      style={{ color: slice.passed ? 'var(--color-success)' : 'var(--color-warning)' }}
                    >
                      {slice.passed ? 'PASS' : 'FAIL'} · RR {slice.reciprocalRank}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium" style={{ color: 'var(--color-accent-text)' }}>
                    {lang === 'ar' ? 'الاستعلام: ' : 'Query: '}
                    {slice.query}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--color-text-primary)' }}>
                    {lang === 'ar' ? 'أول نتيجة: ' : 'Top Hit: '}
                    {slice.topHitTitle}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {slice.reason[lang]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
