import {
  ALLOWED_BLOCK_TYPES,
  ALLOWED_COURSE_RELEASE_STATUSES,
  ALLOWED_INTERACTIVE_VIZ_IDS,
  ContentQualityStatus,
  ContentTier,
  Course,
  CourseReleaseStatus,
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
    | 'missing_source'
    | 'schema_version';
  code: string;
  message: string;
  path?: string;
  blockIndex?: number;
}

export interface ContentBundle {
  courses: Course[];
  lessonsBySlug: Record<string, Lesson>;
  questionsById: Record<string, QuizQuestion>;
  exercisesById: Record<string, TerminalExercise>;
  projects: ProjectBrief[];
  validLabSlugs?: string[];
}

export const DEFAULT_LAB_SLUGS = [
  'linux-aib100',
  'rag-playground',
  'agent-loop',
  'ai-simulators',
  'python-sandbox',
  'incident-triage',
  'arabic-nlp-studio',
];

const ALLOWED_QUALITY_STATUSES: ReadonlySet<ContentQualityStatus> = new Set([
  'draft',
  'in_review',
  'approved',
  'published',
]);

const ALLOWED_TIERS: ReadonlySet<ContentTier> = new Set([
  'core',
  'practice',
  'enrichment',
  'reference',
]);

const ALLOWED_RELEASE_STATUS_SET: ReadonlySet<CourseReleaseStatus> = new Set(
  ALLOWED_COURSE_RELEASE_STATUSES
);

function hasBothLanguages(t?: { ar?: string; en?: string }): boolean {
  return Boolean(t && typeof t.ar === 'string' && typeof t.en === 'string' && t.ar.trim() && t.en.trim());
}

function isValidHttpsUrl(raw: string): boolean {
  if (typeof raw !== 'string') return false;
  return /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(raw.trim());
}

