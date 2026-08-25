/**
 * Minimal typings for the WebMCP browser API.
 *
 * WebMCP is an experimental standard (https://github.com/webmachinelearning/webmcp)
 * that lets a page publish tools to a visiting agent through
 * document.modelContext. There is no shipped @types package, so the surface we
 * actually use is declared here. Everything is optional at runtime and the app
 * checks for it before touching it.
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

declare global {
  interface Document {
    modelContext?: ModelContext;
  }
}

export function textResponse(text: string, structuredContent?: unknown): ToolResponse {
  return { content: [{ type: 'text', text }], structuredContent };
}

export function errorResponse(text: string): ToolResponse {
  return { content: [{ type: 'text', text }], isError: true };
}
