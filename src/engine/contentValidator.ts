import {
  ALLOWED_BLOCK_TYPES,
  Course,
  Lesson,
  ProjectBrief,
  QuizQuestion,
  TerminalExercise,
} from '../types/academy';

export interface ContentValidationIssue {
  severity: 'error' | 'warning';
  category:
    | 'duplicate_id'
    | 'missing_translation'
    | 'missing_pedagogy'
    | 'invalid_reference'
    | 'unsupported_block'
    | 'prerequisite_graph'
    | 'missing_source';
  code: string;
  message: string;
}

export interface ContentBundle {
  courses: Course[];
  lessonsBySlug: Record<string, Lesson>;
  questionsById: Record<string, QuizQuestion>;
  exercisesById: Record<string, TerminalExercise>;
  projects: ProjectBrief[];
  validLabSlugs?: string[];
}

export const DEFAULT_LAB_SLUGS = ['linux-aib100', 'rag-playground', 'agent-loop'];

function hasBothLanguages(t?: { ar?: string; en?: string }): boolean {
  return Boolean(t && t.ar?.trim() && t.en?.trim());
}

/**
 * Comprehensive Stage 2 content validation engine checking duplicates, translations,
 * pedagogical fields, references, block types, prerequisite graph, and source metadata.
 */
