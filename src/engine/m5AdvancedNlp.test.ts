import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ARABIC_NORM_FLAGS,
  compareTokenizerFertility,
  evaluateArabicHybridSearchSlices,
  evaluateBioSubwordAlignment,
  inspectUnicodeCodePoints,
  normalizeArabicText,
  segmentArabicClitics,
} from './arabicNlpEngine';
import { COURSES } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';
import { DEFAULT_LEARNER_STATE } from '../state/learnerStore';
import {
  getAcademyProgressSummary,
  getCoreCourses,
  getSpecializationCourses,
  isCoursePublished,
} from './masteryEngine';
import { evaluateCurriculumGraph } from './prerequisites';
import { validateContentBundle } from './contentValidator';
import { searchCurriculum } from '../ai/retriever/curriculumIndex';

test('arabicNlpEngine: Unicode inspector flags Presentation Forms, Tatweel, diacritics, and Arabic-Indic digits', () => {
  const report = inspectUnicodeCodePoints('المُهَنْدِسُ يَـفْـحَـصُ ٥٠٣ ﳏﻤﺪ');
  assert.ok(report.diacriticCount >= 5);
  assert.equal(report.tatweelCount, 3);
  assert.equal(report.arabicIndicDigitCount, 3);
  assert.ok(report.presentationFormCount >= 1);
  assert.ok(report.items.some((i) => i.category === 'presentation_form' && i.risk === 'high'));
});

test('arabicNlpEngine: reversible vs destructive Arabic normalization warns on ة→ه and ى→ي collisions', () => {
  const safe = normalizeArabicText('المُهَنْدِسُ يَـفْـحَـصُ ٥٠٣ على مدرسة ﳏﻤﺪ', DEFAULT_ARABIC_NORM_FLAGS);
  assert.equal(safe.warnings.length, 0);
  assert.ok(safe.normalized.includes('503'));
  assert.ok(safe.normalized.includes('محمد'));
  assert.ok(safe.normalized.includes('مدرسة'));
  assert.ok(safe.normalized.includes('على'));

  const destructive = normalizeArabicText('على مدرسة القرية', {
    ...DEFAULT_ARABIC_NORM_FLAGS,
    foldTaaMarbuta: true,
    foldAlefMaksura: true,
  });
  assert.equal(destructive.warnings.length, 2);
  assert.ok(destructive.normalized.includes('علي'));
  assert.ok(destructive.normalized.includes('مدرسه'));
  assert.ok(destructive.collisionExamples.some((c) => c.triggeredBy === 'foldTaaMarbuta'));
  assert.ok(destructive.collisionExamples.some((c) => c.triggeredBy === 'foldAlefMaksura'));
});

test('arabicNlpEngine: clitic segmenter separates proclitics, stem, and enclitics cleanly', () => {
  const res1 = segmentArabicClitics('وبالمستشفيات');
  assert.deepEqual(res1.proclitics, ['و', 'ب', 'ال']);
  assert.equal(res1.stem, 'مستشفيات');
  assert.deepEqual(res1.enclitics, []);

  const res2 = segmentArabicClitics('فسيكتبونها');
  assert.deepEqual(res2.proclitics, ['ف', 'س']);
  assert.equal(res2.stem, 'يكتبون');
  assert.deepEqual(res2.enclitics, ['ها']);
});

test('arabicNlpEngine: tokenizer fertility comparator orders english_bpe_32k > multilingual_bpe_128k > arabic_specialized on MSA Arabic', () => {
  const sample = 'يؤدي ارتفاع خصوبة التقطيع في نماذج اللغة إلى مضاعفة استهلاك ذاكرة KV-Cache وتكلفة الاستدلال العربي.';
  const metrics = compareTokenizerFertility(sample);
  assert.equal(metrics.length, 3);
  const [eng32k, multi128k, arSpec] = metrics;
  assert.equal(eng32k.profile, 'english_bpe_32k');
  assert.equal(multi128k.profile, 'multilingual_bpe_128k');
  assert.equal(arSpec.profile, 'arabic_specialized');
  assert.ok(eng32k.fertility > multi128k.fertility);
  assert.ok(multi128k.fertility > arSpec.fertility);
  assert.ok(arSpec.effectiveContext8kWords > eng32k.effectiveContext8kWords);
});

test('arabicNlpEngine: BIO subword alignment demonstrates -100 masking and proclitic separation', () => {
  const buggy = evaluateBioSubwordAlignment(false, false);
  assert.ok(buggy.some((r) => r.boundaryStatus === 'clitic_boundary_bug'));
  assert.ok(buggy.some((r) => r.boundaryStatus === 'subword_leak_bug'));

  const clean = evaluateBioSubwordAlignment(true, true);
  assert.equal(clean.some((r) => r.boundaryStatus === 'clitic_boundary_bug'), false);
  assert.equal(clean.some((r) => r.boundaryStatus === 'subword_leak_bug'), false);
  assert.ok(clean.some((r) => r.piece === 'بـ' && r.goldLabel === 'O'));
  assert.ok(clean.some((r) => r.piece === 'القاهرة' && r.goldLabel === 'B-LOC'));
  assert.ok(clean.some((r) => r.lossLabel === '-100'));
});

