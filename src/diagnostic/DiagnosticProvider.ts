import type {
  AnswerResult,
  Category,
  Choice,
  DiagnosticSession,
  ExamLevel,
  PlanStep,
  Question,
  Readiness,
  WeakArea,
} from './types';

/**
 * The one seam between this app and wherever diagnostic data actually lives.
 *
 * Every WebMCP tool and every UI component talks to this interface and nothing
 * else. Today the only implementation is MockProvider, which runs fully in the
 * browser on sample data. Swapping in a real API provider is a one line change
 * in src/diagnostic/index.ts.
 *
 * Rules for any implementation:
 * - Never return the answer key for a question that has not been answered.
 * - Every method is async, because the real one will be.
 * - Throw a plain Error with a human readable message on invalid input. The
 *   tool layer turns that into an MCP style error response.
 */
export interface DiagnosticProvider {
  /** Human readable name shown in the UI so a demo never lies about its data source. */
  readonly label: string;

  /** Begin a diagnostic for an exam level. Returns the session handle. */
  startDiagnostic(examLevel: ExamLevel): Promise<DiagnosticSession>;

  /** The question the learner is currently on, or null when the diagnostic is finished. */
  getCurrentQuestion(sessionId: string): Promise<Question | null>;

  /** Score one answer and advance the session. */
  submitAnswer(sessionId: string, choice: Choice): Promise<AnswerResult>;

  /** The readiness estimate as of right now. */
  getReadiness(sessionId: string): Promise<Readiness>;

  /** Content areas ordered weakest first. Only areas with at least one attempt. */
  getWeakAreas(sessionId: string): Promise<WeakArea[]>;

  /** An ordered study plan derived from the current weak areas. */
  buildStudyPlan(sessionId: string): Promise<PlanStep[]>;

  /** One extra practice question in a content area, outside the diagnostic flow. */
  getPracticeQuestion(sessionId: string | null, category: Category): Promise<Question>;

  /** Reveal the key for a practice question once the learner has committed to an answer. */
  gradePracticeQuestion(
    questionId: string,
    choice: Choice,
  ): Promise<{ correct: boolean; correctChoice: Choice; explanation: string }>;
}
