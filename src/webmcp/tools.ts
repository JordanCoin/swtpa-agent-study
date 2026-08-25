import { provider } from '../diagnostic';
import type { Category, Choice, ExamLevel, Question } from '../diagnostic/types';
import { CATEGORIES, CHOICES, EXAM_LEVELS } from '../diagnostic/types';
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

async function getReadiness(): Promise<ToolResponse> {
  const sessionId = requireSessionId();
  const readiness = await provider.getReadiness(sessionId);
  store.set({ readiness });
  store.logActivity('get_readiness', `Readiness ${readiness.score}, band ${readiness.band}`);
  return textResponse(
    `Readiness is ${readiness.score} out of 100, which is the "${readiness.band}" band, based on ${readiness.answered} of ${readiness.total} questions.${readiness.provisional ? ' This is a provisional read.' : ''}\n\n${readiness.summary}\n\nThe ring on the page is counting up to this number now.`,
    readiness,
  );
}

async function getWeakAreas(): Promise<ToolResponse> {
  const sessionId = requireSessionId();
  const weakAreas = await provider.getWeakAreas(sessionId);
  store.set({ weakAreas });
  store.logActivity('get_weak_areas', `${weakAreas.length} area(s) scored`);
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
      'Get the current readiness estimate as a number out of 100 with a band, plus a short interpretation. Triggers the readiness ring on the page to count up.',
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
