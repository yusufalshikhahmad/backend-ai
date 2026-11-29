import { COURSES } from '../src/data/curriculum';
import { LESSONS, PROJECTS, QUIZ_QUESTIONS } from '../src/data/lessonsAndProjects';
import { TERMINAL_EXERCISES } from '../src/data/terminalExercises';
import { validateContentBundle } from '../src/engine/contentValidator';

const issues = validateContentBundle({
  courses: COURSES,
  lessonsBySlug: LESSONS,
  questionsById: QUIZ_QUESTIONS,
  exercisesById: TERMINAL_EXERCISES,
  projects: PROJECTS,
});

const errors = issues.filter((i) => i.severity === 'error');
const warnings = issues.filter((i) => i.severity === 'warning');

const lessonCount = Object.keys(LESSONS).length;
const blockCount = Object.values(LESSONS).reduce((acc, l) => acc + l.blocks.length, 0);
const questionCount = Object.keys(QUIZ_QUESTIONS).length;
const exerciseCount = Object.keys(TERMINAL_EXERCISES).length;

console.log(
  `Content Inventory: ${COURSES.length} courses | ${lessonCount} lessons | ${blockCount} blocks | ${questionCount} questions | ${exerciseCount} terminal exercises | ${PROJECTS.length} projects`
);

if (warnings.length > 0) {
  console.warn(`Warnings (${warnings.length}):`);
  for (const w of warnings) {
    console.warn(`  [WARN][${w.category}] ${w.code}: ${w.message}`);
  }
}

if (errors.length > 0) {
  console.error(`Validation failed with ${errors.length} error(s):`);
  for (const e of errors) {
    console.error(`  [ERROR][${e.category}] ${e.code}: ${e.message}`);
  }
  process.exit(1);
}

console.log('Content validation passed cleanly with 0 errors.');
