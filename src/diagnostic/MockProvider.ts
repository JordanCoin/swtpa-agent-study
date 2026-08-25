import { DIAGNOSTIC_ORDER, SAMPLE_QUESTIONS } from '../data/sampleQuestions';
import type { DiagnosticProvider } from './DiagnosticProvider';
import type {
  AnsweredQuestion,
  AnswerResult,
  Category,
  Choice,
  DiagnosticSession,
  ExamLevel,
  PlanStep,
  Progress,
  Question,
  Readiness,
  ReadinessBand,
  WeakArea,
} from './types';
import { CATEGORIES } from './types';

interface AnswerRow {
  questionId: string;
  category: Category;
  difficulty: number;
  choice: Choice;
  correct: boolean;
}

interface MockSession {
  sessionId: string;
  examLevel: ExamLevel;
  order: string[];
  index: number;
  answers: AnswerRow[];
  startedAt: string;
  /** Practice question ids already served, so quiz_me varies its picks. */
  served: string[];
}

const PLAN_COPY: Record<Category, { title: string; action: string; minutes: number }> = {
  'Human Development and Diversity': {
    title: 'Rebuild the developmental timeline',
    action:
      'Work through life stage milestones and the theories tied to each, then practice items that ask what is expected at a given age before you practice items that ask what is wrong.',
    minutes: 45,
  },
  'Assessment and Diagnosis': {
    title: 'Drill the diagnostic decision points',
    action:
      'Focus on the criteria that separate look alike diagnoses, especially the time windows. Write the duration thresholds out by hand, then run mixed practice sets.',
    minutes: 60,
  },
  'Interventions and Case Management': {
    title: 'Practice the order of operations',
    action:
      'These items usually ask what comes FIRST. Drill the priority hierarchy of safety, basic needs, then treatment, and say your reason out loud before you look at the answer.',
    minutes: 45,
  },
  'Professional Ethics and Values': {
    title: 'Anchor to the Code, not to instinct',
    action:
      'Review confidentiality limits, dual relationships, and informed consent. For every practice item, name the specific standard that drives the answer before choosing.',
    minutes: 30,
  },
};

function bandFor(score: number): ReadinessBand {
  if (score >= 80) return 'Exam Ready';
  if (score >= 70) return 'Approaching';
  if (score >= 50) return 'Developing';
  return 'Building';
}

function summaryFor(band: ReadinessBand, provisional: boolean): string {
  const tail = provisional
    ? ' This is an early read. Answer more questions to firm it up.'
    : '';
  switch (band) {
    case 'Exam Ready':
      return `You are testing in the range where candidates usually pass. Hold the line and keep the weak areas warm.${tail}`;
    case 'Approaching':
      return `You are close. Closing the gap in your two weakest areas is what moves this number.${tail}`;
    case 'Developing':
      return `The foundation is there and the gaps are specific rather than everywhere. That is a good place to study from.${tail}`;
    case 'Building':
      return `Early days. Content review will move this faster than more practice questions right now.${tail}`;
  }
}

let counter = 0;
function newSessionId(): string {
  counter += 1;
  return `mock-${Date.now().toString(36)}-${counter}`;
}

function stripKey(q: AnsweredQuestion): Question {
  return {
    id: q.id,
    category: q.category,
    difficulty: q.difficulty,
    stem: q.stem,
    options: q.options,
  };
}

/**
 * A faithful in browser stand in for the real diagnostic service.
 *
 * It is deliberately deterministic: same answers in, same readiness out, so a
 * recorded demo is reproducible. All scoring math lives here rather than in the
 * tools, which is exactly where the real API will put it too.
 */
export class MockProvider implements DiagnosticProvider {
  readonly label = 'Mock diagnostic (sample data)';

  private sessions = new Map<string, MockSession>();

  private byId(id: string): AnsweredQuestion {
    const found = SAMPLE_QUESTIONS.find((q) => q.id === id);
    if (!found) throw new Error(`Unknown question: ${id}`);
    return found;
  }

  private session(sessionId: string): MockSession {
    const s = this.sessions.get(sessionId);
    if (!s) {
      throw new Error(
        'No diagnostic is running. Call start_diagnostic with an exam level first.',
      );
    }
    return s;
  }

  private progress(s: MockSession): Progress {
    const answered = s.answers.length;
    const total = s.order.length;
    return {
      answered,
      total,
      remaining: Math.max(0, total - answered),
      complete: answered >= total,
    };
  }

  async startDiagnostic(examLevel: ExamLevel): Promise<DiagnosticSession> {
    const session: MockSession = {
      sessionId: newSessionId(),
      examLevel,
      order: [...DIAGNOSTIC_ORDER],
      index: 0,
      answers: [],
      startedAt: new Date().toISOString(),
      served: [],
    };
    this.sessions.set(session.sessionId, session);
    return {
      sessionId: session.sessionId,
      examLevel: session.examLevel,
      totalQuestions: session.order.length,
      startedAt: session.startedAt,
    };
  }

