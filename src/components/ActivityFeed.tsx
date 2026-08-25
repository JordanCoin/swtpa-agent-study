import { useAppState } from '../state/store';

function timeOf(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/** Every tool call, as it lands. This is what makes the demo legible on camera. */
export function ActivityFeed() {
  const { activity, runningTool } = useAppState();

  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Tool activity</h2>
        {runningTool ? (
          <span className="running">
            <span className="running__dot" />
            {runningTool}
          </span>
        ) : (
          <span className="eyebrow">{activity.length} calls</span>
        )}
      </div>
      {activity.length === 0 ? (
        <p className="empty">Nothing yet. Every tool call an agent makes shows up here.</p>
      ) : (
        <ul className="activity">
          {activity.map((entry) => (
            <li
              key={entry.id}
              className={`activity__row${entry.ok ? '' : ' activity__row--error'}`}
            >
              <span className="activity__tool">{entry.tool}</span>
              <span className="activity__detail">{entry.detail}</span>
              <span className="chip__attempts">{timeOf(entry.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
