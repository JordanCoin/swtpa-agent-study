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
