import { useState } from 'react';
import type { Category, ExamLevel } from '../diagnostic/types';
import { CATEGORIES, EXAM_LEVELS } from '../diagnostic/types';
import { clearStored } from '../state/persistence';
import { useAppState } from '../state/store';
import { callTool } from '../webmcp/tools';
import type { ToolResponse } from '../webmcp/types';

function responseText(res: ToolResponse): string {
  return res.content.map((c) => c.text).join('\n');
}

/** A sensible default exam date, six weeks out, so the demo needs no typing. */
function defaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 45);
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/**
 * Demo mode.
 *
 * WebMCP is experimental, so most browsers today expose modelContext on neither
 * document nor navigator, and there is no agent to drive the page. This console fires the exact same tool
 * functions by hand, through the same callTool path an agent uses, so the app
 * is fully demonstrable anywhere and so the tools can be exercised without a
 * host during development.
 */
export function AgentConsole() {
  const { agentPresent, hostSource, session, practice, lastResult, previousVisit, runningTool } =
    useAppState();
  const [examLevel, setExamLevel] = useState<ExamLevel>('LCSW');
  const [category, setCategory] = useState<Category>(CATEGORIES[0]);
  const [examDate, setExamDate] = useState<string>(defaultExamDate);
  const [transcript, setTranscript] = useState<string>('');

  const busy = runningTool !== null;
  // explain_reasoning needs a question the learner has actually answered.
  const explainTarget = lastResult
    ? { questionId: lastResult.questionId, answer: lastResult.choice }
    : practice?.choice
      ? { questionId: practice.question.id, answer: practice.choice }
      : null;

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
          ? `An agent is connected via ${hostSource ?? 'modelContext'} and can call these tools directly. You can also fire them by hand here.`
          : 'No WebMCP host detected in this browser, on either document.modelContext or navigator.modelContext, so there is no agent to drive the page. These buttons call the exact same tools an agent would, so you can see the whole loop.'}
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
          {/*
            Deliberately reachable with no session when a previous visit is
            stored: recalling last visit's number is the returning-agent
            behavior, and demo mode has to be able to show it.
          */}
          <button
            type="button"
            className="btn"
            disabled={busy || (!session && !previousVisit)}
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

      <div className="console__group">
        <span className="eyebrow">Coach over time, and evaluate the program</span>
        <div className="btn-row">
          <input
            type="date"
            className="select"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            aria-label="Exam date"
          />
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => void run('get_study_prescription', { examDate })}
          >
            get_study_prescription
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy || !explainTarget}
            onClick={() => explainTarget && void run('explain_reasoning', explainTarget)}
          >
            explain_reasoning
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => void run('get_program_facts')}
          >
            get_program_facts
          </button>
        </div>
      </div>

      <div className="console__group">
        <span className="eyebrow">
          {previousVisit
            ? `Stored from a previous visit on ${new Date(previousVisit.at).toLocaleDateString()}`
            : 'Nothing stored from a previous visit yet'}
        </span>
        <div className="btn-row">
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => {
              clearStored();
              window.location.reload();
            }}
          >
            forget me and reload
          </button>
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
