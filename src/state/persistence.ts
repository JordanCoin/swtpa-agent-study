import type { PlanStep, ReadinessBand, WeakArea } from '../diagnostic/types';
import { store } from './store';

/**
 * Local persistence, so a returning agent has something to compare against.
 *
 * This is what turns a one-shot diagnostic into a coached relationship. On the
 * second visit the agent calls get_readiness and does not just get a number, it
 * gets a direction: "68, up from 41 on Aug 25." Readiness becomes a KPI the
 * agent manages over time rather than a score the page prints once.
 *
 * Everything here is wrapped in try/catch in both directions. Storage can be
 * unavailable (private windows, blocked site data), full, or hold data written
 * by an older version of this app. None of those may break the page.
 */

const STORAGE_KEY = 'swtpa-agent-study/v1';
const MAX_HISTORY = 12;

export interface ReadinessSnapshot {
  score: number;
  band: ReadinessBand;
  answered: number;
  total: number;
}

export interface HistoryPoint {
  at: string;
  score: number;
}

export interface StoredState {
  version: 1;
  savedAt: string;
  readiness: ReadinessSnapshot | null;
  weakAreas: WeakArea[];
  plan: PlanStep[];
  history: HistoryPoint[];
}

/** What the previous visit left behind. Fixed for the life of this session. */
export interface PreviousVisit {
  at: string;
  readiness: ReadinessSnapshot | null;
  history: HistoryPoint[];
}

function isStoredState(value: unknown): value is StoredState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<StoredState>;
  return (
    v.version === 1 &&
    typeof v.savedAt === 'string' &&
    Array.isArray(v.weakAreas) &&
    Array.isArray(v.plan) &&
    Array.isArray(v.history)
  );
}

export function loadStored(): StoredState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isStoredState(parsed) ? parsed : null;
  } catch {
    // Unavailable, blocked, or corrupt. A first visit is a fine fallback.
    return null;
  }
}

function writeStored(next: StoredState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Quota or blocked storage. The session still works, it just will not
    // remember. Never surface this to the learner mid-question.
  }
}

/**
 * Read last visit's state into the store once, at boot, before any tool can
 * run. previousVisit is then frozen for the session so a mid-session save
 * cannot quietly zero out the delta the agent is meant to report.
 */
export function hydrateFromStorage(): void {
  const stored = loadStored();
  if (!stored) {
    store.set({ hydrated: true });
    return;
  }

  const previousVisit: PreviousVisit = {
    at: stored.savedAt,
    readiness: stored.readiness,
    history: stored.history,
  };

  store.set({
    hydrated: true,
    previousVisit,
    restoredFromLastVisit: stored.readiness !== null,
    weakAreas: stored.weakAreas,
    plan: stored.plan,
    readiness: stored.readiness
      ? {
          score: stored.readiness.score,
          band: stored.readiness.band,
          answered: stored.readiness.answered,
          total: stored.readiness.total,
          provisional: false,
          summary: 'Carried over from your last visit. Start a new diagnostic to update it.',
        }
      : null,
  });
}

/** Persist the parts of current state a returning visit should see. */
export function persistNow(): void {
  const state = store.getState();
  const previous = loadStored();

  const readiness: ReadinessSnapshot | null = state.readiness
    ? {
        score: state.readiness.score,
        band: state.readiness.band,
        answered: state.readiness.answered,
        total: state.readiness.total,
      }
    : (previous?.readiness ?? null);

  const history = [...(previous?.history ?? [])];
  const lastPoint = history[history.length - 1];
  if (state.readiness && (!lastPoint || lastPoint.score !== state.readiness.score)) {
    history.push({ at: new Date().toISOString(), score: state.readiness.score });
  }

  writeStored({
    version: 1,
    savedAt: new Date().toISOString(),
    readiness,
    weakAreas: state.weakAreas,
    plan: state.plan,
    history: history.slice(-MAX_HISTORY),
  });
}

/** Used by the "forget me" control so the demo can be reset on camera. */
export function clearStored(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do. The in memory session is authoritative for this visit.
  }
}

/** "Aug 25" style, for prose an agent will read out loud. */
export function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'an earlier visit';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
