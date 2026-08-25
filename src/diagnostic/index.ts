import type { DiagnosticProvider } from './DiagnosticProvider';
import { MockProvider } from './MockProvider';

/**
 * MockProvider is the permanent provider for this app. That is a decision, not
 * a placeholder.
 *
 * Wiring a public, open-source client to the production question bank would
 * mean shipping a credential in a public repo or standing up an
 * unauthenticated question endpoint. Neither is worth doing. The thing worth
 * demonstrating is the tool surface, and original sample data demonstrates it
 * completely.
 *
 * The DiagnosticProvider interface stays because it is how this tool surface
 * gets adopted by the private production app later. It is a seam for that
 * codebase, not an unfinished swap in this one.
 */
export const provider: DiagnosticProvider = new MockProvider();

export type { DiagnosticProvider };
