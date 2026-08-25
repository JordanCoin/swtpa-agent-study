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
  Prescription,
  PrescriptionWeek,
  Progress,
  Question,
  Readiness,
  ReadinessBand,
  Reasoning,
  WeakArea,
  WeekTheme,
} from './types';
import { CATEGORIES, ROTATING_THEMES } from './types';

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

/** Per week coaching copy, one entry per content area. */
const WEEK_COPY: Record<Category, { goal: string; sessions: string[] }> = {
  'Human Development and Diversity': {
    goal: 'Know what is expected at each life stage well enough that you can spot what is not.',
    sessions: [
      'Build the developmental timeline by hand, stage by stage, without notes',
      'Practice set: items asking what is normal for an age',
      'Practice set: mixed development items, review every miss out loud',
    ],
  },
  'Assessment and Diagnosis': {
    goal: 'Separate the look alike diagnoses on the details that actually decide them, especially duration.',
    sessions: [
      'Write out duration thresholds for the trauma and mood clusters from memory',
      'Practice set: paired items that differ only by time elapsed',
      'Practice set: mixed diagnosis items under a timer',
    ],
  },
  'Interventions and Case Management': {
    goal: 'Answer FIRST and NEXT questions by priority rather than by instinct.',
    sessions: [
      'Review the priority hierarchy: safety, then basic needs, then treatment',
      'Practice set: FIRST and NEXT items, saying your reason before you look',
      'Practice set: mixed intervention items, note every item you rushed',
    ],
  },
  'Professional Ethics and Values': {
    goal: 'Name the standard that drives the answer before you choose one.',
    sessions: [
      'Review confidentiality limits, dual relationships, and informed consent',
      'Practice set: ethics items, naming the standard for each before answering',
      'Practice set: mixed ethics and boundary items',
    ],
  },
};

/**
 * Copy for the weeks after every weak area has had one of its own.
 *
 * These rotate. Three consecutive weeks all labelled "mixed review" is not a
 * plan, it is the absence of one, and a learner reading it has no idea what to
 * do differently on the Tuesday of week six. Each theme names a different mode
 * of work, and the deep dive points back at whichever area came out weakest.
 */
const THEME_COPY: Record<
  WeekTheme,
  (weakest: Category) => { goal: string; sessions: string[] }
> = {
  'Weakest area deep dive': (weakest) => ({
    goal: `Go back at ${weakest} properly, now that you have seen the rest. This is the area most likely to cost you the exam.`,
    sessions: [
      `Re-read your ${weakest} notes and rewrite them shorter, from memory`,
      `Practice set: ${weakest} only, untimed, explaining every choice out loud`,
      `Practice set: ${weakest} only, timed, then compare where speed changed your answers`,
    ],
  }),
  'Timed mixed sets': () => ({
    goal: 'Build speed and stamina across all content areas at once, which is the condition the real exam creates.',
    sessions: [
      'Timed mixed set, all content areas, no pausing and no lookups',
      'Timed mixed set, then mark every item where you changed your first answer',
      'Review only the changed answers and work out which instinct was right',
    ],
  }),
  'Flashcard consolidation': () => ({
    goal: 'Move the facts you keep re-looking up into recall, so working memory is free for the reasoning.',
    sessions: [
      'Build cards for every duration threshold, criteria set, and ethical standard you have missed',
      'Two short recall passes, morning and evening, rather than one long session',
      'Retire the cards you get right three times running and add new ones from this week',
    ],
  }),
  'Second pass on missed items': () => ({
    goal: 'Return to everything you have gotten wrong so far and find out whether you actually fixed it or just read the explanation.',
    sessions: [
      'Re-answer every item you have missed, from memory, before reading any explanation',
      'Sort the second-pass misses into knowledge gaps and reading errors',
      'Drill the knowledge gaps; for reading errors, practice underlining what the question asks',
    ],
  }),
  'Timed simulation and taper': () => ({
    goal: 'Taper. Consolidate what you already know and build stamina rather than adding content.',
    sessions: [
      'One timed full length practice test, no pausing',
      'Review only the items you missed, and only the reasoning',
      'Stop studying new content 48 hours out',
    ],
  }),
};

/* ----------------------------- date helpers ---------------------------- */

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, n: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

