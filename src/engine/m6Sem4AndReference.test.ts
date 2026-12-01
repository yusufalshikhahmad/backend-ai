import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../data/terminalExercises';
import {
  DAILY_CLI_CHEATSHEET,
  GLOSSARY_TERMS,
  INTERVIEW_QA_BANK,
  OFFICIAL_DOCS_AND_BOOKS,
} from '../data/referenceHub';
import {
  getReferenceHubCourseCodes,
  normalizeReferenceQuery,
  searchReferenceHub,
} from './referenceHubEngine';
import { DEFAULT_LEARNER_STATE } from '../state/learnerStore';
import { evaluateCurriculumGraph } from './prerequisites';
import { validateContentBundle } from './contentValidator';
import { searchCurriculum } from '../ai/retriever/curriculumIndex';

test('M6 Reference Hub: all datasets are populated with verified HTTPS links and valid lesson slugs', () => {
  assert.ok(GLOSSARY_TERMS.length >= 24);
  assert.ok(INTERVIEW_QA_BANK.length >= 12);
  assert.ok(OFFICIAL_DOCS_AND_BOOKS.length >= 16);
  assert.ok(DAILY_CLI_CHEATSHEET.length >= 8);

  for (const term of GLOSSARY_TERMS) {
    assert.ok(LESSONS[term.lessonSlug], `Glossary term ${term.id} references missing lesson ${term.lessonSlug}`);
  }
  for (const qa of INTERVIEW_QA_BANK) {
    assert.ok(LESSONS[qa.lessonSlug], `Interview QA ${qa.id} references missing lesson ${qa.lessonSlug}`);
  }
  for (const res of OFFICIAL_DOCS_AND_BOOKS) {
    assert.ok(res.url.startsWith('https://'), `Reference ${res.id} must use HTTPS URL`);
  }

  const codes = getReferenceHubCourseCodes();
  assert.ok(codes.includes('AIB-303'));
  assert.ok(codes.includes('AIB-304'));
  assert.ok(codes.includes('AIB-401'));
  assert.ok(codes.includes('AIB-402'));
  assert.ok(codes.includes('AIB-490'));
  assert.ok(codes.includes('NLP-B'));
});

test('M6 Reference Hub search engine normalizes Arabic queries and filters by course cleanly', () => {
  assert.equal(normalizeReferenceQuery('  أَمَانَة الإجابة  '), 'امانه الاجابه');

  const arHits = searchReferenceHub('حقن الأوامر');
  assert.ok(arHits.glossary.some((g) => g.id === 'gloss-indirect-injection'));
  assert.ok(arHits.interview.some((q) => q.id === 'qa-08-indirect-injection'));

  const enHits = searchReferenceHub('PagedAttention');
  assert.ok(enHits.glossary.some((g) => g.id === 'gloss-paged-attention'));
  assert.ok(enHits.resources.some((r) => r.id === 'ref-docs-vllm'));

  const filtered = searchReferenceHub('', 'AIB-401');
  assert.ok(filtered.totalCount > 0);
  for (const g of filtered.glossary) assert.equal(g.courseCode, 'AIB-401');
  for (const q of filtered.interview) assert.equal(q.courseCode, 'AIB-401');
  for (const r of filtered.resources) assert.ok(r.courseCodes.includes('AIB-401'));
  for (const c of filtered.cheatsheet) assert.equal(c.courseCode, 'AIB-401');

  const empty = searchReferenceHub('zzzz-nonexistent-term-9999');
  assert.equal(empty.totalCount, 0);
});

