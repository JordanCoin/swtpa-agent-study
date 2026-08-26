import { useSyncExternalStore } from 'react';
import type {
  AnswerResult,
  Choice,
  DiagnosticSession,
  PlanStep,
  Prescription,
  Question,
  Readiness,
  Reasoning,
  WeakArea,
} from '../diagnostic/types';
import type { PreviousVisit } from './persistence';
import type { ModelContextSource } from '../webmcp/types';

export interface ActivityEntry {
  id: number;
  tool: string;
  detail: string;
  ok: boolean;
  at: number;
}

export interface PracticeState {
  question: Question;
  choice: Choice | null;
  correctChoice: Choice | null;
  explanation: string | null;
  correct: boolean | null;
}

export interface AppState {
  /** True once a WebMCP host has been detected on this page. */
  agentPresent: boolean;
  /** Which global the host was found on, so the page can say which spelling won. */
  hostSource: ModelContextSource | null;
  /** Names of the tools successfully registered with the host's modelContext. */
  registeredTools: string[];
  session: DiagnosticSession | null;
  /** The question awaiting an answer. */
  question: Question | null;
  /**
   * The question just answered, held on screen with its explanation until the
   * agent (or the human) asks for the next one.
   */
  reviewQuestion: Question | null;
  lastResult: AnswerResult | null;
  readiness: Readiness | null;
  weakAreas: WeakArea[];
  plan: PlanStep[];
  practice: PracticeState | null;
  prescription: Prescription | null;
  reasoning: Reasoning | null;
  activity: ActivityEntry[];
  /** Name of the tool currently executing, for the "agent is working" affordance. */
  runningTool: string | null;
  /** True once localStorage has been read. Set even when nothing was stored. */
  hydrated: boolean;
  /** What last visit left behind. Frozen for this session so deltas stay honest. */
  previousVisit: PreviousVisit | null;
  /** True when what is on screen came from storage rather than this session. */
  restoredFromLastVisit: boolean;
}

const initialState: AppState = {
  agentPresent: false,
  hostSource: null,
  registeredTools: [],
  session: null,
  question: null,
  reviewQuestion: null,
  lastResult: null,
  readiness: null,
  weakAreas: [],
  plan: [],
  practice: null,
  prescription: null,
  reasoning: null,
  activity: [],
  runningTool: null,
  hydrated: false,
  previousVisit: null,
  restoredFromLastVisit: false,
};

let state: AppState = initialState;
const listeners = new Set<() => void>();
let activityId = 0;

function emit() {
  for (const l of listeners) l();
}

export const store = {
  getState(): AppState {
    return state;
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  set(patch: Partial<AppState>) {
    state = { ...state, ...patch };
    emit();
  },
  /**
   * Append to the activity feed. This is what makes the demo legible: every
   * tool call the agent makes shows up on the page as it happens.
   */
  logActivity(tool: string, detail: string, ok = true) {
    activityId += 1;
    const entry: ActivityEntry = { id: activityId, tool, detail, ok, at: Date.now() };
    state = { ...state, activity: [entry, ...state.activity].slice(0, 40) };
    emit();
  },
  setRunningTool(tool: string | null) {
    state = { ...state, runningTool: tool };
    emit();
  },
  reset() {
    state = {
      ...initialState,
      agentPresent: state.agentPresent,
      hostSource: state.hostSource,
      registeredTools: state.registeredTools,
      hydrated: state.hydrated,
      activity: state.activity,
    };
    emit();
  },
};

export function useAppState(): AppState {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
