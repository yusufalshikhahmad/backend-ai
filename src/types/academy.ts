export type Language = 'ar' | 'en';
export type ThemeMode = 'dark' | 'light';

export type CourseStatus =
  | 'not_started'
  | 'available'
  | 'in_progress'
  | 'practiced'
  | 'mastered'
  | 'locked';

export type LessonMasteryLevel =
  | 'not_started'
  | 'opened'
  | 'studied'
  | 'practiced'
  | 'completed'
  | 'mastered';

export type ContentQualityStatus = 'draft' | 'in_review' | 'approved' | 'published';
export type ContentTier = 'core' | 'practice' | 'enrichment' | 'reference';
export type EnvironmentScope = 'simulated' | 'host_command_reference' | 'mixed';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface SourceReference {
  title: LocalizedText;
  url: string;
  publisher?: string;
  verifiedAt?: string;
  note?: LocalizedText;
  awaitingVerification?: boolean;
}

export interface CourseModule {
  id: string;
  title: LocalizedText;
  lessonSlug?: string;
  labSlug?: string;
  estimatedMinutes: number;
}

export interface Course {
  id: string;
  code: string;
  slug: string;
  semester: 1 | 2 | 3 | 4;
  title: LocalizedText;
  purpose: LocalizedText;
  prerequisitesRequired: string[];
  prerequisitesRecommended: string[];
  verifiedSource: boolean;
  modules: CourseModule[];
  primaryLessonSlug?: string;
  primaryLabSlug?: string;
}

export type BlockType =
  | 'outcome'
  | 'text'
  | 'callout'
  | 'diagram'
  | 'code'
  | 'code_trace'
  | 'interactive_viz'
  | 'prediction'
  | 'terminal_sim'
  | 'quiz'
  | 'matching'
  | 'flashcards'
  | 'misconceptions'
  | 'reflection'
  | 'project_link'
  | 'project_checkpoint'
  | 'instructor_note'
  | 'source';

export const ALLOWED_BLOCK_TYPES: readonly BlockType[] = [
  'outcome',
  'text',
  'callout',
  'diagram',
  'code',
  'code_trace',
  'interactive_viz',
  'prediction',
  'terminal_sim',
  'quiz',
  'matching',
  'flashcards',
  'misconceptions',
  'reflection',
  'project_link',
  'project_checkpoint',
  'instructor_note',
  'source',
];

export type DiagramId =
  | 'linux-tree'
  | 'env-flow'
  | 'permissions-pipes'
  | 'service-debug'
  | 'python-toolchain'
  | 'gpu-cuda-stack'
  | 'local-ai-infra'
  | 'rag-flow'
  | 'agent-loop';

export type InteractiveVizId =
  | 'filesystem-explorer'
  | 'secret-leak-sim'
  | 'venv-uv-compare'
  | 'cpu-gpu-device'
  | 'docker-lifecycle'
  | 'local-ai-stack';

export const ALLOWED_INTERACTIVE_VIZ_IDS: readonly InteractiveVizId[] = [
  'filesystem-explorer',
  'secret-leak-sim',
  'venv-uv-compare',
  'cpu-gpu-device',
  'docker-lifecycle',
  'local-ai-stack',
];

export interface CodeTraceLine {
  code: string;
  explanation: LocalizedText;
  stateTag?: string;
}

export interface FlashcardItem {
  id: string;
  front: LocalizedText;
  back: LocalizedText;
  tag?: string;
}

export interface LessonBlock {
  id: string;
  type: BlockType;
  tier?: ContentTier;
  environmentScope?: EnvironmentScope;
  title: LocalizedText;
  body?: LocalizedText;
  items?: LocalizedText[];
  calloutTone?: 'info' | 'warning' | 'tip';
  code?: string;
  language?: string;
  diagramId?: DiagramId;
  codeTraceConfig?: {
    language: string;
    steps: CodeTraceLine[];
    summary: LocalizedText;
  };
  interactiveVizConfig?: {
    vizId: InteractiveVizId;
    goal: LocalizedText;
  };
  flashcards?: FlashcardItem[];
  misconceptions?: Array<{
    mistake: LocalizedText;
    correction: LocalizedText;
  }>;
  predictionConfig?: {
    prompt: LocalizedText;
    snippet: string;
    options: LocalizedText[];
    correctIndex: number;
    hint: LocalizedText;
    explanation: LocalizedText;
  };
  terminalConfig?: {
    exerciseId?: string;
    goal: LocalizedText;
    expectedPath?: string;
    requiredFiles?: string[];
    requiredCommands?: string[];
    hints: LocalizedText[];
  };
  quizQuestionId?: string;
  projectLinkConfig?: {
    projectSlug: string;
    milestoneId: string;
    rationale: LocalizedText;
  };
  projectCheckpointConfig?: {
    projectSlug: string;
    milestoneId: string;
    summary: LocalizedText;
  };
  instructorNoteConfig?: {
    pedagogyGoal: LocalizedText;
    pacingTip: LocalizedText;
    commonStumble: LocalizedText;
  };
}

