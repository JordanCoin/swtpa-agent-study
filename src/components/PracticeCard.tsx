import { useAppState } from '../state/store';
import { callTool } from '../webmcp/tools';

/** Rendered only when the agent has served a practice item via quiz_me. */
export function PracticeCard() {
  const { practice, runningTool } = useAppState();
  if (!practice) return null;

  const { question, choice, correctChoice, explanation, correct } = practice;
  const revealed = correctChoice !== null;

  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Practice question</h2>
        <span className="eyebrow">quiz_me</span>
      </div>
      <div className="qcard__meta">
        <span className="tag tag--plum">{question.category}</span>
      </div>
      <p className="qcard__stem">{question.stem}</p>
      <div className="options">
        {question.options.map((opt) => {
          let className = 'option';
          if (revealed) {
            if (opt.key === correctChoice) className += ' option--correct';
            else if (opt.key === choice) className += ' option--wrong';
            else className += ' option--muted';
          }
          return (
            <button
              key={opt.key}
              type="button"
              className={className}
              disabled={revealed || runningTool !== null}
              onClick={() => void callTool('submit_practice_answer', { choice: opt.key })}
            >
              <span className="option__key">{opt.key}</span>
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>
      {revealed && (
        <div className={`verdict ${correct ? 'verdict--right' : 'verdict--wrong'}`}>
          <h3>
            {correct
              ? `Correct. ${choice} is the keyed answer.`
              : `Not quite. The keyed answer is ${correctChoice}.`}
          </h3>
          <p>{explanation}</p>
        </div>
      )}
    </section>
  );
}