test('arabicNlpEngine: hybrid RRF + reranker outperforms BM25-only and Dense-only across 4 error slices', () => {
  const bm25 = evaluateArabicHybridSearchSlices('bm25_only');
  const dense = evaluateArabicHybridSearchSlices('dense_only');
  const hybrid = evaluateArabicHybridSearchSlices('hybrid_rrf');

  assert.ok(bm25.slices.find((s) => s.id === 'exact_id')?.passed === true);
  assert.ok(bm25.slices.find((s) => s.id === 'dialectal_query')?.passed === false);
  assert.ok(dense.slices.find((s) => s.id === 'exact_id')?.passed === false);
  assert.ok(dense.slices.find((s) => s.id === 'dialectal_query')?.passed === true);
  assert.equal(hybrid.passedSlices, 4);
  assert.equal(hybrid.recallAt3, 1);
  assert.equal(hybrid.mrr, 1);
});

test('M5 specialization: 6 published NLP-A..NLP-F courses stay isolated from core 16-course denominator', () => {
  const core = getCoreCourses(COURSES);
  const nlp = getSpecializationCourses(COURSES, 'advanced_nlp');

  assert.equal(core.length, 16);
  assert.equal(nlp.length, 6);
  assert.deepEqual(
    nlp.map((c) => c.code),
    ['NLP-A', 'NLP-B', 'NLP-C', 'NLP-D', 'NLP-E', 'NLP-F']
  );
  for (const c of nlp) {
    assert.equal(isCoursePublished(c), true);
  }

  const summary = getAcademyProgressSummary(COURSES, DEFAULT_LEARNER_STATE, LESSONS, QUIZ_QUESTIONS);
  assert.equal(summary.publishedCoursesCount, 16);
  assert.equal(summary.totalCatalogCount, 16);
  assert.equal(summary.totalPublishedLessonsCount, 35);
  assert.equal(summary.specializationCoursesCount, 6);
  assert.equal(summary.specializationTotalLessonsCount, 6);
  assert.equal(summary.specializationCompletedLessonsCount, 0);
});

test('M5 prerequisite DAG chains AIB-120 + AIB-203 -> NLP-A -> ... -> NLP-F cleanly', () => {
  const baseEval = evaluateCurriculumGraph(COURSES, DEFAULT_LEARNER_STATE, LESSONS, QUIZ_QUESTIONS);
  assert.equal(baseEval['NLP-A'].status, 'locked');
  assert.deepEqual(baseEval['NLP-A'].missingRequiredPrereqs, ['AIB-120', 'AIB-203']);
  assert.equal(baseEval['NLP-B'].status, 'locked');
  assert.deepEqual(baseEval['NLP-B'].missingRequiredPrereqs, ['NLP-A']);

  // Satisfy full prerequisite chain up to AIB-120 and AIB-203 -> NLP-A unlocks
  const unlockedAttempts: typeof DEFAULT_LEARNER_STATE.attempts = {};
  for (const q of Object.values(QUIZ_QUESTIONS)) {
    if (['AIB-100', 'AIB-101', 'AIB-102', 'AIB-110', 'AIB-111', 'AIB-120', 'AIB-201', 'AIB-202', 'AIB-203'].includes(q.courseCode) && q.type !== 'short_answer') {
      unlockedAttempts[q.id] = {
        questionId: q.id,
        correctness: 'correct',
        assessmentMode: 'objective',
        hintCount: 0,
        timestamp: 1000,
        nextReviewAt: 9999999999999,
        intervalDays: 3,
      };
    }
  }
  const unlockedEval = evaluateCurriculumGraph(
    COURSES,
    {
      ...DEFAULT_LEARNER_STATE,
      attempts: unlockedAttempts,
    },
    LESSONS,
    QUIZ_QUESTIONS
  );
  assert.equal(unlockedEval['AIB-120'].status, 'practiced');
  assert.equal(unlockedEval['AIB-203'].status, 'practiced');
  assert.equal(unlockedEval['NLP-A'].status, 'available');
  assert.deepEqual(unlockedEval['NLP-A'].missingRequiredPrereqs, []);
});

test('Content validation passes with 0 errors and 0 warnings across 22 courses, 41 lessons, 88 questions, 17 projects', () => {
  const issues = validateContentBundle({
    courses: COURSES,
    lessonsBySlug: LESSONS,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  });
  assert.equal(COURSES.length, 22);
  assert.equal(Object.keys(LESSONS).length, 41);
  assert.equal(Object.keys(QUIZ_QUESTIONS).length, 88);
  assert.equal(PROJECTS.length, 17);
  assert.deepEqual(issues, []);
});

test('404 Found AI curriculum retriever indexes and retrieves M5 Advanced NLP courses in Arabic and English', () => {
  const arHits = searchCurriculum({ query: 'أشكال عرض PDF NFKC وتصادم التاء المربوطة NLP-B', topK: 4 });
  assert.ok(arHits.some((h) => h.courseCode === 'NLP-B'));

  const enHits = searchCurriculum({ query: 'tokenizer fertility UTF-8 KV-cache Arabic NLP-C', topK: 4 });
  assert.ok(enHits.some((h) => h.courseCode === 'NLP-C'));

  const nerHits = searchCurriculum({ query: 'BIO subword -100 masking Arabic NER clitic boundary NLP-D', topK: 4 });
  assert.ok(nerHits.some((h) => h.courseCode === 'NLP-D'));

  const prodHits = searchCurriculum({ query: 'ONNX INT8 vs vLLM Arabic PII redaction drift NLP-F', topK: 4 });
  assert.ok(prodHits.some((h) => h.courseCode === 'NLP-F'));
});
