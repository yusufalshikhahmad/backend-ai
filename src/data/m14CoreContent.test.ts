import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from './curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from './lessonsAndProjects';
import { resolveLessonForOs } from '../engine/osContentResolver';
import { PYTHON_CHALLENGES, runDeterministicPythonChallenge } from '../engine/pythonSandbox';
import { evaluateCurriculumGraph } from '../engine/prerequisites';
import { createDefaultLearnerState } from '../state/learnerStore';

const M14_CODES = ['AIB-101', 'AIB-102', 'AIB-110', 'AIB-301', 'AIB-302'] as const;

test('M1.4: all 5 core courses have approved Schema v3 lessons, quizzes, projects, and primary sources', () => {
  for (const code of M14_CODES) {
    const course = COURSES.find((c) => c.code === code);
    assert.ok(course, `Course ${code} must exist`);
    assert.equal(course.verifiedSource, true, `Course ${code} must be source-verified`);
    assert.ok(course.primaryLessonSlug, `Course ${code} must have primaryLessonSlug`);
    assert.ok(course.modules.length >= 2, `Course ${code} must have >= 2 modules`);

    const courseLessons = Object.values(LESSONS).filter((l) => l.courseCode === code);
    assert.ok(courseLessons.length >= 2, `Course ${code} must have >= 2 full lessons`);
    for (const lesson of courseLessons) {
      assert.equal(lesson.schemaVersion, 3, `Lesson ${lesson.slug} must use schemaVersion 3`);
      assert.equal(lesson.qualityStatus, 'approved', `Lesson ${lesson.slug} must be approved`);
      assert.ok((lesson.references?.length ?? 0) >= 1, `Lesson ${lesson.slug} must cite primary docs`);
    }

    const courseQuestions = Object.values(QUIZ_QUESTIONS).filter((q) => q.courseCode === code);
    assert.ok(courseQuestions.length >= 4, `Course ${code} must have >= 4 approved questions`);

    const courseProject = PROJECTS.find((p) => p.courseCode === code);
    assert.ok(courseProject, `Course ${code} must have an approved Project Brief`);
    assert.equal(courseProject.qualityStatus, 'approved');
    assert.ok(courseProject.milestones.length >= 2, `Project for ${code} must have >= 2 milestones`);
  }
});

test('M1.4: OS-adaptive lessons in AIB-101, AIB-102, and AIB-301 adapt commands and titles for Windows', () => {
  const adaptiveSlugs = [
    'aib-101-types-pathlib-json',
    'aib-102-pytest-ruff-uv-packaging',
    'aib-301-async-event-loop',
    'aib-301-sse-timeouts-healthchecks',
  ];

  for (const slug of adaptiveSlugs) {
    const base = LESSONS[slug];
    assert.ok(base && base.osAdaptive, `${slug} must be osAdaptive`);
    const resolvedWin = resolveLessonForOs(base, 'windows');
    assert.notEqual(resolvedWin.title.en, base.title.en, `${slug} title should adapt on Windows`);
    const codeBlock = resolvedWin.blocks.find((b) => b.type === 'code');
    if (codeBlock) {
      assert.equal(codeBlock.language, 'powershell', `${slug} code block should switch to powershell on Windows`);
    }
  }
});

test('M1.4: all 5 Python Sandbox challenges pass reference solutions and reject broken code', () => {
  assert.equal(PYTHON_CHALLENGES.length, 5);
  for (const challenge of PYTHON_CHALLENGES) {
    const okRes = runDeterministicPythonChallenge(challenge.id, challenge.referenceSolution);
    assert.equal(okRes.allPassed, true, `Reference solution for ${challenge.id} must pass all tests`);

    const failRes = runDeterministicPythonChallenge(challenge.id, 'def noop():\n    return 0\n');
    assert.equal(failRes.allPassed, false, `Broken code for ${challenge.id} must fail tests`);
  }
});

test('M1.4: prerequisite progression chain unlocks AIB-101 -> AIB-102 -> AIB-301 -> AIB-302', () => {
  const state = createDefaultLearnerState();
  state.diagnosticResults = {
    'AIB-100': { courseCode: 'AIB-100', score: 6, total: 6, passed: true, completedAt: Date.now() },
    'AIB-101': { courseCode: 'AIB-101', score: 4, total: 4, passed: true, completedAt: Date.now() },
    'AIB-102': { courseCode: 'AIB-102', score: 4, total: 4, passed: true, completedAt: Date.now() },
    'AIB-301': { courseCode: 'AIB-301', score: 4, total: 4, passed: true, completedAt: Date.now() },
  };
  const graph = evaluateCurriculumGraph(COURSES, state, LESSONS, QUIZ_QUESTIONS);
  assert.equal(graph['AIB-101'].status, 'practiced');
  assert.equal(graph['AIB-102'].status, 'practiced');
  assert.equal(graph['AIB-301'].status, 'practiced');
  assert.equal(graph['AIB-302'].status, 'available');
  assert.equal(graph['AIB-302'].hasPublishedContent, true);
});
