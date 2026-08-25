import { useAppState } from '../state/store';

/** Rendered when the agent calls explain_reasoning on a specific item. */
export function ReasoningCard() {
  const { reasoning } = useAppState();
  if (!reasoning) return null;

  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Why that answer</h2>
        <span className="eyebrow">explain_reasoning</span>
      </div>
      <div className="qcard__meta">
        <span className="tag tag--teal">{reasoning.category}</span>
        <span className={`tag ${reasoning.wasCorrect ? 'tag--teal' : 'tag--plum'}`}>
          You chose {reasoning.answer}
          {reasoning.wasCorrect ? ', correct' : `, key was ${reasoning.correctChoice}`}
        </span>
      </div>

      <div className="reason">
        <span className="reason__label">What this item is testing</span>
        <p>{reasoning.testingPoint}</p>
      </div>

      <div className="reason reason--right">
        <span className="reason__label">Why {reasoning.correctChoice} is keyed</span>
        <p>{reasoning.whyCorrect}</p>
      </div>

      {reasoning.whyTempting && (
        <div className="reason reason--wrong">
          <span className="reason__label">
            Why {reasoning.answer} pulled you in, and where it breaks
          </span>
          <p>{reasoning.whyTempting}</p>
        </div>
      )}

      {reasoning.commonTrap && (
        <div className="reason reason--trap">
          <span className="reason__label">
            The distractor most candidates fall for is {reasoning.commonTrap.choice}
          </span>
          <p>{reasoning.commonTrap.rationale}</p>
        </div>
      )}
    </section>
  );
}