test('M6 Semester 4 prerequisite DAG unlocks AIB-303, AIB-304, AIB-401, AIB-402, and AIB-490 accurately', () => {
  const initial = evaluateCurriculumGraph(COURSES, DEFAULT_LEARNER_STATE, LESSONS, QUIZ_QUESTIONS);
  for (const code of ['AIB-303', 'AIB-304', 'AIB-401', 'AIB-402', 'AIB-490']) {
    assert.equal(initial[code].releaseStatus, 'published');
    assert.equal(initial[code].hasPublishedContent, true);
    assert.equal(initial[code].status, 'locked');
  }

  // Pass one objective question per Semester 1-3 prerequisite course
  const sem1to3Attempts: typeof DEFAULT_LEARNER_STATE.attempts = {};
  for (const q of Object.values(QUIZ_QUESTIONS)) {
    if (
      [
        'AIB-100',
        'AIB-101',
        'AIB-102',
        'AIB-110',
        'AIB-111',
        'AIB-120',
        'AIB-201',
        'AIB-202',
        'AIB-203',
        'AIB-301',
        'AIB-302',
      ].includes(q.courseCode) &&
      q.type !== 'short_answer'
    ) {
      sem1to3Attempts[q.id] = {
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

  const afterSem3 = evaluateCurriculumGraph(
    COURSES,
    { ...DEFAULT_LEARNER_STATE, attempts: sem1to3Attempts },
    LESSONS,
    QUIZ_QUESTIONS
  );
  assert.equal(afterSem3['AIB-303'].status, 'available');
  assert.equal(afterSem3['AIB-304'].status, 'available');
  assert.equal(afterSem3['AIB-401'].status, 'available');
  assert.equal(afterSem3['AIB-402'].status, 'available');
  // AIB-490 Capstone still requires AIB-401
  assert.equal(afterSem3['AIB-490'].status, 'locked');
  assert.deepEqual(afterSem3['AIB-490'].missingRequiredPrereqs, ['AIB-401']);

  // Complete an objective question in AIB-401 -> AIB-490 unlocks
  const with401 = {
    ...sem1to3Attempts,
    'q-aib401-nginx-sse-buffering': {
      questionId: 'q-aib401-nginx-sse-buffering',
      correctness: 'correct' as const,
      assessmentMode: 'objective' as const,
      hintCount: 0,
      timestamp: 1000,
      nextReviewAt: 9999999999999,
      intervalDays: 3,
    },
  };
  const after401 = evaluateCurriculumGraph(
    COURSES,
    { ...DEFAULT_LEARNER_STATE, attempts: with401 },
    LESSONS,
    QUIZ_QUESTIONS
  );
  assert.equal(after401['AIB-401'].status, 'practiced');
  assert.equal(after401['AIB-490'].status, 'available');
  assert.deepEqual(after401['AIB-490'].missingRequiredPrereqs, []);
});

test('M6 content validation passes with 0 errors and every Semester 4 course has a published project', () => {
  const issues = validateContentBundle({
    courses: COURSES,
    lessonsBySlug: LESSONS,
    questionsById: QUIZ_QUESTIONS,
    exercisesById: TERMINAL_EXERCISES,
    projects: PROJECTS,
  });
  assert.deepEqual(issues, []);

  for (const code of ['AIB-303', 'AIB-304', 'AIB-401', 'AIB-402', 'AIB-490']) {
    const project = PROJECTS.find((p) => p.courseCode === code);
    assert.ok(project, `Expected published project brief for ${code}`);
    assert.equal(project.verifiedSource, true);
  }
});

test('404 Found AI local retriever indexes and retrieves all 5 M6 Semester 4 courses in AR & EN', () => {
  const probes: Array<{ query: string; expectedCourse: string }> = [
    { query: 'بروتوكول MCP وبوابات الموافقة البشرية HITL وحلقة الوكلاء AIB-303', expectedCourse: 'AIB-303' },
    { query: 'TTFT vs TPOT VRAM KV-Cache vLLM PagedAttention continuous batching AIB-304', expectedCourse: 'AIB-304' },
    { query: 'تعطيل proxy_buffering في Nginx لبث SSE ومراقبة انحراف البيانات MLflow DVC AIB-401', expectedCourse: 'AIB-401' },
    { query: 'OWASP LLM indirect prompt injection pre-retrieval multi-tenant ACL sandboxing AIB-402', expectedCourse: 'AIB-402' },
    { query: 'مشروع التخرج الهندسي بوابات SLO وخطة التراجع والمناقشة المعمارية AIB-490', expectedCourse: 'AIB-490' },
  ];

  for (const probe of probes) {
    const hits = searchCurriculum({ query: probe.query, topK: 4 });
    assert.ok(
      hits.some((h) => h.courseCode === probe.expectedCourse),
      `Expected top-4 retrieval for "${probe.query}" to include ${probe.expectedCourse}, got: ${hits.map((h) => h.courseCode).join(', ')}`
    );
  }
});