function validateLessonBlocks(
  lesson: Lesson,
  bundle: Pick<ContentBundle, 'questionsById' | 'exercisesById' | 'projects'>,
  blockIds: Set<string>,
  issues: ContentValidationIssue[]
): void {
  for (let blockIndex = 0; blockIndex < lesson.blocks.length; blockIndex++) {
    const blk = lesson.blocks[blockIndex];
    const basePath = `blocks[${blockIndex}]`;

    if (!blk || typeof blk !== 'object' || Array.isArray(blk)) {
      issues.push({
        severity: 'error',
        category: 'schema_version',
        code: `${lesson.slug}:block-${blockIndex}`,
        path: basePath,
        blockIndex,
        message: `Block at index ${blockIndex} must be a JSON object`,
      });
      continue;
    }

    const scopedBlockKey = `${lesson.slug}:${blk.id || `index-${blockIndex}`}`;
    if (!blk.id || typeof blk.id !== 'string' || !blk.id.trim()) {
      issues.push({
        severity: 'error',
        category: 'schema_version',
        code: scopedBlockKey,
        path: `${basePath}.id`,
        blockIndex,
        message: `Block at index ${blockIndex} is missing a non-empty string id`,
      });
    } else {
      if (blockIds.has(blk.id)) {
        issues.push({
          severity: 'error',
          category: 'duplicate_id',
          code: scopedBlockKey,
          path: `${basePath}.id`,
          blockIndex,
          message: `Duplicate block id ${blk.id} (found in ${lesson.slug})`,
        });
      }
      blockIds.add(blk.id);
    }

    if (!ALLOWED_BLOCK_TYPES.includes(blk.type)) {
      issues.push({
        severity: 'error',
        category: 'unsupported_block',
        code: scopedBlockKey,
        path: `${basePath}.type`,
        blockIndex,
        message: `Unsupported block type "${String(blk.type)}" in ${lesson.slug}`,
      });
    }

    if (blk.tier && !ALLOWED_TIERS.has(blk.tier)) {
      issues.push({
        severity: 'error',
        category: 'schema_version',
        code: scopedBlockKey,
        path: `${basePath}.tier`,
        blockIndex,
        message: `Invalid block tier "${String(blk.tier)}" in ${lesson.slug}`,
      });
    }

    if (!hasBothLanguages(blk.title)) {
      issues.push({
        severity: 'error',
        category: 'missing_translation',
        code: scopedBlockKey,
        path: `${basePath}.title`,
        blockIndex,
        message: `Block ${scopedBlockKey} missing bilingual title`,
      });
    }
    if (blk.body && !hasBothLanguages(blk.body)) {
      issues.push({
        severity: 'error',
        category: 'missing_translation',
        code: scopedBlockKey,
        path: `${basePath}.body`,
        blockIndex,
        message: `Block ${scopedBlockKey} has partial body translation`,
      });
    }

    if (blk.type === 'quiz' || blk.type === 'matching') {
      if (!blk.quizQuestionId || !bundle.questionsById[blk.quizQuestionId]) {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: scopedBlockKey,
          path: `${basePath}.quizQuestionId`,
          blockIndex,
          message: `Assessment block ${scopedBlockKey} references missing question ${blk.quizQuestionId}`,
        });
      } else if (blk.type === 'matching' && bundle.questionsById[blk.quizQuestionId].type !== 'matching') {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: scopedBlockKey,
          path: `${basePath}.quizQuestionId`,
          blockIndex,
          message: `Matching block ${scopedBlockKey} must reference a question of type 'matching'`,
        });
      }
    }

    if (blk.type === 'terminal_sim') {
      if (blk.terminalConfig?.exerciseId && !bundle.exercisesById[blk.terminalConfig.exerciseId]) {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: scopedBlockKey,
          path: `${basePath}.terminalConfig.exerciseId`,
          blockIndex,
          message: `Terminal block ${scopedBlockKey} references missing exercise ${blk.terminalConfig.exerciseId}`,
        });
      }
      if (!blk.terminalConfig?.hints || blk.terminalConfig.hints.length === 0) {
        issues.push({
          severity: 'error',
          category: 'missing_pedagogy',
          code: scopedBlockKey,
          path: `${basePath}.terminalConfig.hints`,
          blockIndex,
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
          path: `${basePath}.predictionConfig`,
          blockIndex,
          message: `Prediction block ${scopedBlockKey} missing prompt, hint, or explanation`,
        });
      }
    }

    if (blk.type === 'code_trace') {
      const cfg = blk.codeTraceConfig;
      if (!cfg || !Array.isArray(cfg.steps) || cfg.steps.length === 0 || !hasBothLanguages(cfg.summary)) {
        issues.push({
          severity: 'error',
          category: 'missing_pedagogy',
          code: scopedBlockKey,
          path: `${basePath}.codeTraceConfig`,
          blockIndex,
          message: `CodeTrace block ${scopedBlockKey} missing steps or bilingual summary`,
        });
      } else {
        cfg.steps.forEach((s, stepIdx) => {
          if (!s.code?.trim() || !hasBothLanguages(s.explanation)) {
            issues.push({
              severity: 'error',
              category: 'missing_translation',
              code: scopedBlockKey,
              path: `${basePath}.codeTraceConfig.steps[${stepIdx}]`,
              blockIndex,
              message: `CodeTrace block ${scopedBlockKey} step ${stepIdx + 1} missing code or bilingual explanation`,
            });
          }
        });
      }
    }

    if (blk.type === 'interactive_viz') {
      const viz = blk.interactiveVizConfig;
      if (!viz || !ALLOWED_INTERACTIVE_VIZ_IDS.includes(viz.vizId) || !hasBothLanguages(viz.goal)) {
        issues.push({
          severity: 'error',
          category: 'unsupported_block',
          code: scopedBlockKey,
          path: `${basePath}.interactiveVizConfig`,
          blockIndex,
          message: `InteractiveViz block ${scopedBlockKey} invalid vizId or missing bilingual goal`,
        });
      }
    }

    if (blk.type === 'flashcards') {
      if (!blk.flashcards || blk.flashcards.length === 0) {
        issues.push({
          severity: 'error',
          category: 'missing_pedagogy',
          code: scopedBlockKey,
          path: `${basePath}.flashcards`,
          blockIndex,
          message: `Flashcards block ${scopedBlockKey} must define at least 1 card`,
        });
      } else {
        blk.flashcards.forEach((c, cardIdx) => {
          if (!hasBothLanguages(c.front) || !hasBothLanguages(c.back)) {
            issues.push({
              severity: 'error',
              category: 'missing_translation',
              code: scopedBlockKey,
              path: `${basePath}.flashcards[${cardIdx}]`,
              blockIndex,
              message: `Flashcards block ${scopedBlockKey} card ${cardIdx + 1} missing bilingual front/back`,
            });
          }
        });
      }
    }

    if (blk.type === 'instructor_note') {
      const inc = blk.instructorNoteConfig;
      if (!inc || !hasBothLanguages(inc.pedagogyGoal) || !hasBothLanguages(inc.pacingTip) || !hasBothLanguages(inc.commonStumble)) {
        issues.push({
          severity: 'error',
          category: 'missing_pedagogy',
          code: scopedBlockKey,
          path: `${basePath}.instructorNoteConfig`,
          blockIndex,
          message: `InstructorNote block ${scopedBlockKey} missing pedagogyGoal, pacingTip, or commonStumble`,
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
          path: `${basePath}.projectLinkConfig.projectSlug`,
          blockIndex,
          message: `Project link ${scopedBlockKey} references missing project ${blk.projectLinkConfig.projectSlug}`,
        });
      } else if (!proj.milestones.some((m) => m.id === blk.projectLinkConfig!.milestoneId)) {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: scopedBlockKey,
          path: `${basePath}.projectLinkConfig.milestoneId`,
          blockIndex,
          message: `Project link ${scopedBlockKey} references missing milestone ${blk.projectLinkConfig.milestoneId}`,
        });
      }
    }

    if (blk.type === 'project_checkpoint') {
      const pcc = blk.projectCheckpointConfig;
      const proj = pcc ? bundle.projects.find((p) => p.slug === pcc.projectSlug) : undefined;
      if (!pcc || !proj || !proj.milestones.some((m) => m.id === pcc.milestoneId) || !hasBothLanguages(pcc.summary)) {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: scopedBlockKey,
          path: `${basePath}.projectCheckpointConfig`,
          blockIndex,
          message: `Project checkpoint ${scopedBlockKey} references missing project/milestone or lacks bilingual summary`,
        });
      }
    }

    if (blk.crossOsTip && !hasBothLanguages(blk.crossOsTip)) {
      issues.push({
        severity: 'error',
        category: 'missing_translation',
        code: scopedBlockKey,
        path: `${basePath}.crossOsTip`,
        blockIndex,
        message: `Block ${scopedBlockKey} has partial bilingual crossOsTip`,
      });
    }

    if (blk.osVariants) {
      for (const [osKey, variant] of Object.entries(blk.osVariants)) {
        if (!variant) continue;
        if (variant.title && !hasBothLanguages(variant.title)) {
          issues.push({
            severity: 'error',
            category: 'missing_translation',
            code: scopedBlockKey,
            path: `${basePath}.osVariants.${osKey}.title`,
            blockIndex,
            message: `Block ${scopedBlockKey} osVariants.${osKey}.title must be bilingual`,
          });
        }
        if (variant.body && !hasBothLanguages(variant.body)) {
          issues.push({
            severity: 'error',
            category: 'missing_translation',
            code: scopedBlockKey,
            path: `${basePath}.osVariants.${osKey}.body`,
            blockIndex,
            message: `Block ${scopedBlockKey} osVariants.${osKey}.body must be bilingual`,
          });
        }
        if (variant.crossOsTip && !hasBothLanguages(variant.crossOsTip)) {
          issues.push({
            severity: 'error',
            category: 'missing_translation',
            code: scopedBlockKey,
            path: `${basePath}.osVariants.${osKey}.crossOsTip`,
            blockIndex,
            message: `Block ${scopedBlockKey} osVariants.${osKey}.crossOsTip must be bilingual`,
          });
        }
      }
    }

    if (lesson.osAdaptive) {
      if (blk.type === 'terminal_sim' && !blk.osVariants?.windows?.terminalConfig) {
        issues.push({
          severity: 'error',
          category: 'missing_pedagogy',
          code: scopedBlockKey,
          path: `${basePath}.osVariants.windows.terminalConfig`,
          blockIndex,
          message: `OS-adaptive lesson ${lesson.slug} terminal block ${blk.id} must provide osVariants.windows.terminalConfig`,
        });
      }
      if (blk.type === 'code' && blk.language === 'bash' && !blk.osVariants?.windows?.code) {
        issues.push({
          severity: 'error',
          category: 'missing_pedagogy',
          code: scopedBlockKey,
          path: `${basePath}.osVariants.windows.code`,
          blockIndex,
          message: `OS-adaptive lesson ${lesson.slug} bash code block ${blk.id} must provide osVariants.windows.code`,
        });
      }
    }
  }
}

