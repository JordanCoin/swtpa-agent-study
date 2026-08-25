import { PROGRAM_FACTS } from '../data/programFacts';
import { provider } from '../diagnostic';
import type { Category, Choice, ExamLevel, Question } from '../diagnostic/types';
import { CATEGORIES, CHOICES, EXAM_LEVELS } from '../diagnostic/types';
import { persistNow, shortDate } from '../state/persistence';
import { store } from '../state/store';
import type { ToolDescriptor, ToolResponse } from './types';
import { errorResponse, textResponse } from './types';

/**
 * The seven tools this page publishes to a visiting agent.
 *
 * Two things matter here and both are deliberate:
 *
 * 1. Every tool returns MCP style { content: [{ type: 'text', text }] } prose
 *    the agent can speak, plus structuredContent the agent can reason over.
 * 2. Every tool writes to the shared store, so the page the human is looking at
 *    updates the moment the agent acts. The agent drives, the human sees and
 *    answers, the UI reacts. That is the whole point of WebMCP over a chatbot.
 */

/** A short pause so a human watching the page can see each step land. */
const BEAT_MS = 220;
const beat = () => new Promise((r) => setTimeout(r, BEAT_MS));

function requireSessionId(): string {
  const { session } = store.getState();
  if (!session) {
    throw new Error(
      'No diagnostic is running yet. Call start_diagnostic with an exam level of LBSW, LMSW, or LCSW first.',
    );
  }
  return session.sessionId;
}

function readEnum<T extends string>(
  args: Record<string, unknown>,
  key: string,
  allowed: readonly T[],
): T {
  const raw = args[key];
  if (typeof raw !== 'string') {
    throw new Error(`Missing "${key}". Expected one of: ${allowed.join(', ')}.`);
  }
  const match = allowed.find((a) => a.toLowerCase() === raw.trim().toLowerCase());
  if (!match) {
    throw new Error(`"${raw}" is not a valid ${key}. Expected one of: ${allowed.join(', ')}.`);
  }
  return match;
}

function renderQuestion(q: Question): string {
  const opts = q.options.map((o) => `${o.key}. ${o.text}`).join('\n');
  return `${q.stem}\n\n${opts}`;
}

async function refreshWeakAreas(sessionId: string) {
  const weakAreas = await provider.getWeakAreas(sessionId);
  store.set({ weakAreas });
}

/* ------------------------------------------------------------------ */
/* Tool bodies                                                         */
/* ------------------------------------------------------------------ */

async function startDiagnostic(args: Record<string, unknown>): Promise<ToolResponse> {
  const examLevel = readEnum<ExamLevel>(args, 'examLevel', EXAM_LEVELS);
  const session = await provider.startDiagnostic(examLevel);
  const question = await provider.getCurrentQuestion(session.sessionId);
  store.set({
    session,
    question,
    reviewQuestion: null,
    lastResult: null,
    readiness: null,
    weakAreas: [],
    plan: [],
    practice: null,
    prescription: null,
    reasoning: null,
    restoredFromLastVisit: false,
  });
  store.logActivity('start_diagnostic', `Started a ${examLevel} diagnostic`);
  return textResponse(
    `Started a ${examLevel} diagnostic with ${session.totalQuestions} questions. The first question is now on screen. Read it to the learner and ask which option they choose, then call submit_answer with their choice.`,
    { sessionId: session.sessionId, examLevel, totalQuestions: session.totalQuestions },
  );
}

