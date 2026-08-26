import { store } from '../state/store';
import { TOOLS } from './tools';
import { resolveModelContext, type RegisteredTool } from './types';

/**
 * Publish this page's tools to a visiting agent via WebMCP.
 *
 * The API is experimental and ships behind a flag or a polyfill, so this does
 * three defensive things:
 *
 * - It looks for the host on both spellings, document.modelContext and
 *   navigator.modelContext (Chrome 146+), instead of assuming either.
 * - It supports both shapes seen in the wild: per tool registerTool(), and the
 *   batch provideContext({ tools }).
 * - It keeps looking for a short while after load, because a host or polyfill
 *   may inject modelContext after the page scripts run.
 *
 * When no host is found the app is not broken, it just runs in demo mode and
 * the Agent Console drives the same tools by hand.
 */

const POLL_INTERVAL_MS = 300;
const POLL_WINDOW_MS = 6000;

let registered: RegisteredTool[] = [];
let stopped = false;

function tryRegister(): boolean {
  const host = resolveModelContext();
  if (!host) return false;
  const { ctx, source } = host;

  if (typeof ctx.registerTool === 'function') {
    const handles: RegisteredTool[] = [];
    const names: string[] = [];
    for (const tool of TOOLS) {
      try {
        const handle = ctx.registerTool(tool);
        if (handle) handles.push(handle);
        names.push(tool.name);
      } catch (err) {
        console.warn(`[webmcp] could not register ${tool.name}`, err);
      }
    }
    if (names.length === 0) return false;
    registered = handles;
    store.set({ agentPresent: true, registeredTools: names, hostSource: source });
    console.info(`[webmcp] host found via ${source}, registered ${names.length} tools`);
    store.logActivity('webmcp', `Registered ${names.length} tools via ${source}`);
    return true;
  }

  if (typeof ctx.provideContext === 'function') {
    try {
      ctx.provideContext({ tools: TOOLS });
      store.set({
        agentPresent: true,
        registeredTools: TOOLS.map((t) => t.name),
        hostSource: source,
      });
      console.info(`[webmcp] host found via ${source}, provided ${TOOLS.length} tools`);
      store.logActivity('webmcp', `Provided ${TOOLS.length} tools via ${source}`);
      return true;
    } catch (err) {
      console.warn('[webmcp] provideContext failed', err);
    }
  }

  return false;
}

export function registerWebMCPTools(): () => void {
  if (tryRegister()) return unregisterWebMCPTools;

  // No host yet. Keep watching for one for a few seconds, then settle into
  // demo mode without complaining.
  const started = Date.now();
  const timer = window.setInterval(() => {
    if (stopped) {
      window.clearInterval(timer);
      return;
    }
    if (tryRegister() || Date.now() - started > POLL_WINDOW_MS) {
      window.clearInterval(timer);
    }
  }, POLL_INTERVAL_MS);

  return unregisterWebMCPTools;
}

export function unregisterWebMCPTools(): void {
  stopped = true;
  for (const handle of registered) {
    try {
      handle.unregister?.();
    } catch {
      /* host may have torn the tool down already */
    }
  }
  registered = [];
  store.set({ agentPresent: false, registeredTools: [], hostSource: null });
}