/**
 * Comprehensive Stage 3 content validation engine checking schemaVersion, qualityStatus,
 * duplicates, translations, pedagogical fields, references, block types, prerequisite graph, and primary URLs.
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

    if (c.releaseStatus && !ALLOWED_RELEASE_STATUS_SET.has(c.releaseStatus)) {
      issues.push({
        severity: 'error',
        category: 'schema_version',
        code: c.code,
        message: `Course ${c.code} has invalid releaseStatus: ${String(c.releaseStatus)}`,
      });
    }

    if (c.releaseStatus === 'published' || c.releaseStatus === 'approved') {
      if (!c.verifiedSource) {
        issues.push({
          severity: 'error',
          category: 'missing_source',
          code: c.code,
          message: `Published/Approved course ${c.code} must have verifiedSource: true`,
        });
      }
      if (!c.primaryLessonSlug || !bundle.lessonsBySlug[c.primaryLessonSlug]) {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: c.code,
          message: `Published/Approved course ${c.code} must define a valid primaryLessonSlug`,
        });
      }
      const hasValidModuleLesson = c.modules.some(
        (m) => Boolean(m.lessonSlug && bundle.lessonsBySlug[m.lessonSlug])
      );
      if (!hasValidModuleLesson) {
        issues.push({
          severity: 'error',
          category: 'invalid_reference',
          code: c.code,
          message: `Published/Approved course ${c.code} must include at least one module linked to a valid lessonSlug`,
        });
      }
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

    if ((lesson.schemaVersion ?? 1) < 2) {
      issues.push({
        severity: 'warning',
        category: 'schema_version',
        code: lesson.slug,
        message: `Lesson ${lesson.slug} uses legacy schemaVersion (${lesson.schemaVersion ?? 1}); upgrade to v2`,
      });
    }
    if (lesson.qualityStatus && !ALLOWED_QUALITY_STATUSES.has(lesson.qualityStatus)) {
      issues.push({
        severity: 'error',
        category: 'schema_version',
        code: lesson.slug,
        message: `Lesson ${lesson.slug} has invalid qualityStatus: ${lesson.qualityStatus}`,
      });
    }
    if (lesson.tier && !ALLOWED_TIERS.has(lesson.tier)) {
      issues.push({
        severity: 'error',
        category: 'schema_version',
        code: lesson.slug,
        message: `Lesson ${lesson.slug} has invalid tier: ${lesson.tier}`,
      });
    }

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

    if (lesson.references) {
      for (const ref of lesson.references) {
        if (!hasBothLanguages(ref.title) || !isValidHttpsUrl(ref.url)) {
          issues.push({
            severity: 'error',
            category: 'missing_source',
            code: lesson.slug,
            message: `Lesson ${lesson.slug} has invalid primary source reference URL (${ref.url}) or missing bilingual title`,
          });
        }
      }
    } else if (lesson.qualityStatus === 'approved' || lesson.qualityStatus === 'published') {
      issues.push({
        severity: 'warning',
        category: 'missing_source',
        code: lesson.slug,
        message: `Approved/Published lesson ${lesson.slug} should include structured primary documentation references[]`,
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

    if (lesson.osAdaptive) {
      const winLesson = lesson.osVariants?.windows;
      if (!winLesson || !hasBothLanguages(winLesson.title) || !hasBothLanguages(winLesson.subtitle)) {
        issues.push({
          severity: 'error',
          category: 'missing_translation',
          code: lesson.slug,
          path: 'osVariants.windows',
          message: `OS-adaptive lesson ${lesson.slug} must provide bilingual osVariants.windows title and subtitle`,
        });
      }
    }

    validateLessonBlocks(lesson, bundle, blockIds, issues);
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
    if (ex.osVariants?.windows) {
      const winEx = ex.osVariants.windows;
      if (winEx.title && !hasBothLanguages(winEx.title)) {
        issues.push({ severity: 'error', category: 'missing_translation', code: ex.id, message: `Exercise ${ex.id} osVariants.windows.title must be bilingual` });
      }
      if (winEx.hints && winEx.hints.some((h) => !hasBothLanguages(h))) {
        issues.push({ severity: 'error', category: 'missing_translation', code: ex.id, message: `Exercise ${ex.id} osVariants.windows.hints must be bilingual` });
      }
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
    if (!q.hints || q.hints.length < 2 || q.hints.some((h) => !hasBothLanguages(h))) {
      issues.push({ severity: 'error', category: 'missing_pedagogy', code: q.id, message: `Question ${q.id} requires at least 2 complete bilingual progressive hints` });
    } else if (q.hints.length < 3 && (q.qualityStatus === 'approved' || q.qualityStatus === 'published')) {
      issues.push({ severity: 'warning', category: 'missing_pedagogy', code: q.id, message: `Approved question ${q.id} should include 3-tier progressive hints` });
    }

    if (q.type === 'short_answer') {
      if (!q.rubricChecklist || q.rubricChecklist.length === 0 || q.rubricChecklist.some((r) => !hasBothLanguages(r))) {
        issues.push({ severity: 'error', category: 'missing_pedagogy', code: q.id, message: `Short-answer question ${q.id} missing bilingual rubricChecklist` });
      }
    } else if (q.type === 'matching') {
      if (!q.matchingPairs || q.matchingPairs.length < 2) {
        issues.push({ severity: 'error', category: 'missing_pedagogy', code: q.id, message: `Matching question ${q.id} requires at least 2 pairs` });
      } else {
        const pairIds = new Set<string>();
        for (const pair of q.matchingPairs) {
          if (pairIds.has(pair.id)) {
            issues.push({ severity: 'error', category: 'duplicate_id', code: q.id, message: `Duplicate matching pair id ${pair.id} in ${q.id}` });
          }
          pairIds.add(pair.id);
          if (!hasBothLanguages(pair.left) || !hasBothLanguages(pair.right)) {
            issues.push({ severity: 'error', category: 'missing_translation', code: q.id, message: `Matching pair ${pair.id} in ${q.id} missing bilingual left/right text` });
          }
        }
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

/**
 * Validates an authored draft lesson JSON object in isolation for Author Preview Studio.
 */