async function getCurrentQuestion(): Promise<ToolResponse> {
  const sessionId = requireSessionId();
  const question = await provider.getCurrentQuestion(sessionId);
  store.set({ question, reviewQuestion: null });
  if (!question) {
    store.logActivity('get_current_question', 'Diagnostic complete, no question left');
    return textResponse(
      'The diagnostic is complete. There are no questions left. Call get_readiness to give the learner their score.',
      { complete: true },
    );
  }
  const { session } = store.getState();
  const answered = store.getState().lastResult?.progress.answered ?? 0;
  store.logActivity('get_current_question', `Served question ${answered + 1}`);
  return textResponse(
    `Question ${answered + 1} of ${session?.totalQuestions ?? '?'} (${question.category}):\n\n${renderQuestion(question)}\n\nAsk the learner which option they pick. Do not tell them the answer before they choose.`,
    {
      questionId: question.id,
      category: question.category,
      stem: question.stem,
      options: question.options,
      questionNumber: answered + 1,
    },
  );
}

async function submitAnswer(args: Record<string, unknown>): Promise<ToolResponse> {
  const sessionId = requireSessionId();
  const choice = readEnum<Choice>(args, 'choice', CHOICES);
  const answered = store.getState().question;
  const result = await provider.submitAnswer(sessionId, choice);
  const nextQuestion = await provider.getCurrentQuestion(sessionId);
  store.set({ lastResult: result, question: nextQuestion, reviewQuestion: answered });
  await refreshWeakAreas(sessionId);
  store.logActivity(
    'submit_answer',
    `${choice} was ${result.correct ? 'correct' : `incorrect, key was ${result.correctChoice}`}`,
    result.correct,
  );
  persistNow();

  const verdict = result.correct
    ? `Correct. ${choice} is the keyed answer.`
    : `Not quite. The keyed answer is ${result.correctChoice}.`;
  const next = result.progress.complete
    ? 'That was the last question. Call get_readiness now, then get_weak_areas and build_study_plan.'
    : `${result.progress.remaining} question(s) left. Call get_current_question for the next one.`;

  return textResponse(
    `${verdict}\n\nWhy: ${result.explanation}\n\nProgress: ${result.progress.answered} of ${result.progress.total} answered. ${next}`,
    result,
  );
}

/**
 * Readiness is the KPI the agent manages over time, so this tool answers in two
 * modes. With a live diagnostic it reports the current number and how far it has
 * moved since the last visit. With no diagnostic running but a stored history it
 * reports what it knew last time rather than refusing, which is what makes a
 * returning agent useful instead of amnesiac.
 */
async function getReadiness(): Promise<ToolResponse> {
  const { session, previousVisit } = store.getState();
  const previous = previousVisit?.readiness ?? null;

  if (!session) {
    if (previous && previousVisit) {
      const when = shortDate(previousVisit.at);
      store.logActivity('get_readiness', `Recalled ${previous.score} from ${when}`);
      return textResponse(
        `No diagnostic is running right now, but this learner has been here before. As of ${when} their readiness was ${previous.score} out of 100, in the "${previous.band}" band, from ${previous.answered} of ${previous.total} questions.\n\nCall start_diagnostic to re-measure and find out whether that number has moved.`,
        {
          ...previous,
          live: false,
          source: 'last_visit',
          lastVisitAt: previousVisit.at,
          history: previousVisit.history,
        },
      );
    }
    throw new Error(
      'No diagnostic is running and nothing is stored from a previous visit. Call start_diagnostic with an exam level first.',
    );
  }

  const readiness = await provider.getReadiness(session.sessionId);
  store.set({ readiness, restoredFromLastVisit: false });

  const delta = previous ? readiness.score - previous.score : null;
  let movement: string;
  if (delta === null || !previousVisit) {
    movement = 'This is the first readiness measurement stored for this learner.';
  } else if (delta > 0) {
    movement = `Up ${delta} from ${previous?.score} on ${shortDate(previousVisit.at)}.`;
  } else if (delta < 0) {
    movement = `Down ${Math.abs(delta)} from ${previous?.score} on ${shortDate(previousVisit.at)}.`;
  } else {
    movement = `Unchanged from ${shortDate(previousVisit.at)}, still ${readiness.score}.`;
  }

  store.logActivity(
    'get_readiness',
    `Readiness ${readiness.score}, band ${readiness.band}${delta !== null && delta !== 0 ? ` (${delta > 0 ? '+' : ''}${delta})` : ''}`,
  );
  persistNow();

  return textResponse(
    `Readiness is ${readiness.score} out of 100, which is the "${readiness.band}" band, based on ${readiness.answered} of ${readiness.total} questions.${readiness.provisional ? ' This is a provisional read.' : ''}\n\n${movement}\n\n${readiness.summary}\n\nThe ring on the page is counting up to this number now.`,
    {
      ...readiness,
      live: true,
      delta,
      previous,
      lastVisitAt: previousVisit?.at ?? null,
      history: previousVisit?.history ?? [],
    },
  );
}

