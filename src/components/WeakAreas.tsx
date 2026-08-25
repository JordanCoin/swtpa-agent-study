import { useAppState } from '../state/store';

export function WeakAreas() {
  const { weakAreas } = useAppState();

  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Content areas</h2>
        <span className="eyebrow">get_weak_areas</span>
      </div>
      {weakAreas.length === 0 ? (
        <p className="empty">
          Nothing scored yet. Areas appear here, weakest first, as soon as questions are
          answered.
        </p>
      ) : (
        <div className="chips">
          {weakAreas.map((area) => {
            let className = 'chip';
            if (area.rank === 1 && area.accuracy < 100) className += ' chip--worst';
            else if (area.accuracy >= 80) className += ' chip--strong';
            return (
              <div key={area.category} className={className}>
                <span className="chip__rank">{area.rank}</span>
                <span className="chip__name">
                  {area.category}
                  <br />
                  <span className="chip__attempts">
                    {area.correct} of {area.attempted} correct
                  </span>
                </span>
                <span className="chip__score">{area.accuracy}%</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
