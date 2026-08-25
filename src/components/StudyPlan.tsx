import { useAppState } from '../state/store';

export function StudyPlan() {
  const { plan } = useAppState();
  const totalMinutes = plan.reduce((sum, s) => sum + s.estimatedMinutes, 0);

  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Your plan</h2>
        <span className="eyebrow">build_study_plan</span>
      </div>
      {plan.length === 0 ? (
        <p className="empty">
          No plan yet. Once there are results to work from, your agent can assemble an ordered
          plan here, weakest area first.
        </p>
      ) : (
        <>
          <p className="empty" style={{ marginBottom: 14 }}>
            {plan.length} steps, about {Math.round((totalMinutes / 60) * 10) / 10} hours of
            focused work.
          </p>
          <ol className="plan">
            {plan.map((step) => (
              <li key={step.order} className="plan__item">
                <span className="plan__num">{step.order}</span>
                <div className="plan__body">
                  <div className="plan__meta">
                    {step.category} &middot; {step.estimatedMinutes} min
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.action}</p>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