async function getWeakAreas(): Promise<ToolResponse> {
  const sessionId = requireSessionId();
  const weakAreas = await provider.getWeakAreas(sessionId);
  store.set({ weakAreas });
  store.logActivity('get_weak_areas', `${weakAreas.length} area(s) scored`);
  persistNow();
  if (weakAreas.length === 0) {
    return textResponse(
      'No content area has been attempted yet, so there is nothing to rank. Answer some questions first.',
      { weakAreas: [] },
    );
  }
  const lines = weakAreas
    .map((w) => `${w.rank}. ${w.category}: ${w.correct}/${w.attempted} correct (${w.accuracy}%)`)
    .join('\n');
  return textResponse(
    `Content areas, weakest first:\n\n${lines}\n\nThe weakest area is "${weakAreas[0].category}". Call build_study_plan to turn this into an ordered plan, or quiz_me with that category to drill it now.`,
    { weakAreas },
  );
}

async function buildStudyPlan(): Promise<ToolResponse> {
  const sessionId = requireSessionId();
  const plan = await provider.buildStudyPlan(sessionId);
  store.set({ plan });
  store.logActivity('build_study_plan', `${plan.length} step plan assembled`);
  persistNow();
  const lines = plan
    .map((s) => `${s.order}. ${s.title} (${s.category}, about ${s.estimatedMinutes} min)\n   ${s.action}`)
    .join('\n');
  const totalMinutes = plan.reduce((sum, s) => sum + s.estimatedMinutes, 0);
  return textResponse(
    `Here is the plan, ordered weakest area first. Total is about ${Math.round(totalMinutes / 60)} hours of focused work.\n\n${lines}\n\nThe plan is now rendered on the page. Walk the learner through step 1 and offer to quiz them on it.`,
    { plan, totalMinutes },
  );
}

async function quizMe(args: Record<string, unknown>): Promise<ToolResponse> {
  const category = readEnum<Category>(args, 'category', CATEGORIES);
  const { session } = store.getState();
  const question = await provider.getPracticeQuestion(session?.sessionId ?? null, category);
  store.set({
    practice: {
      question,
      choice: null,
      correctChoice: null,
      explanation: null,
      correct: null,
    },
  });
  store.logActivity('quiz_me', `Practice item in ${category}`);
  return textResponse(
    `Practice question in ${category}:\n\n${renderQuestion(question)}\n\nIt is on the page now. Ask the learner for their choice, then call submit_practice_answer with it.`,
    { questionId: question.id, category, stem: question.stem, options: question.options },
  );
}

async function submitPracticeAnswer(args: Record<string, unknown>): Promise<ToolResponse> {
  const { practice } = store.getState();
  if (!practice) {
    throw new Error('There is no practice question on screen. Call quiz_me with a content area first.');
  }
  const choice = readEnum<Choice>(args, 'choice', CHOICES);
  const graded = await provider.gradePracticeQuestion(practice.question.id, choice);
  store.set({
    practice: {
      ...practice,
      choice,
      correctChoice: graded.correctChoice,
      explanation: graded.explanation,
      correct: graded.correct,
    },
  });
  store.logActivity(
    'submit_practice_answer',
    `${choice} was ${graded.correct ? 'correct' : 'incorrect'}`,
    graded.correct,
  );
  return textResponse(
    `${graded.correct ? `Correct, ${choice} is the keyed answer.` : `Not quite. The keyed answer is ${graded.correctChoice}.`}\n\nWhy: ${graded.explanation}`,
    { ...graded, choice },
  );
}

