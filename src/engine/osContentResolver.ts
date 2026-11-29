import {
  LearnerOsProfile,
  Lesson,
  LessonBlock,
  OsTrack,
  ProjectBrief,
  ProjectMilestone,
  QuizQuestion,
  ShellMode,
  TerminalExercise,
  WindowsShellPreference,
} from '../types/academy';

type OsInput = OsTrack | LearnerOsProfile;

function extractOsParams(
  osOrProfile: OsInput,
  windowsMode: WindowsShellPreference = 'powershell_with_wsl_bridge'
): { osTrack: OsTrack; windowsMode: WindowsShellPreference } {
  if (typeof osOrProfile === 'string') {
    return { osTrack: osOrProfile, windowsMode };
  }
  return {
    osTrack: osOrProfile.track,
    windowsMode: osOrProfile.windowsMode,
  };
}

/**
 * Resolves the active interactive shell mode from the learner's OS profile.
 * Learners on Windows with WSL2 Ubuntu mode run Linux Bash commands while retaining WSL2 bridge tips.
 */
export function getEffectiveShellMode(
  osTrack: OsTrack,
  windowsMode: WindowsShellPreference = 'powershell_with_wsl_bridge'
): ShellMode {
  if (osTrack === 'windows' && windowsMode === 'powershell_with_wsl_bridge') {
    return 'powershell';
  }
  return 'bash';
}

/**
 * Formats a canonical virtual POSIX path for display in the active shell.
 */
