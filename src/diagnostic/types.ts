/**
 * Core domain types for the study diagnostic.
 *
 * These types are the contract between the data layer (DiagnosticProvider),
 * the WebMCP tools, and the UI. Day 1 they are served by MockProvider.
 * Day 2 a real API provider implements the same interface and nothing
 * above this layer has to change.
 */

export type ExamLevel = 'LBSW' | 'LMSW' | 'LCSW';

export const EXAM_LEVELS: ExamLevel[] = ['LBSW', 'LMSW', 'LCSW'];

export type Choice = 'A' | 'B' | 'C' | 'D';

export const CHOICES: Choice[] = ['A', 'B', 'C', 'D'];

/** The four broad content areas we group questions into. */
export type Category =
  | 'Human Development and Diversity'
  | 'Assessment and Diagnosis'
  | 'Interventions and Case Management'
  | 'Professional Ethics and Values';

export const CATEGORIES: Category[] = [
  'Human Development and Diversity',
  'Assessment and Diagnosis',
  'Interventions and Case Management',
  'Professional Ethics and Values',
];

export interface QuestionOption {
  key: Choice;
  text: string;
}

export interface Question {
  id: string;
  category: Category;
  /** Rough difficulty on a 0-1 scale, used by the mock readiness math. */
  difficulty: number;
  stem: string;
  options: QuestionOption[];
}

/** A question plus the answer key. Never leaves the data layer. */
export interface AnsweredQuestion extends Question {
  correct: Choice;
  explanation: string;
  /** What the item is actually testing, said plainly. */
  testingPoint: string;
  /** The distractor most candidates fall for, surfaced when the learner was right. */
  commonTrap: Choice;
  /**
   * Per option tutoring rationale. For the keyed option, why it holds. For each
   * distractor, why it pulls people in and where it breaks.
   */
  optionRationales: Record<Choice, string>;
}

/** The tutoring breakdown returned by explain_reasoning. */
export interface Reasoning {
  questionId: string;
  category: Category;
  stem: string;
  answer: Choice;
  correctChoice: Choice;
  wasCorrect: boolean;
  testingPoint: string;
  /** Why the keyed option is the keyed option. */
  whyCorrect: string;
  /** Why the answer given is tempting, and where it breaks. Null when they were right. */
  whyTempting: string | null;
  /** The distractor most people fall for, offered when the learner was right. */
  commonTrap: { choice: Choice; rationale: string } | null;
}

export type PrescriptionStatus = 'ok' | 'exam_today' | 'past';

/**
 * Themes for the weeks after every weak content area has had its own week.
 * They rotate rather than repeating, because "mixed review" three weeks running
 * is not a plan, it is a gap in one.
 */
export type WeekTheme =
  | 'Weakest area deep dive'
  | 'Timed mixed sets'
  | 'Flashcard consolidation'
  | 'Second pass on missed items'
  | 'Timed simulation and taper';

export const ROTATING_THEMES: WeekTheme[] = [
  'Weakest area deep dive',
  'Timed mixed sets',
  'Flashcard consolidation',
  'Second pass on missed items',
];

export interface PrescriptionWeek {
  weekNumber: number;
  /** ISO date, YYYY-MM-DD. */
  startDate: string;
  endDate: string;
  focus: Category | WeekTheme;
  goal: string;
  sessions: string[];
  targetHours: number;
}

export interface Prescription {
  status: PrescriptionStatus;
  examDate: string;
  daysUntilExam: number;
  weeks: PrescriptionWeek[];
  totalHours: number;
  /** Plain language framing the agent should say out loud. */
  headline: string;
  note: string | null;
  basedOn: Category[];
}

export interface DiagnosticSession {
  sessionId: string;
  examLevel: ExamLevel;
  totalQuestions: number;
  startedAt: string;
}

export interface AnswerResult {
  questionId: string;
  choice: Choice;
  correct: boolean;
  correctChoice: Choice;
  explanation: string;
  category: Category;
  progress: Progress;
}

export interface Progress {
  answered: number;
  total: number;
  remaining: number;
  complete: boolean;
}

export type ReadinessBand = 'Building' | 'Developing' | 'Approaching' | 'Exam Ready';

export interface Readiness {
  /** 0-100. */
  score: number;
  band: ReadinessBand;
  /** Whether enough questions are answered for the number to mean much. */
  provisional: boolean;
  answered: number;
  total: number;
  summary: string;
}

export interface WeakArea {
  category: Category;
  correct: number;
  attempted: number;
  /** 0-100 accuracy in this category. */
  accuracy: number;
  /** 1 = weakest. */
  rank: number;
}

export interface PlanStep {
  order: number;
  category: Category;
  title: string;
  action: string;
  estimatedMinutes: number;
}
