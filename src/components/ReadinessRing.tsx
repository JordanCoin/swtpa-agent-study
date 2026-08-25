import { useEffect, useRef, useState } from 'react';
import { shortDate } from '../state/persistence';
import { useAppState } from '../state/store';

const SIZE = 148;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const COUNT_MS = 1100;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * The transformation moment.
 *
 * When the agent calls get_readiness, the number the learner has been waiting
 * for counts up in front of them. Everything else on the page is information.
 * This is the part that lands.
 */
export function ReadinessRing() {
  const { readiness, previousVisit, restoredFromLastVisit } = useAppState();
  const target = readiness?.score ?? 0;
  const [displayed, setDisplayed] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    if (from === target) return;

    // With reduced motion the same loop runs but finishes on its first frame,
    // so the number simply appears.
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0
      : COUNT_MS;

    let raf = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - started) / duration);
      const value = Math.round(from + (target - from) * easeOut(t));
      setDisplayed(value);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const measured = readiness !== null;
  const offset = CIRCUMFERENCE * (1 - displayed / 100);

  const previousScore = previousVisit?.readiness?.score ?? null;
  const delta =
    measured && !restoredFromLastVisit && previousScore !== null
      ? target - previousScore
      : null;

  return (
    <section className="panel">
      <div className="panel__head">
        <h2>Readiness</h2>
        <span className="eyebrow">get_readiness</span>
      </div>
      <div className="ring-wrap">
        <div className={`ring${measured ? '' : ' ring--idle'}`}>
          <svg width={SIZE} height={SIZE} aria-hidden="true">
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="#e6dcc9"
              strokeWidth={STROKE}
            />
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="#0e8c84"
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="ring__value">
            <div className="ring__number">{measured ? displayed : '--'}</div>
            <div className="ring__of">out of 100</div>
          </div>
        </div>
        <div className="ring__side">
          {measured && readiness ? (
            <>
              <h3 className="ring__band">
                {readiness.band}
                {readiness.provisional ? ' (early read)' : ''}
              </h3>
              <p className="ring__summary">{readiness.summary}</p>
              {delta !== null && previousVisit && (
                <p
                  className={`since${delta > 0 ? ' since--up' : delta < 0 ? ' since--down' : ''}`}
                >
                  {delta > 0
                    ? `Up ${delta} since your last visit on ${shortDate(previousVisit.at)}`
                    : delta < 0
                      ? `Down ${Math.abs(delta)} since your last visit on ${shortDate(previousVisit.at)}`
                      : `Unchanged since your last visit on ${shortDate(previousVisit.at)}`}
                </p>
              )}
              {restoredFromLastVisit && previousVisit && (
                <p className="since">
                  Carried over from your last visit on {shortDate(previousVisit.at)}. Start a
                  new diagnostic to update it.
                </p>
              )}
            </>
          ) : (
            <p className="empty">
              Not measured yet. Once enough questions are answered, ask your agent for your
              readiness score and this ring fills in.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
