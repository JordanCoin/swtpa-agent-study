import type { DiagnosticProvider } from './DiagnosticProvider';
import { MockProvider } from './MockProvider';

/**
 * The single swap point for the data layer.
 *
 * Day 2, when the auth story for the public repo is settled, this becomes:
 *
 *   export const provider: DiagnosticProvider = import.meta.env.VITE_API_BASE
 *     ? new ApiProvider(import.meta.env.VITE_API_BASE)
 *     : new MockProvider();
 *
 * Nothing in src/webmcp or src/components needs to change.
 */
export const provider: DiagnosticProvider = new MockProvider();

export type { DiagnosticProvider };