export interface Lesson {
  schemaVersion?: number;
  id: string;
  slug: string;
  courseCode: string;
  courseSlug: string;
  qualityStatus?: ContentQualityStatus;
  tier?: ContentTier;
  environmentScope?: EnvironmentScope;
  title: LocalizedText;
  subtitle: LocalizedText;
  estimatedMinutes: number;
  prerequisites?: LocalizedText[];
  verifiedSource: boolean;
  sourceRef: LocalizedText;
  references?: SourceReference[];
  instructorNote?: LocalizedText;
  blocks: LessonBlock[];
  nextLessonSlug?: string;
  nextLabSlug?: string;
}

export interface TerminalSeedFile {
  path: string;
  content: string;
  mode?: string;
}

export interface TerminalValidationRules {
  requiredFiles?: string[];
  fileContentChecks?: Array<{ path: string; includes: string }>;
  requiredModes?: Array<{ path: string; mode: string }>;
  requiredEnv?: Record<string, string>;
  requiredCwd?: string;
  requiredCommands?: string[];
}

export interface TerminalExercise {
  id: string;
  courseCode: string;
  lessonSlug: string;
  environmentScope?: EnvironmentScope;
  title: LocalizedText;
  learningObjective: LocalizedText;
  instructions: LocalizedText[];
  allowedCommands: string[];
  expectedResult: LocalizedText;
  hints: LocalizedText[];
  completionExplanation: LocalizedText;
  initialCwd: string;
  initialEnv: Record<string, string>;
  initialFiles?: TerminalSeedFile[];
  validationRules: TerminalValidationRules;
}

export type QuestionType =
  | 'single_choice'
  | 'multiple_select'
  | 'ordering'
  | 'matching'
  | 'short_answer';

export interface MatchingPair {
  id: string;
  left: LocalizedText;
  right: LocalizedText;
}

export interface QuizQuestion {
  id: string;
  lessonId: string;
  courseCode: string;
  qualityStatus?: ContentQualityStatus;
  type: QuestionType;
  assessmentMode?: 'objective' | 'self_rubric';
  difficulty: 'foundational' | 'applied' | 'architectural';
  skillTags: string[];
  sourceRef: string;
  references?: SourceReference[];
  prompt: LocalizedText;
  options?: LocalizedText[];
  correctIndices?: number[];
  matchingPairs?: MatchingPair[];
  rubricChecklist?: LocalizedText[];
  hints: LocalizedText[];
  explanation: LocalizedText;
  misconceptionNote: LocalizedText;
}

export interface AttemptRecord {
  questionId: string;
  correctness: 'correct' | 'partial' | 'incorrect';
  assessmentMode?: 'objective' | 'self_rubric';
  hintCount: number;
  timestamp: number;
  nextReviewAt: number;
  intervalDays: number;
  isDemo?: boolean;
}

export interface AttemptHistoryEntry {
  id: string;
  questionId: string;
  correctness: 'correct' | 'partial' | 'incorrect';
  assessmentMode: 'objective' | 'self_rubric';
  hintCount: number;
  timestamp: number;
  intervalDays: number;
  isDemo?: boolean;
}

export interface ReviewSchedulerConfig {
  incorrectIntervalDays: number;
  hintAssistedIntervalDays: number;
  cleanBaseDays: number;
  maxIntervalDays: number;
  prioritizeFailed: boolean;
}

export interface ProjectMilestone {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  linkedLessonSlug?: string;
  linkedExerciseIds?: string[];
  acceptanceCriteria?: LocalizedText[];
  deliverables: LocalizedText[];
}

export interface ProjectBrief {
  id: string;
  slug: string;
  courseCode: string;
  qualityStatus?: ContentQualityStatus;
  title: LocalizedText;
  summary: LocalizedText;
  scenario?: LocalizedText;
  expectedOutcome?: LocalizedText;
  verifiedSource: boolean;
  prerequisites: string[];
  milestones: ProjectMilestone[];
  rubric: LocalizedText[];
  reflectionQuestions?: LocalizedText[];
  references?: SourceReference[];
}

export interface ProjectProgress {
  completedMilestones: string[];
  completedDeliverables: string[];
  artifactUrl: string;
  reflectionNote: string;
  submittedAt?: number;
}

export interface LearnerState {
  schemaVersion: number;
  completedBlockIds: Record<string, string[]>;
  openedLessons: Record<string, number>;
  lastVisitedLessonSlug: string;
  lastVisitedBlockIndex: Record<string, number>;
  reflections: Record<string, string>;
  attempts: Record<string, AttemptRecord>;
  attemptHistory: AttemptHistoryEntry[];
  reviewConfig: ReviewSchedulerConfig;
  completedLabs: string[];
  completedExercises: string[];
  projects: Record<string, ProjectProgress>;
  demoReviewLoaded: boolean;
}

export interface CourseEvaluation {
  status: CourseStatus;
  missingRequiredPrereqs: string[];
  missingRecommendedPrereqs: string[];
  hasPublishedContent: boolean;
}