export function formatPathForShell(posixPath: string, shellMode: ShellMode): string {
  if (shellMode === 'bash') return posixPath;
  const normalized = posixPath.startsWith('/home/engineer')
    ? 'C:\\Users\\engineer' + posixPath.slice('/home/engineer'.length)
    : 'C:' + posixPath;
  return normalized.replace(/\//g, '\\');
}

/**
 * Pure block resolver: merges partial OS overrides without ever changing block.id, block.type,
 * quizQuestionId, or terminalConfig.exerciseId so mastery and progress stay 100% unified across OS switches.
 */
export function resolveLessonBlockForOs(
  block: LessonBlock,
  osOrProfile: OsInput,
  explicitWindowsMode?: WindowsShellPreference
): LessonBlock {
  const { osTrack, windowsMode } = extractOsParams(osOrProfile, explicitWindowsMode);
  const effectiveContentOs: OsTrack =
    osTrack === 'windows' && windowsMode === 'wsl2_ubuntu' ? 'linux' : osTrack;

  const override = block.osVariants?.[effectiveContentOs];
  const wslTip =
    osTrack === 'windows' && windowsMode === 'wsl2_ubuntu'
      ? block.osVariants?.windows?.crossOsTip
      : undefined;

  if (!override && !wslTip) {
    return block;
  }

  return {
    ...block,
    title: override?.title ?? block.title,
    body: override?.body ?? block.body,
    items: override?.items ?? block.items,
    language: override?.language ?? block.language,
    code: override?.code ?? block.code,
    codeTraceConfig: override?.codeTraceConfig ?? block.codeTraceConfig,
    interactiveVizConfig:
      override?.interactiveVizConfig && block.interactiveVizConfig
        ? {
            vizId: override.interactiveVizConfig.vizId ?? block.interactiveVizConfig.vizId,
            goal: override.interactiveVizConfig.goal,
          }
        : block.interactiveVizConfig,
    predictionConfig: override?.predictionConfig ?? block.predictionConfig,
    terminalConfig: override?.terminalConfig
      ? {
          ...block.terminalConfig,
          ...override.terminalConfig,
          exerciseId: block.terminalConfig?.exerciseId ?? override.terminalConfig.exerciseId,
        }
      : block.terminalConfig,
    misconceptions: override?.misconceptions ?? block.misconceptions,
    flashcards: override?.flashcards ?? block.flashcards,
    instructorNoteConfig: override?.instructorNoteConfig ?? block.instructorNoteConfig,
    crossOsTip: override?.crossOsTip ?? wslTip ?? block.crossOsTip,
  };
}

/**
 * Resolves an entire lesson for the learner's selected OS track.
 * Preserves canonical IDs, slugs, and total block list invariants.
 */
export function resolveLessonForOs(
  lesson: Lesson,
  osOrProfile: OsInput,
  explicitWindowsMode?: WindowsShellPreference
): Lesson {
  const { osTrack, windowsMode } = extractOsParams(osOrProfile, explicitWindowsMode);
  const effectiveContentOs: OsTrack =
    osTrack === 'windows' && windowsMode === 'wsl2_ubuntu' ? 'linux' : osTrack;
  const lessonOverride = lesson.osVariants?.[effectiveContentOs];
  const wslBridgeNote =
    osTrack === 'windows'
      ? lesson.osVariants?.windows?.wslBridgeNote ?? lesson.wslBridgeNote
      : lesson.wslBridgeNote;

  const filteredBlocks = lesson.blocks
    .filter((blk) => !blk.applicableOs || blk.applicableOs.includes(osTrack))
    .map((blk) => resolveLessonBlockForOs(blk, osTrack, windowsMode));

  return {
    ...lesson,
    title: lessonOverride?.title ?? lesson.title,
    subtitle: lessonOverride?.subtitle ?? lesson.subtitle,
    sourceRef: lessonOverride?.sourceRef ?? lesson.sourceRef,
    instructorNote: lessonOverride?.instructorNote ?? lesson.instructorNote,
    wslBridgeNote,
    blocks: filteredBlocks,
  };
}

export function resolveQuestionForOs(
  question: QuizQuestion,
  osOrProfile: OsInput,
  explicitWindowsMode?: WindowsShellPreference
): QuizQuestion {
  const { osTrack, windowsMode } = extractOsParams(osOrProfile, explicitWindowsMode);
  const effectiveContentOs: OsTrack =
    osTrack === 'windows' && windowsMode === 'wsl2_ubuntu' ? 'linux' : osTrack;
  const override = question.osVariants?.[effectiveContentOs];
  if (!override) return question;

  return {
    ...question,
    prompt: override.prompt ?? question.prompt,
    options: override.options ?? question.options,
    matchingPairs: override.matchingPairs ?? question.matchingPairs,
    hints: override.hints ?? question.hints,
    explanation: override.explanation ?? question.explanation,
    misconceptionNote: override.misconceptionNote ?? question.misconceptionNote,
  };
}

export function resolveExerciseForOs(
  exercise: TerminalExercise,
  osOrProfile: OsInput,
  explicitWindowsMode?: WindowsShellPreference
): TerminalExercise {
  const { osTrack, windowsMode } = extractOsParams(osOrProfile, explicitWindowsMode);
  const effectiveContentOs: OsTrack =
    osTrack === 'windows' && windowsMode === 'wsl2_ubuntu' ? 'linux' : osTrack;
  const override = exercise.osVariants?.[effectiveContentOs];
  if (!override) return exercise;

  return {
    ...exercise,
    title: override.title ?? exercise.title,
    learningObjective: override.learningObjective ?? exercise.learningObjective,
    instructions: override.instructions ?? exercise.instructions,
    allowedCommands: override.allowedCommands ?? exercise.allowedCommands,
    expectedResult: override.expectedResult ?? exercise.expectedResult,
    hints: override.hints ?? exercise.hints,
    completionExplanation: override.completionExplanation ?? exercise.completionExplanation,
    quickCommands: override.quickCommands ?? exercise.quickCommands,
  };
}

export function resolveProjectForOs(
  project: ProjectBrief,
  osOrProfile: OsInput,
  explicitWindowsMode?: WindowsShellPreference
): ProjectBrief {
  const { osTrack, windowsMode } = extractOsParams(osOrProfile, explicitWindowsMode);
  const effectiveContentOs: OsTrack =
    osTrack === 'windows' && windowsMode === 'wsl2_ubuntu' ? 'linux' : osTrack;
  const override = project.osVariants?.[effectiveContentOs];

  const resolvedMilestones: ProjectMilestone[] = project.milestones.map((ms) => {
    const msOverride = ms.osVariants?.[effectiveContentOs];
    if (!msOverride) return ms;
    return {
      ...ms,
      title: msOverride.title ?? ms.title,
      description: msOverride.description ?? ms.description,
      acceptanceCriteria: msOverride.acceptanceCriteria ?? ms.acceptanceCriteria,
      deliverables: msOverride.deliverables ?? ms.deliverables,
    };
  });

  if (!override) {
    return {
      ...project,
      milestones: resolvedMilestones,
    };
  }

  return {
    ...project,
    title: override.title ?? project.title,
    summary: override.summary ?? project.summary,
    scenario: override.scenario ?? project.scenario,
    expectedOutcome: override.expectedOutcome ?? project.expectedOutcome,
    rubric: override.rubric ?? project.rubric,
    milestones: resolvedMilestones,
  };
}