export function validateContentBundle(bundle: ContentBundle): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  const validLabs = new Set(bundle.validLabSlugs ?? DEFAULT_LAB_SLUGS);

  const courseIds = new Set<string>();
  const courseCodes = new Set<string>();
  const courseSlugs = new Set<string>();
  const moduleIds = new Set<string>();

  for (const c of bundle.courses) {
    if (courseIds.has(c.id)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: c.id, message: `Duplicate course id: ${c.id}` });
    }
    courseIds.add(c.id);

    if (courseCodes.has(c.code)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: c.code, message: `Duplicate course code: ${c.code}` });
    }
    courseCodes.add(c.code);

    if (courseSlugs.has(c.slug)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: c.slug, message: `Duplicate course slug: ${c.slug}` });
    }
    courseSlugs.add(c.slug);

    if (!hasBothLanguages(c.title) || !hasBothLanguages(c.purpose)) {
      issues.push({
        severity: 'error',
        category: 'missing_translation',
        code: c.code,
        message: `Course ${c.code} missing bilingual title or purpose`,
      });
    }

    if (c.primaryLessonSlug && !bundle.lessonsBySlug[c.primaryLessonSlug]) {
      issues.push({
        severity: 'error',
        category: 'invalid_reference',
        code: c.code,
        message: `Course ${c.code} references missing primaryLessonSlug: ${c.primaryLessonSlug}`,
      });
    }
    if (c.primaryLabSlug && !validLabs.has(c.primaryLabSlug)) {
      issues.push({
        severity: 'error',
        category: 'invalid_reference',
        code: c.code,
        message: `Course ${c.code} references invalid primaryLabSlug: ${c.primaryLabSlug}`,
      });
    }

    for (const mod of c.modules) {
      if (moduleIds.has(mod.id)) {
        issues.push({ severity: 'error', category: 'duplicate_id', code: mod.id, message: `Duplicate module id: ${mod.id}` });
      }
      moduleIds.add(mod.id);

      if (!hasBothLanguages(mod.title)) {
        issues.push({
          severity: 'error',
          category: 'missing_translation',
          code: mod.id,
          message: `Module ${mod.id} missing bilingual title`,
        });
      }
      if (mod.lessonSlug && !bundle.lessonsBySlug[mod.lessonSlug]) {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: mod.id,
          message: `Module ${mod.id} references missing lessonSlug: ${mod.lessonSlug}`,
        });
      }
      if (mod.labSlug && !validLabs.has(mod.labSlug)) {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: mod.id,
          message: `Module ${mod.id} references invalid labSlug: ${mod.labSlug}`,
        });
      }
    }
  }

  // Prerequisite reference + cycle check
  for (const c of bundle.courses) {
    for (const req of [...c.prerequisitesRequired, ...c.prerequisitesRecommended]) {
      if (!courseCodes.has(req)) {
        issues.push({
          severity: 'error',
          category: 'prerequisite_graph',
          code: c.code,
          message: `Course ${c.code} references unknown prerequisite ${req}`,
        });
      }
    }
  }

  const byCode = new Map(bundle.courses.map((c) => [c.code, c]));
  const color = new Map<string, 'white' | 'gray' | 'black'>();
  const dfs = (code: string) => {
    color.set(code, 'gray');
    const c = byCode.get(code);
    if (c) {
      for (const req of c.prerequisitesRequired) {
        const st = color.get(req) ?? 'white';
        if (st === 'gray') {
          issues.push({
            severity: 'error',
            category: 'prerequisite_graph',
            code,
            message: `Prerequisite cycle involving ${code} -> ${req}`,
          });
        } else if (st === 'white') {
          dfs(req);
        }
      }
    }
    color.set(code, 'black');
  };
  for (const c of bundle.courses) {
    if ((color.get(c.code) ?? 'white') === 'white') dfs(c.code);
  }

  // Projects check
  const projectIds = new Set<string>();
  const projectSlugs = new Set<string>();
  for (const p of bundle.projects) {
    if (projectIds.has(p.id)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: p.id, message: `Duplicate project id: ${p.id}` });
    }
    projectIds.add(p.id);
    if (projectSlugs.has(p.slug)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: p.slug, message: `Duplicate project slug: ${p.slug}` });
    }
    projectSlugs.add(p.slug);

    if (!courseCodes.has(p.courseCode)) {
      issues.push({ severity: 'error', category: 'invalid_reference', code: p.id, message: `Project ${p.id} references unknown course ${p.courseCode}` });
    }
    if (!hasBothLanguages(p.title) || !hasBothLanguages(p.summary)) {
      issues.push({ severity: 'error', category: 'missing_translation', code: p.id, message: `Project ${p.id} missing bilingual title/summary` });
    }
    const milestoneIds = new Set<string>();
    for (const ms of p.milestones) {
      if (milestoneIds.has(ms.id)) {
        issues.push({ severity: 'error', category: 'duplicate_id', code: ms.id, message: `Duplicate milestone id ${ms.id} in project ${p.id}` });
      }
      milestoneIds.add(ms.id);
      if (ms.linkedLessonSlug && !bundle.lessonsBySlug[ms.linkedLessonSlug]) {
        issues.push({ severity: 'error', category: 'invalid_reference', code: ms.id, message: `Milestone ${ms.id} references unknown lesson ${ms.linkedLessonSlug}` });
      }
      if (ms.linkedExerciseIds) {
        for (const exId of ms.linkedExerciseIds) {
          if (!bundle.exercisesById[exId]) {
            issues.push({ severity: 'error', category: 'invalid_reference', code: ms.id, message: `Milestone ${ms.id} references unknown exercise ${exId}` });
          }
        }
      }
    }
  }

  // Lessons & Blocks check
  const lessonIds = new Set<string>();
  const lessonSlugs = new Set<string>();
  const blockIds = new Set<string>();

  for (const [key, lesson] of Object.entries(bundle.lessonsBySlug)) {
    if (key !== lesson.slug) {
      issues.push({ severity: 'error', category: 'invalid_reference', code: key, message: `Lesson map key ${key} does not match slug ${lesson.slug}` });
    }
    if (lessonIds.has(lesson.id)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: lesson.id, message: `Duplicate lesson id: ${lesson.id}` });
    }
    lessonIds.add(lesson.id);

    if (lessonSlugs.has(lesson.slug)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: lesson.slug, message: `Duplicate lesson slug: ${lesson.slug}` });
    }
    lessonSlugs.add(lesson.slug);

    if (!courseCodes.has(lesson.courseCode) || !courseSlugs.has(lesson.courseSlug)) {
      issues.push({
        severity: 'error',
        category: 'invalid_reference',
        code: lesson.slug,
        message: `Lesson ${lesson.slug} references invalid courseCode/courseSlug (${lesson.courseCode} / ${lesson.courseSlug})`,
      });
    }
    if (!hasBothLanguages(lesson.title) || !hasBothLanguages(lesson.subtitle)) {
      issues.push({
        severity: 'error',
        category: 'missing_translation',
        code: lesson.slug,
        message: `Lesson ${lesson.slug} missing bilingual title or subtitle`,
      });
    }
    if (!hasBothLanguages(lesson.sourceRef)) {
      issues.push({
        severity: 'error',
        category: 'missing_source',
        code: lesson.slug,
        message: `Lesson ${lesson.slug} missing bilingual sourceRef`,
      });
    }
    if (lesson.nextLessonSlug && !bundle.lessonsBySlug[lesson.nextLessonSlug]) {
      issues.push({
        severity: 'error',
        category: 'invalid_reference',
        code: lesson.slug,
        message: `Lesson ${lesson.slug} references missing nextLessonSlug: ${lesson.nextLessonSlug}`,
      });
    }
    if (lesson.nextLabSlug && !validLabs.has(lesson.nextLabSlug)) {
      issues.push({
        severity: 'error',
        category: 'invalid_reference',
        code: lesson.slug,
        message: `Lesson ${lesson.slug} references invalid nextLabSlug: ${lesson.nextLabSlug}`,
      });
    }

    for (const blk of lesson.blocks) {
      const scopedBlockKey = `${lesson.slug}:${blk.id}`;
      if (blockIds.has(blk.id)) {
        issues.push({
          severity: 'error',
          category: 'duplicate_id',
          code: scopedBlockKey,
          message: `Duplicate block id ${blk.id} (found in ${lesson.slug})`,
        });
      }
      blockIds.add(blk.id);

      if (!ALLOWED_BLOCK_TYPES.includes(blk.type)) {
        issues.push({
          severity: 'error',
          category: 'unsupported_block',
          code: scopedBlockKey,
          message: `Unsupported block type "${blk.type}" in ${lesson.slug}`,
        });
      }

      if (!hasBothLanguages(blk.title)) {
        issues.push({
          severity: 'error',
          category: 'missing_translation',
          code: scopedBlockKey,
          message: `Block ${scopedBlockKey} missing bilingual title`,
        });
      }
      if (blk.body && !hasBothLanguages(blk.body)) {
        issues.push({
          severity: 'error',
          category: 'missing_translation',
          code: scopedBlockKey,
          message: `Block ${scopedBlockKey} has partial body translation`,
        });
      }
      if (blk.type === 'quiz') {
        if (!blk.quizQuestionId || !bundle.questionsById[blk.quizQuestionId]) {
          issues.push({
            severity: 'error',
            category: 'invalid_reference',
            code: scopedBlockKey,
            message: `Quiz block ${scopedBlockKey} references missing question ${blk.quizQuestionId}`,
          });
        }
      }
      if (blk.type === 'terminal_sim') {
        if (blk.terminalConfig?.exerciseId && !bundle.exercisesById[blk.terminalConfig.exerciseId]) {
          issues.push({
            severity: 'error',
            category: 'invalid_reference',
            code: scopedBlockKey,
            message: `Terminal block ${scopedBlockKey} references missing exercise ${blk.terminalConfig.exerciseId}`,
          });
        }
        if (!blk.terminalConfig?.hints || blk.terminalConfig.hints.length === 0) {
          issues.push({
            severity: 'error',
            category: 'missing_pedagogy',
            code: scopedBlockKey,
            message: `Terminal block ${scopedBlockKey} missing progressive hints`,
          });
        }
      }
      if (blk.type === 'prediction') {
        const pc = blk.predictionConfig;
        if (!pc || !hasBothLanguages(pc.prompt) || !hasBothLanguages(pc.hint) || !hasBothLanguages(pc.explanation)) {
          issues.push({
            severity: 'error',
            category: 'missing_pedagogy',
            code: scopedBlockKey,
            message: `Prediction block ${scopedBlockKey} missing prompt, hint, or explanation`,
          });
        }
      }
      if (blk.type === 'project_link' && blk.projectLinkConfig) {
        const proj = bundle.projects.find((p) => p.slug === blk.projectLinkConfig!.projectSlug);
        if (!proj) {
          issues.push({
            severity: 'error',
            category: 'invalid_reference',
            code: scopedBlockKey,
            message: `Project link ${scopedBlockKey} references missing project ${blk.projectLinkConfig.projectSlug}`,
          });
        } else if (!proj.milestones.some((m) => m.id === blk.projectLinkConfig!.milestoneId)) {
          issues.push({
            severity: 'error',
            category: 'invalid_reference',
            code: scopedBlockKey,
            message: `Project link ${scopedBlockKey} references missing milestone ${blk.projectLinkConfig.milestoneId}`,
          });
        }
      }
    }
  }

  // Exercises check
  const exerciseIds = new Set<string>();
  for (const [key, ex] of Object.entries(bundle.exercisesById)) {
    if (key !== ex.id) {
      issues.push({ severity: 'error', category: 'invalid_reference', code: key, message: `Exercise key ${key} mismatches id ${ex.id}` });
    }
    if (exerciseIds.has(ex.id)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: ex.id, message: `Duplicate exercise id: ${ex.id}` });
    }
    exerciseIds.add(ex.id);
    if (!bundle.lessonsBySlug[ex.lessonSlug]) {
      issues.push({ severity: 'error', category: 'invalid_reference', code: ex.id, message: `Exercise ${ex.id} references missing lesson ${ex.lessonSlug}` });
    }
    if (!hasBothLanguages(ex.title) || !hasBothLanguages(ex.learningObjective) || !hasBothLanguages(ex.completionExplanation)) {
      issues.push({ severity: 'error', category: 'missing_translation', code: ex.id, message: `Exercise ${ex.id} missing bilingual metadata` });
    }
    if (ex.hints.length < 2) {
      issues.push({ severity: 'error', category: 'missing_pedagogy', code: ex.id, message: `Exercise ${ex.id} requires at least 2 progressive hints` });
    }
  }

  // Questions check
  const questionIds = new Set<string>();
  for (const [key, q] of Object.entries(bundle.questionsById)) {
    if (key !== q.id) {
      issues.push({ severity: 'error', category: 'invalid_reference', code: key, message: `Question key ${key} mismatches id ${q.id}` });
    }
    if (questionIds.has(q.id)) {
      issues.push({ severity: 'error', category: 'duplicate_id', code: q.id, message: `Duplicate question id: ${q.id}` });
    }
    questionIds.add(q.id);

    if (!bundle.lessonsBySlug[q.lessonId]) {
      issues.push({ severity: 'error', category: 'invalid_reference', code: q.id, message: `Question ${q.id} references missing lessonId: ${q.lessonId}` });
    }
    if (!courseCodes.has(q.courseCode)) {
      issues.push({ severity: 'error', category: 'invalid_reference', code: q.id, message: `Question ${q.id} references unknown courseCode: ${q.courseCode}` });
    }
    if (!q.sourceRef.trim()) {
      issues.push({ severity: 'error', category: 'missing_source', code: q.id, message: `Question ${q.id} missing sourceRef` });
    }
    if (!hasBothLanguages(q.prompt) || !hasBothLanguages(q.explanation) || !hasBothLanguages(q.misconceptionNote)) {
      issues.push({ severity: 'error', category: 'missing_translation', code: q.id, message: `Question ${q.id} missing bilingual prompt, explanation, or misconceptionNote` });
    }
    if (!hasBothLanguages(q.hints[0]) || !hasBothLanguages(q.hints[1])) {
      issues.push({ severity: 'error', category: 'missing_pedagogy', code: q.id, message: `Question ${q.id} missing bilingual progressive hints` });
    }
    if (q.type === 'short_answer') {
      if (!q.rubricChecklist || q.rubricChecklist.length === 0 || q.rubricChecklist.some((r) => !hasBothLanguages(r))) {
        issues.push({ severity: 'error', category: 'missing_pedagogy', code: q.id, message: `Short-answer question ${q.id} missing bilingual rubricChecklist` });
      }
    } else {
      if (!q.options || q.options.length < 2 || q.options.some((o) => !hasBothLanguages(o))) {
        issues.push({ severity: 'error', category: 'missing_translation', code: q.id, message: `Objective question ${q.id} missing bilingual options` });
      }
      if (!q.correctIndices || q.correctIndices.length === 0) {
        issues.push({ severity: 'error', category: 'missing_pedagogy', code: q.id, message: `Objective question ${q.id} missing correctIndices` });
      }
    }
  }

  return issues;
}
