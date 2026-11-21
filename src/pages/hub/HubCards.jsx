import { HubCard } from '../../ui-kit/HubCard/index.jsx';
import { ArtifactTile } from '../../ui-kit/ArtifactTile/index.jsx';
import { ReviewStepper } from '../../ui-kit/ReviewStepper/index.jsx';

const DEMO = 'Open the gear (bottom-right) for the Review toolbar. Defaults: Admin, Enterprise, light, 300 issues.';

/** Persona and plan shortcuts shown inside the mock card. Each opens the mock in a new tab with that persona or plan already selected. */
function Shortcuts({ personas, plans }) {
  return (
    <>
      <p><strong>Open as</strong> (new tab, sets the persona)</p>
      <ul className="dq-hubcard__tiles">{personas.map((p) => <li key={p.id}><ArtifactTile href={p.url} title={p.title} hint={p.hint} /></li>)}</ul>
      <p><strong>Plan switch</strong>: paid features show a lock banner. Or use the gear, then Plan.</p>
      <ul className="dq-hubcard__tiles">{plans.map((p) => <li key={p.id}><ArtifactTile href={p.url} title={p.title} hint={p.hint} /></li>)}</ul>
    </>
  );
}

export function CardView({ card, manifest, review }) {
  const r = review.get(card.id);
  const extra = card.personas ? <Shortcuts personas={manifest.personas} plans={manifest.plans} />
    : card.tour ? <><p>{DEMO}</p><ReviewStepper label="Ten-minute demo" orientation="vertical" steps={manifest.tour.map((t) => ({ id: t.n, n: t.n, time: t.time, title: t.title, blurb: t.text }))} /></> : null;
  return <HubCard id={card.id} {...card} review={r} onReview={(p) => review.update(card.id, p)}>{extra}</HubCard>;
}
