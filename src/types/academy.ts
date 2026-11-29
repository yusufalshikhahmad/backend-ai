export type Language = 'ar' | 'en';
export type ThemeMode = 'dark' | 'light';

export type CourseStatus =
  | 'not_started'
  | 'available'
  | 'in_progress'
  | 'practiced'
  | 'mastered'
  | 'locked';

export interface LocalizedText {
  ar: string;
  en: string;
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
  | 'prediction'
  | 'terminal_sim'
  | 'quiz'
  | 'misconceptions'
  | 'reflection'
  | 'project_link'
  | 'source';

export const ALLOWED_BLOCK_TYPES: readonly BlockType[] = [
  'outcome',
  'text',
  'callout',
  'diagram',
  'code',
  'prediction',
  'terminal_sim',
  'quiz',
  'misconceptions',
  'reflection',
  'project_link',
  'source',
];

export type DiagramId =
  | 'linux-tree'
  | 'env-flow'
  | 'permissions-pipes'
  | 'service-debug'
  | 'rag-flow'
  | 'agent-loop';

export interface LessonBlock {
  id: string;
  type: BlockType;
  title: LocalizedText;
  body?: LocalizedText;
  items?: LocalizedText[];
  calloutTone?: 'info' | 'warning' | 'tip';
  code?: string;
  language?: string;
  diagramId?: DiagramId;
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
}

export interface Lesson {
  id: string;
  slug: string;
  courseCode: string;
  courseSlug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  estimatedMinutes: number;
  verifiedSource: boolean;
  sourceRef: LocalizedText;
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

export type QuestionType = 'single_choice' | 'multiple_select' | 'ordering' | 'short_answer';

export interface QuizQuestion {
  id: string;
  lessonId: string;
  courseCode: string;
  type: QuestionType;
  assessmentMode?: 'objective' | 'self_rubric';
  difficulty: 'foundational' | 'applied' | 'architectural';
  skillTags: string[];
  sourceRef: string;
  prompt: LocalizedText;
  options?: LocalizedText[];
  correctIndices?: number[]; // For single_choice ([idx]) or multiple_select ([i1, i2]) or ordering (target index order)
  rubricChecklist?: LocalizedText[]; // For short_answer self-rubric (never claimed as automated grading)
  hints: [LocalizedText, LocalizedText];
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
  title: LocalizedText;
  summary: LocalizedText;
  scenario?: LocalizedText;
  expectedOutcome?: LocalizedText;
  verifiedSource: boolean;
  prerequisites: string[];
  milestones: ProjectMilestone[];
  rubric: LocalizedText[];
  reflectionQuestions?: LocalizedText[];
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
  completedBlockIds: Record<string, string[]>; // lessonSlug -> blockIds
  lastVisitedLessonSlug: string;
  lastVisitedBlockIndex: Record<string, number>;
  reflections: Record<string, string>;
  attempts: Record<string, AttemptRecord>;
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