export function validateSingleLessonDraft(
  rawLesson: unknown,
  existingContext: Pick<ContentBundle, 'courses' | 'questionsById' | 'exercisesById' | 'projects'> & {
    validLabSlugs?: string[];
  }
): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  const candidate = rawLesson as Partial<Lesson> | null | undefined;
  if (
    !candidate ||
    typeof candidate !== 'object' ||
    Array.isArray(candidate) ||
    typeof candidate.slug !== 'string' ||
    !candidate.slug.trim() ||
    !Array.isArray(candidate.blocks)
  ) {
    return [
      {
        severity: 'error',
        category: 'schema_version',
        code: 'draft',
        path: 'root',
        message: 'Draft must be a valid Lesson JSON object (not an array) with non-empty slug and blocks[]',
      },
    ];
  }
  const lesson = candidate as Lesson;
  if (lesson.blocks.length === 0) {
    issues.push({
      severity: 'error',
      category: 'missing_pedagogy',
      code: lesson.slug,
      path: 'blocks',
      message: 'Lesson draft must include at least 1 block in blocks[]',
    });
  }
  if ((lesson.schemaVersion ?? 1) < 2) {
    issues.push({
      severity: 'warning',
      category: 'schema_version',
      code: lesson.slug,
      path: 'schemaVersion',
      message: 'schemaVersion < 2 (recommended: schemaVersion: 2)',
    });
  }
  const courseCodes = new Set(existingContext.courses.map((c) => c.code));
  const courseSlugs = new Set(existingContext.courses.map((c) => c.slug));
  if (!lesson.courseCode || !courseCodes.has(lesson.courseCode)) {
    issues.push({
      severity: 'error',
      category: 'invalid_reference',
      code: lesson.slug,
      path: 'courseCode',
      message: `Unknown or missing courseCode "${String(lesson.courseCode ?? '')}"`,
    });
  }
  if (!lesson.courseSlug || !courseSlugs.has(lesson.courseSlug)) {
    issues.push({
      severity: 'error',
      category: 'invalid_reference',
      code: lesson.slug,
      path: 'courseSlug',
      message: `Unknown or missing courseSlug "${String(lesson.courseSlug ?? '')}"`,
    });
  }
  if (!hasBothLanguages(lesson.title) || !hasBothLanguages(lesson.subtitle)) {
    issues.push({
      severity: 'error',
      category: 'missing_translation',
      code: lesson.slug,
      path: 'title / subtitle',
      message: 'Missing bilingual title or subtitle',
    });
  }
  if (!hasBothLanguages(lesson.sourceRef)) {
    issues.push({
      severity: 'error',
      category: 'missing_source',
      code: lesson.slug,
      path: 'sourceRef',
      message: 'Missing bilingual sourceRef',
    });
  }
  if (lesson.references !== undefined) {
    if (!Array.isArray(lesson.references)) {
      issues.push({
        severity: 'error',
        category: 'missing_source',
        code: lesson.slug,
        path: 'references',
        message: 'references must be an array of { title: { ar, en }, url }',
      });
    } else {
      lesson.references.forEach((ref, refIdx) => {
        if (!ref || !hasBothLanguages(ref.title) || !isValidHttpsUrl(ref.url)) {
          issues.push({
            severity: 'error',
            category: 'missing_source',
            code: lesson.slug,
            path: `references[${refIdx}]`,
            message: `Reference at index ${refIdx} must include bilingual title and a valid https:// URL`,
          });
        }
      });
    }
  }
  const validLabs = new Set(existingContext.validLabSlugs ?? DEFAULT_LAB_SLUGS);
  if (lesson.nextLabSlug && !validLabs.has(lesson.nextLabSlug)) {
    issues.push({
      severity: 'error',
      category: 'invalid_reference',
      code: lesson.slug,
      path: 'nextLabSlug',
      message: `Invalid nextLabSlug "${lesson.nextLabSlug}"`,
    });
  }
  if (lesson.osAdaptive) {
    const winLesson = lesson.osVariants?.windows;
    if (!winLesson || !hasBothLanguages(winLesson.title) || !hasBothLanguages(winLesson.subtitle)) {
      issues.push({
        severity: 'error',
        category: 'missing_translation',
        code: lesson.slug,
        path: 'osVariants.windows',
        message: `OS-adaptive lesson ${lesson.slug} must provide bilingual osVariants.windows title and subtitle`,
      });
    }
  }
  validateLessonBlocks(lesson, existingContext, new Set(), issues);
  return issues;
}