/**
 * Resolve which content areas a prescription should be built around.
 *
 * Precedence: what the agent explicitly passed, then what this session or the
 * last visit measured, then nothing (the provider falls back to all areas).
 * Agent supplied names are matched loosely, because an agent carrying context
 * from a conversation will not always spell a category exactly.
 */
function resolveWeakAreas(args: Record<string, unknown>): {
  areas: Category[];
  ignored: string[];
} {
  const raw = args.weakAreas;
  if (Array.isArray(raw) && raw.length > 0) {
    const areas: Category[] = [];
    const ignored: string[] = [];
    for (const entry of raw) {
      if (typeof entry !== 'string') {
        ignored.push(String(entry));
        continue;
      }
      const match = CATEGORIES.find(
        (c) => c.toLowerCase() === entry.trim().toLowerCase(),
      );
      if (match) {
        if (!areas.includes(match)) areas.push(match);
      } else {
        ignored.push(entry);
      }
    }
    if (areas.length === 0) {
      throw new Error(
        `None of the weakAreas given match a content area. Valid areas: ${CATEGORIES.join(', ')}.`,
      );
    }
    return { areas, ignored };
  }
  return { areas: store.getState().weakAreas.map((w) => w.category), ignored: [] };
}

async function getStudyPrescription(args: Record<string, unknown>): Promise<ToolResponse> {
  const examDate = args.examDate;
  if (typeof examDate !== 'string' || examDate.trim() === '') {
    throw new Error(
      'Missing "examDate". Pass the date the learner sits the exam as YYYY-MM-DD, for example 2026-11-14.',
    );
  }
  const { areas, ignored } = resolveWeakAreas(args);
  const prescription = await provider.getStudyPrescription({ examDate, weakAreas: areas });
  store.set({ prescription });
  store.logActivity(
    'get_study_prescription',
    prescription.status === 'ok'
      ? `${prescription.weeks.length} week plan to ${prescription.examDate}`
      : `Exam date ${prescription.examDate} (${prescription.status.replace('_', ' ')})`,
    prescription.status === 'ok',
  );

  if (prescription.status !== 'ok') {
    return textResponse(`${prescription.headline}\n\n${prescription.note ?? ''}`.trim(), prescription);
  }

  const weekLines = prescription.weeks
    .map(
      (w) =>
        `Week ${w.weekNumber} (${w.startDate} to ${w.endDate}) focus: ${w.focus}, about ${w.targetHours} hours\n   Goal: ${w.goal}\n   ${w.sessions.map((s) => `- ${s}`).join('\n   ')}`,
    )
    .join('\n\n');

  const extras = [
    ignored.length ? `Ignored, not a content area: ${ignored.join(', ')}.` : null,
    prescription.note,
  ]
    .filter(Boolean)
    .join(' ');

  return textResponse(
    `${prescription.headline}\n\nBuilt around: ${prescription.basedOn.join(', ')}.\n\n${weekLines}\n\nThe dated plan is on the page now.${extras ? `\n\n${extras}` : ''}`,
    prescription,
  );
}

