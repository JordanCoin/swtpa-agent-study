/**
 * Minimal typings for the WebMCP browser API.
 *
 * WebMCP is an experimental standard (https://github.com/webmachinelearning/webmcp)
 * that lets a page publish tools to a visiting agent through a modelContext
 * object. Hosts disagree on where that object lives: ChatGPT's browser is
 * described with document.modelContext, while Chrome 146 Canary and up expose
 * navigator.modelContext (the Google/Microsoft spelling). Both globals are
 * declared here and resolved together.
 *
 * There is no shipped @types package, so the surface we actually use is
 * declared here. Everything is optional at runtime and the app checks for it
 * before touching it.
 */

export interface TextContent {
  type: 'text';
  text: string;
}

export interface ToolResponse {
  /** MCP style content blocks. This is what the agent reads back. */
  content: TextContent[];
  /** Machine readable payload alongside the prose, when a host supports it. */
  structuredContent?: unknown;
  isError?: boolean;
}

export interface JSONSchema {
  type: 'object';
  properties?: Record<string, unknown>;
  required?: string[];
  additionalProperties?: boolean;
}

export interface ToolDescriptor {
  name: string;
  description: string;
  inputSchema: JSONSchema;
  execute: (args: Record<string, unknown>) => Promise<ToolResponse>;
}

export interface RegisteredTool {
  unregister?: () => void;
}

export interface ModelContext {
  registerTool?: (tool: ToolDescriptor) => RegisteredTool | void;
  provideContext?: (init: { tools: ToolDescriptor[] }) => void;
}

/** Which global the host turned up on. Shown on the page so the source is visible. */
export type ModelContextSource = 'document.modelContext' | 'navigator.modelContext';

export interface ResolvedModelContext {
  ctx: ModelContext;
  source: ModelContextSource;
}

declare global {
  interface Document {
    modelContext?: ModelContext;
  }
  interface Navigator {
    modelContext?: ModelContext;
  }
}

/**
 * Find the WebMCP host on either spelling.
 *
 * document.modelContext is checked first because that is the shape this app was
 * built against; navigator.modelContext is the Chrome 146+ spelling. Checking
 * only one would silently miss half the hosts.
 */
export function resolveModelContext(): ResolvedModelContext | null {
  if (typeof document !== 'undefined' && document.modelContext) {
    return { ctx: document.modelContext, source: 'document.modelContext' };
  }
  if (typeof navigator !== 'undefined' && navigator.modelContext) {
    return { ctx: navigator.modelContext, source: 'navigator.modelContext' };
  }
  return null;
}

export function textResponse(text: string, structuredContent?: unknown): ToolResponse {
  return { content: [{ type: 'text', text }], structuredContent };
}

export function errorResponse(text: string): ToolResponse {
  return { content: [{ type: 'text', text }], isError: true };
}
