import { useState } from 'react';
import type { Category, ExamLevel } from '../diagnostic/types';
import { CATEGORIES, EXAM_LEVELS } from '../diagnostic/types';
import { useAppState } from '../state/store';
import { callTool } from '../webmcp/tools';
import type { ToolResponse } from '../webmcp/types';

function responseText(res: ToolResponse): string {
  return res.content.map((c) => c.text).join('\n');
}

/**
 * Demo mode.
 *
 * WebMCP is experimental, so most browsers today have no document.modelContext
 * and no agent to drive the page. This console fires the exact same tool
 * functions by hand, through the same callTool path an agent uses, so the app
 * is fully demonstrable anywhere and so the tools can be exercised without a
 * host during development.
 */
export function AgentConsole() {
  const { agentPresent, session, practice, runningTool } = useAppState();
  const [examLevel, setExamLevel] = useState<ExamLevel>('LCSW');
  const [category, setCategory] = useState<Category>(CATEGORIES[0]);
  const [transcript, setTranscript] = useState<string>('');

  const busy = runningTool !== null;

  async function run(name: string, args: Record<string, unknown> = {}) {
    const res = await callTool(name, args);
    setTranscript(`> ${name}(${JSON.stringify(args)})\n\n${responseText(res)}`);
  }

  return (
    <section className="panel console">
      <div className="panel__head">
        <h2>Agent Console</h2>
        <span className="eyebrow">{agentPresent ? 'Manual override' : 'Demo mode'}</span>
      </div>
      <p className="console__hint">
        {agentPresent
          ? 'An agent is connected and can call these tools directly. You can also fire them by hand here.'
          : 'No WebMCP host detected in this browser, so there is no agent to drive the page. These buttons call the exact same tools an agent would, so you can see the whole loop.'}
      </p>

      <div className="console__group">
        <span className="eyebrow">Start</span>
        <div className="btn-row">
          <select
            className="select"
            value={examLevel}
            onChange={(e) => setExamLevel(e.target.value as ExamLevel)}
            aria-label="Exam level"
          >
            {EXAM_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn--primary"
            disabled={busy}
            onClick={() => void run('start_diagnostic', { examLevel })}
          >
            start_diagnostic
          </button>
        </div>
      </div>

      <div className="console__group">
        <span className="eyebrow">Answer the question on screen</span>
        <div className="btn-row">
          <button
            type="button"
            className="btn"
            disabled={busy || !session}
            onClick={() => void run('get_current_question')}
          >
            get_current_question
          </button>
          {(['A', 'B', 'C', 'D'] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              className="btn"
              disabled={busy || !session}
              onClick={() => void run('submit_answer', { choice })}
            >
              submit_answer({choice})
            </button>
          ))}
        </div>
      </div>

      <div className="console__group">
        <span className="eyebrow">Read the results</span>
        <div className="btn-row">
          <button
            type="button"
            className="btn"
            disabled={busy || !session}
            onClick={() => void run('get_readiness')}
          >
            get_readiness
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy || !session}
            onClick={() => void run('get_weak_areas')}
          >
            get_weak_areas
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy || !session}
            onClick={() => void run('build_study_plan')}
          >
            build_study_plan
          </button>
        </div>
      </div>

      <div className="console__group">
        <span className="eyebrow">Drill a content area</span>
        <div className="btn-row">
          <select
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            aria-label="Content area"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => void run('quiz_me', { category })}
          >
            quiz_me
          </button>
          {(['A', 'B', 'C', 'D'] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              className="btn"
              disabled={busy || !practice}
              onClick={() => void run('submit_practice_answer', { choice })}
            >
              practice({choice})
            </button>
          ))}
        </div>
      </div>

      {transcript && (
        <div className="console__group" style={{ marginBottom: 0 }}>
          <span className="eyebrow">Tool response (what the agent reads back)</span>
          <div className="transcript">
            <pre>{transcript}</pre>
          </div>
        </div>
      )}
    </section>
  );
}