function toISODate(d: Date): string {
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/**
 * Parse an exam date the agent supplies. Accepts YYYY-MM-DD, which is what a
 * calendar integration will hand over, and falls back to anything Date can
 * parse. Local midnight either way, so a timezone never shifts the date by one.
 */
function parseExamDate(raw: string): Date {
  const trimmed = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (iso) {
    const [, y, m, d] = iso;
    const date = new Date(Number(y), Number(m) - 1, Number(d));
    if (
      date.getFullYear() !== Number(y) ||
      date.getMonth() !== Number(m) - 1 ||
      date.getDate() !== Number(d)
    ) {
      throw new Error(`"${raw}" is not a real calendar date.`);
    }
    return date;
  }
  const loose = new Date(trimmed);
  if (Number.isNaN(loose.getTime())) {
    throw new Error(
      `Could not read "${raw}" as a date. Use YYYY-MM-DD, for example 2026-11-14.`,
    );
  }
  return startOfDay(loose);
}

const MAX_WEEKS = 8;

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
    if (!found) {
      throw new Error(
        `Unknown question id "${id}". Use an id returned by get_current_question or quiz_me.`,
      );
    }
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

  async getStudyPrescription(input: {
    examDate: string;
    weakAreas: Category[];
    today?: Date;
  }): Promise<Prescription> {
    const exam = parseExamDate(input.examDate);
    const today = startOfDay(input.today ?? new Date());
    const examISO = toISODate(exam);
    const daysUntilExam = Math.round((exam.getTime() - today.getTime()) / 86_400_000);
    const basedOn = input.weakAreas.length ? input.weakAreas : [...CATEGORIES];

    if (daysUntilExam < 0) {
      const daysAgo = Math.abs(daysUntilExam);
      return {
        status: 'past',
        examDate: examISO,
        daysUntilExam,
        weeks: [],
        totalHours: 0,
        headline: `That date was ${daysAgo} day${daysAgo === 1 ? '' : 's'} ago, so there is nothing to count down to.`,
        note: 'Ask whether they already sat the exam and how it went, or whether they have rescheduled. Call get_study_prescription again with the new date and a plan will be built from it.',
        basedOn,
      };
    }

    if (daysUntilExam === 0) {
      return {
        status: 'exam_today',
        examDate: examISO,
        daysUntilExam,
        weeks: [],
        totalHours: 0,
        headline: 'The exam is today. There is no plan left to run.',
        note: 'Do not start new content today. Light review of their own notes, food, and getting to the test center unhurried will do more than cramming. Wish them well and offer to debrief afterward.',
        basedOn,
      };
    }

    const weekCount = Math.max(1, Math.min(MAX_WEEKS, Math.ceil(daysUntilExam / 7)));
    const intensiveHours = daysUntilExam <= 10 ? 7 : daysUntilExam <= 21 ? 6 : 4;

    const weeks: PrescriptionWeek[] = [];
    for (let i = 0; i < weekCount; i += 1) {
      const start = addDays(today, i * 7);
      const rawEnd = addDays(start, 6);
      const end = rawEnd.getTime() > exam.getTime() ? exam : rawEnd;
      // The last week of a multi week plan always tapers into simulation.
      const isTaperWeek = i === weekCount - 1 && weekCount > 1;
      const weakest = basedOn[0];

      let focus: Category | WeekTheme;
      let copy: { goal: string; sessions: string[] };
      let targetHours = intensiveHours;

      if (isTaperWeek) {
        focus = 'Timed simulation and taper';
        copy = THEME_COPY[focus](weakest);
        targetHours = 3;
      } else if (i < basedOn.length) {
        // One week per weak content area, weakest first.
        focus = basedOn[i];
        copy = WEEK_COPY[focus];
      } else {
        // Past the weak areas, rotate modes of work rather than repeating.
        focus = ROTATING_THEMES[(i - basedOn.length) % ROTATING_THEMES.length];
        copy = THEME_COPY[focus](weakest);
      }

      weeks.push({
        weekNumber: i + 1,
        startDate: toISODate(start),
        endDate: toISODate(end),
        focus,
        goal: copy.goal,
        sessions: copy.sessions,
        targetHours,
      });
    }

    const totalHours = weeks.reduce((sum, w) => sum + w.targetHours, 0);
    const weeksOut = Math.ceil(daysUntilExam / 7);
    const note =
      weeksOut > MAX_WEEKS
        ? `The exam is ${weeksOut} weeks out, which is more runway than a plan can usefully cover. This is the first ${MAX_WEEKS} weeks. Re-run the diagnostic and ask for a fresh prescription about ${MAX_WEEKS} weeks before the date.`
        : null;

    return {
      status: 'ok',
      examDate: examISO,
      daysUntilExam,
      weeks,
      totalHours,
      headline: `${daysUntilExam} day${daysUntilExam === 1 ? '' : 's'} until the exam, which is ${weeks.length} working week${weeks.length === 1 ? '' : 's'} at about ${Math.round(totalHours / weeks.length)} hours a week.`,
      note,
      basedOn,
    };
  }

  async explainReasoning(questionId: string, answer: Choice): Promise<Reasoning> {
    const q = this.byId(questionId);
    const wasCorrect = q.correct === answer;
    return {
      questionId: q.id,
      category: q.category,
      stem: q.stem,
      answer,
      correctChoice: q.correct,
      wasCorrect,
      testingPoint: q.testingPoint,
      whyCorrect: q.optionRationales[q.correct],
      whyTempting: wasCorrect ? null : q.optionRationales[answer],
      commonTrap: wasCorrect
        ? { choice: q.commonTrap, rationale: q.optionRationales[q.commonTrap] }
        : null,
    };
  }
}