  async getCurrentQuestion(sessionId: string): Promise<Question | null> {
    const s = this.session(sessionId);
    const id = s.order[s.index];
    if (!id) return null;
    return stripKey(this.byId(id));
  }

  async submitAnswer(sessionId: string, choice: Choice): Promise<AnswerResult> {
    const s = this.session(sessionId);
    const id = s.order[s.index];
    if (!id) {
      throw new Error('The diagnostic is already complete. Call get_readiness for the result.');
    }
    const q = this.byId(id);
    const correct = q.correct === choice;
    s.answers.push({
      questionId: q.id,
      category: q.category,
      difficulty: q.difficulty,
      choice,
      correct,
    });
    s.index += 1;
    return {
      questionId: q.id,
      choice,
      correct,
      correctChoice: q.correct,
      explanation: q.explanation,
      category: q.category,
      progress: this.progress(s),
    };
  }

  async getReadiness(sessionId: string): Promise<Readiness> {
    const s = this.session(sessionId);
    const answered = s.answers.length;
    const total = s.order.length;
    if (answered === 0) {
      return {
        score: 0,
        band: 'Building',
        provisional: true,
        answered,
        total,
        summary: 'No questions answered yet, so there is nothing to estimate from.',
      };
    }

    // Difficulty weighted accuracy. Harder items count for more, so guessing
    // the easy ones right does not inflate the number.
    let earned = 0;
    let possible = 0;
    for (const a of s.answers) {
      const weight = 0.6 + a.difficulty;
      possible += weight;
      if (a.correct) earned += weight;
    }
    const raw = (earned / possible) * 100;

    // Pull an early read toward the middle so two lucky answers do not read
    // as exam ready. The pull fades as the sample grows.
    const confidence = Math.min(1, answered / total);
    const score = Math.round(raw * confidence + 50 * (1 - confidence));
    const band = bandFor(score);
    const provisional = answered < Math.ceil(total * 0.5);

    return {
      score,
      band,
      provisional,
      answered,
      total,
      summary: summaryFor(band, provisional),
    };
  }

  async getWeakAreas(sessionId: string): Promise<WeakArea[]> {
    const s = this.session(sessionId);
    const rows: WeakArea[] = [];
    for (const category of CATEGORIES) {
      const attempts = s.answers.filter((a) => a.category === category);
      if (attempts.length === 0) continue;
      const correct = attempts.filter((a) => a.correct).length;
      rows.push({
        category,
        correct,
        attempted: attempts.length,
        accuracy: Math.round((correct / attempts.length) * 100),
        rank: 0,
      });
    }
    rows.sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted);
    rows.forEach((row, i) => {
      row.rank = i + 1;
    });
    return rows;
  }

  async buildStudyPlan(sessionId: string): Promise<PlanStep[]> {
    const weak = await this.getWeakAreas(sessionId);
    const ordered: Category[] = weak.length
      ? weak.map((w) => w.category)
      : [...CATEGORIES];

    const steps: PlanStep[] = ordered.map((category, i) => {
      const copy = PLAN_COPY[category];
      return {
        order: i + 1,
        category,
        title: copy.title,
        action: copy.action,
        estimatedMinutes: copy.minutes,
      };
    });

    const readiness = await this.getReadiness(sessionId);
    steps.push({
      order: steps.length + 1,
      category: ordered[0] ?? 'Assessment and Diagnosis',
      title: 'Re-test and compare',
      action:
        readiness.band === 'Exam Ready'
          ? 'Take a timed full length practice test to confirm the number holds under fatigue, then schedule the exam.'
          : 'Re-run the diagnostic after the steps above and compare the readiness number. Movement in the weakest area is the signal to watch.',
      estimatedMinutes: 90,
    });

    return steps;
  }

  async getPracticeQuestion(
    sessionId: string | null,
    category: Category,
  ): Promise<Question> {
    const pool = SAMPLE_QUESTIONS.filter((q) => q.category === category);
    if (pool.length === 0) {
      throw new Error(
        `No sample questions exist for "${category}". Valid areas: ${CATEGORIES.join(', ')}.`,
      );
    }
    const s = sessionId ? this.sessions.get(sessionId) ?? null : null;
    const seen = new Set(s ? [...s.served, ...s.answers.map((a) => a.questionId)] : []);
    const fresh = pool.filter((q) => !seen.has(q.id));
    const pick = (fresh.length ? fresh : pool)[0];
    if (s) s.served.push(pick.id);
    return stripKey(pick);
  }

  async gradePracticeQuestion(questionId: string, choice: Choice) {
    const q = this.byId(questionId);
    return {
      correct: q.correct === choice,
      correctChoice: q.correct,
      explanation: q.explanation,
    };
  }
}