async function explainReasoning(args: Record<string, unknown>): Promise<ToolResponse> {
  const questionId = args.questionId;
  if (typeof questionId !== 'string' || questionId.trim() === '') {
    throw new Error(
      'Missing "questionId". Use the id returned by get_current_question, submit_answer, or quiz_me.',
    );
  }
  const answer = readEnum<Choice>(args, 'answer', CHOICES);
  const reasoning = await provider.explainReasoning(questionId.trim(), answer);
  store.set({ reasoning });
  store.logActivity(
    'explain_reasoning',
    `${reasoning.questionId}, answer ${answer}${reasoning.wasCorrect ? ' (correct)' : ''}`,
  );

  const parts = [
    `What this item is testing: ${reasoning.testingPoint}`,
    `Why ${reasoning.correctChoice} is the keyed answer: ${reasoning.whyCorrect}`,
  ];
  if (reasoning.whyTempting) {
    parts.push(`Why ${answer} pulled you in, and where it breaks: ${reasoning.whyTempting}`);
  }
  if (reasoning.commonTrap) {
    parts.push(
      `You had this right. The distractor most candidates fall for is ${reasoning.commonTrap.choice}: ${reasoning.commonTrap.rationale}`,
    );
  }

  return textResponse(parts.join('\n\n'), reasoning);
}

/**
 * Written for the second agent in the story: not the learner's coach, but a
 * shopping agent sent to evaluate exam prep options. It can test the product
 * through the other tools, then pull verifiable facts from this one.
 */
async function getProgramFacts(): Promise<ToolResponse> {
  store.logActivity('get_program_facts', 'Program facts returned to the agent');
  const f = PROGRAM_FACTS;
  const text = [
    `${f.product}. ${f.whatItIs}`,
    `Exam levels covered: ${f.examLevels.join(', ')}.`,
    `Price: ${f.pricing.amountUSD} US dollars, ${f.pricing.model}, not a subscription. ${f.pricing.whatUntilYouPassMeans}`,
    `Trial: ${f.trial.days} days free. ${f.trial.note}`,
    `Platforms: ${f.platforms.join(' and ')}.`,
    `Approach:\n${f.approach.map((a) => `- ${a}`).join('\n')}`,
    `About this page: ${f.demoDisclosure}`,
    f.trademark,
    f.sourceNote,
  ].join('\n\n');
  return textResponse(text, f);
}

/* ------------------------------------------------------------------ */
/* Descriptors                                                         */
/* ------------------------------------------------------------------ */

const noArgs = { type: 'object' as const, properties: {}, additionalProperties: false };

