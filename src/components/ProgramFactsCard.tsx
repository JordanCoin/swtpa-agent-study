import { PROGRAM_FACTS } from '../data/programFacts';

/**
 * The facts a shopping agent pulls, shown to the human too.
 *
 * Deliberately quiet: this is not a sales panel. It exists so what an agent
 * reads through get_program_facts and what a person reads on the page are the
 * same claims, including the parts that are inconvenient, like the trial not
 * running on iOS.
 */
export function ProgramFactsCard() {
  const f = PROGRAM_FACTS;

  return (
    <section className="panel facts">
      <div className="panel__head">
        <h2>Program facts</h2>
        <span className="eyebrow">get_program_facts</span>
      </div>
      <dl className="facts__list">
        <div>
          <dt>Price</dt>
          <dd>
            ${f.pricing.amountUSD} once, no subscription and no renewal. That is what until you
            pass means: no second charge if it takes longer or you need to retake.
          </dd>
        </div>
        <div>
          <dt>Trial</dt>
          <dd>
            {f.trial.days} days free on the web app. The iOS app does not currently offer the
            trial.
          </dd>
        </div>
        <div>
          <dt>Covers</dt>
          <dd>{f.examLevels.join(', ')} on web and iOS.</dd>
        </div>
      </dl>
      <p className="facts__fine">{f.demoDisclosure}</p>
      <p className="facts__fine">{f.trademark}</p>
    </section>
  );
}
