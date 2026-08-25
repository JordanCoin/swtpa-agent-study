# Study With Your Agent

A social work licensure readiness diagnostic that an AI agent can actually operate, built on
[WebMCP](https://github.com/webmachinelearning/webmcp).

The agent interviews you, calls the page's tools, and coaches. You read the question and pick
your answer. The page you are both looking at updates as it works: the question card changes,
the readiness ring counts up, weak areas rank themselves, the plan assembles. Not a chatbot
bolted onto a study app. One surface, two operators.

Built for the OpenAI WebMCP Challenge (September 2026) by
[Social Work Test Prep Academy](https://socialworktestprepacademy.com).

## Why this and not a chatbot

Exam prep is the rare thing an agent genuinely cannot do for you. It can pick what you study,
track where you are weak, and keep you honest, but it cannot answer the question on your behalf,
because the point is what ends up in your head. That makes it a clean fit for WebMCP: the agent
drives, the human decides, and both need to see the same screen.

The transformation moment is the readiness number. Most people preparing for the ASWB exam have
no idea whether they are close. When the agent calls `get_readiness` and the ring counts up in
front of you, that is the product.

## Tools published

Registered on load via `document.modelContext.registerTool(...)`. Every tool returns MCP style
`{ content: [{ type: 'text', text }] }` prose the agent can speak, plus `structuredContent` it
can reason over. Every tool also writes to shared app state, so the page reacts.

| Tool | Input | What it does |
| --- | --- | --- |
| `start_diagnostic` | `examLevel`: `LBSW` \| `LMSW` \| `LCSW` | Begins a diagnostic, renders the first question |
| `get_current_question` | none | Returns the current stem plus options A to D. Never returns the key |
| `submit_answer` | `choice`: `A` \| `B` \| `C` \| `D` | Scores the answer, returns the explanation and progress |
| `get_readiness` | none | Returns a score out of 100, a band, and an interpretation. Triggers the ring |
| `get_weak_areas` | none | Content areas ranked weakest first with accuracy in each |
| `build_study_plan` | none | Ordered plan, weakest area first, with an action and time estimate per step |
| `quiz_me` | `category` | One extra practice item in a content area, outside the diagnostic |
| `submit_practice_answer` | `choice` | Grades the practice item on screen |

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
```

No API keys, no backend, no account. It runs entirely in the browser.

### With an agent

WebMCP is experimental. Today it needs either a browser that exposes
`document.modelContext` (ChatGPT's in-app browser, or Chrome behind a flag) or a polyfill. Open
the page in one of those and the badge in the header flips to "Agent connected", the tools
register, and you can just talk to your agent: *"start an LCSW diagnostic and walk me through
it."*

### Without an agent (demo mode)

If no WebMCP host is present the app does not degrade into a broken page. The **Agent Console**
panel fires the exact same tool functions by hand, through the same `callTool` path an agent
uses. Every tool is reachable, the whole loop works, and the tool response text the agent would
have read is printed underneath. That means this is demonstrable in any browser today.

## How it is put together

```
src/
  data/sampleQuestions.ts     Six original sample questions. Not the real bank
  diagnostic/
    types.ts                  Domain types shared by tools, provider and UI
    DiagnosticProvider.ts     The interface. The only seam to the data layer
    MockProvider.ts           In browser implementation: scoring, readiness, plan
    index.ts                  The single swap point for a real API provider
  webmcp/
    types.ts                  Minimal WebMCP typings, since there is no @types package
    tools.ts                  The eight tool definitions and their bodies
    register.ts               Registration, host detection, graceful absence
  state/store.ts              Tiny external store the tools write and the UI reads
  components/                 Question card, readiness ring, weak areas, plan, console
```

The rule that keeps this honest: **tools and UI never talk to a data source directly.** They
talk to `DiagnosticProvider`. Swapping `MockProvider` for a real API implementation touches one
file and nothing else.

## About the questions

The six questions in this repo were written from scratch for this open-source demo. They are
styled after social work licensure practice items but they are not drawn from, derived from, or
representative of the licensed SWTPA question bank, which is private and stays private. Do not
study from them. They exist so the tools can be exercised in public.

Readiness scores produced here are illustrative. They are not a prediction of exam performance.

## Status

Day 1 of a hard capped build: scaffold, tools, full demo mode, all running against the mock.
Day 2 wires the provider to real endpoints once the auth story for a public client is settled.

## License

MIT. See [LICENSE](LICENSE).