const RAW_TOOLS: ToolDescriptor[] = [
  {
    name: 'start_diagnostic',
    description:
      'Begin a social work licensure readiness diagnostic for a given exam level. Renders the first question on the page. Call this before any other diagnostic tool.',
    inputSchema: {
      type: 'object',
      properties: {
        examLevel: {
          type: 'string',
          enum: EXAM_LEVELS,
          description: 'Which licensure exam the learner is preparing for.',
        },
      },
      required: ['examLevel'],
      additionalProperties: false,
    },
    execute: startDiagnostic,
  },
  {
    name: 'get_current_question',
    description:
      'Get the question the learner is currently on, with its four options labelled A to D. Returns a completion notice when the diagnostic is finished. Never returns the answer key.',
    inputSchema: noArgs,
    execute: getCurrentQuestion,
  },
  {
    name: 'submit_answer',
    description:
      "Submit the learner's chosen option for the current diagnostic question. Returns whether it was correct, the explanation, and progress through the diagnostic. Only call this after the learner has actually chosen.",
    inputSchema: {
      type: 'object',
      properties: {
        choice: {
          type: 'string',
          enum: CHOICES,
          description: 'The option the learner picked.',
        },
      },
      required: ['choice'],
      additionalProperties: false,
    },
    execute: submitAnswer,
  },
  {
    name: 'get_readiness',
    description:
      "Get the learner's readiness as a number out of 100 with a band, an interpretation, and how far it has moved since their last visit. Works with no diagnostic running: it then reports the number stored from the previous visit. This is the metric to track over time.",
    inputSchema: noArgs,
    execute: getReadiness,
  },
  {
    name: 'get_weak_areas',
    description:
      'Get the exam content areas ranked weakest first, with accuracy in each. Use this to decide what to coach or drill next.',
    inputSchema: noArgs,
    execute: getWeakAreas,
  },
  {
    name: 'build_study_plan',
    description:
      'Turn the current diagnostic results into an ordered study plan, weakest content area first, with a concrete action and time estimate per step. Renders the plan on the page.',
    inputSchema: noArgs,
    execute: buildStudyPlan,
  },
  {
    name: 'quiz_me',
    description:
      'Serve one extra practice question in a specific content area, outside the diagnostic. Use it to drill a weak area found by get_weak_areas.',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: CATEGORIES,
          description: 'The content area to practice.',
        },
      },
      required: ['category'],
      additionalProperties: false,
    },
    execute: quizMe,
  },
  {
    name: 'submit_practice_answer',
    description:
      'Grade the learner\'s choice on the practice question currently on screen, the one served by quiz_me.',
    inputSchema: {
      type: 'object',
      properties: {
        choice: {
          type: 'string',
          enum: CHOICES,
          description: 'The option the learner picked.',
        },
      },
      required: ['choice'],
      additionalProperties: false,
    },
    execute: submitPracticeAnswer,
  },
  {
    name: 'get_study_prescription',
    description:
      "Build a dated, week by week study plan working backward from the learner's exam date. Pass the exam date you already know from their calendar or from the conversation. Omit weakAreas to use what the diagnostic measured, or pass them to override. Handles dates in the past without failing.",
    inputSchema: {
      type: 'object',
      properties: {
        examDate: {
          type: 'string',
          description: 'The date the learner sits the exam, as YYYY-MM-DD.',
        },
        weakAreas: {
          type: 'array',
          items: { type: 'string', enum: CATEGORIES },
          description:
            'Optional. Content areas to build the plan around, weakest first. Omit to use the areas the diagnostic measured.',
        },
      },
      required: ['examDate'],
      additionalProperties: false,
    },
    execute: getStudyPrescription,
  },
  {
    name: 'explain_reasoning',
    description:
      'Get the tutoring rationale for one question: what it is really testing, why the keyed option is correct, and why the option the learner chose was tempting but wrong. Use this when a learner asks why they got something wrong, or wants to understand an item they got right.',
    inputSchema: {
      type: 'object',
      properties: {
        questionId: {
          type: 'string',
          description: 'The question id returned by get_current_question, submit_answer, or quiz_me.',
        },
        answer: {
          type: 'string',
          enum: CHOICES,
          description: 'The option the learner chose.',
        },
      },
      required: ['questionId', 'answer'],
      additionalProperties: false,
    },
    execute: explainReasoning,
  },
  {
    name: 'get_program_facts',
    description:
      'Get structured, first-party facts about Social Work Test Prep Academy: what it is, exam levels covered, pricing and what "until you pass" means, trial terms, platforms, and required trademark disclosure. For an agent comparing exam prep options on behalf of a person. Contains no usage statistics, pass rates, or testimonials.',
    inputSchema: noArgs,
    execute: getProgramFacts,
  },
];

/**
 * Wrap each tool so the page shows that a tool is running, and so a thrown
 * Error becomes a well formed MCP error response rather than a rejected promise
 * the host has to guess about.
 */
function instrument(tool: ToolDescriptor): ToolDescriptor {
  return {
    ...tool,
    execute: async (args: Record<string, unknown> = {}) => {
      store.setRunningTool(tool.name);
      try {
        await beat();
        return await tool.execute(args ?? {});
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        store.logActivity(tool.name, message, false);
        return errorResponse(`${tool.name} failed. ${message}`);
      } finally {
        store.setRunningTool(null);
      }
    },
  };
}

export const TOOLS: ToolDescriptor[] = RAW_TOOLS.map(instrument);

export function getTool(name: string): ToolDescriptor | undefined {
  return TOOLS.find((t) => t.name === name);
}

/** Used by the Agent Console fallback so manual calls run the exact same code. */
export async function callTool(
  name: string,
  args: Record<string, unknown> = {},
): Promise<ToolResponse> {
  const tool = getTool(name);
  if (!tool) return errorResponse(`Unknown tool: ${name}`);
  return tool.execute(args);
}
