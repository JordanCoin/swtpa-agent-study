import { useAppState } from '../state/store';

function prettyDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * The dated plan, rendered only once the agent has called
 * get_study_prescription with an exam date it carried in from somewhere else,
 * usually the learner's calendar. That hand-off is the point: context the page
 * never had, turned into something the page can show.
 */
export function PrescriptionCard() {
  const { prescription } = useAppState();
  if (!prescription) return null;

  const { status, weeks, headline, note, examDate, basedOn, totalHours } = prescription;

  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Countdown plan</h2>
        <span className="eyebrow">get_study_prescription</span>
      </div>
      <div className="qcard__meta">
        <span className="tag tag--gold">Exam {prettyDate(examDate)}</span>
        {status === 'ok' && (
          <span className="tag tag--teal">
            {weeks.length} week{weeks.length === 1 ? '' : 's'}, about {totalHours} hours
          </span>
        )}
        {status !== 'ok' && <span className="tag tag--plum">Needs a new date</span>}
      </div>
      <p className="prescription__headline">{headline}</p>

      {status === 'ok' && (
        <>
          <p className="empty" style={{ marginBottom: 14 }}>
            Built around {basedOn.join(', ')}.
          </p>
          <ol className="plan">
            {weeks.map((week) => (
              <li key={week.weekNumber} className="plan__item">
                <span className="plan__num">W{week.weekNumber}</span>
                <div className="plan__body">
                  <div className="plan__meta">
                    {prettyDate(week.startDate)} to {prettyDate(week.endDate)} &middot;{' '}
                    {week.targetHours} hours
                  </div>
                  <h3>{week.focus}</h3>
                  <p>{week.goal}</p>
                  <ul className="sessions">
                    {week.sessions.map((session) => (
                      <li key={session}>{session}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      {note && <p className="prescription__note">{note}</p>}
    </section>
  );
}
