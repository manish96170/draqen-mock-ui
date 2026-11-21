import { HubHero } from '../../ui-kit/HubHero/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { ProgressRing } from '../../ui-kit/ProgressRing/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';

const tiles = (s) => [
  ['Mock routes', s.routes, `${s.personas} personas`], ['UI components', s.components], ['Diagrams', s.diagrams, `${s.diagramsArch} arch · ${s.diagramsFlows} flows · ${s.diagramsJobs} jobs`],
  ['Feature docs', s.featureDocs, 'F00-F29 and S1'], ['ADRs', s.adrs], ['Spikes', s.spikeBriefs, `${s.spikeReports} reports`], ['DB tables', s.tables, `${s.columns.toLocaleString('en')} columns`],
  ['Permission atoms', s.atoms, `${s.entitlements} plan keys`], ['Events', s.events], ['Work units', s.workUnits.toLocaleString('en'), `${s.sessionDays.toLocaleString('en')} session-days`], ['Critical path', s.criticalPathUnits, `units · ${s.criticalPathDays} days`],
];

export function HeroBlock({ manifest, review, onExport, onPrompt, onReset }) {
  const { product, stats } = manifest;
  const pct = review.total ? Math.round((review.done / review.total) * 100) : 0;
  return (
    <HubHero eyebrow="Review hub" title={`${product.name}: review everything before coding starts`} summary={`${product.tagline} ${stats.artifacts} artifacts in ${stats.cards} cards, in a recommended order. Every Open button uses a new tab.`}
      actions={<><Button variant="primary" onClick={onExport} icon="paperclip">Export my review notes</Button><Button onClick={onPrompt} icon="sparkle">Copy as prompt for an AI reviewer</Button><Button variant="ghost" onClick={onReset}>Clear progress</Button></>}
      aside={<><ProgressRing value={pct} size={88} label="Review progress" tone={pct === 100 ? 'success' : 'accent'} /><div><strong className="dq-tabular">{review.done} of {review.total}</strong><br />cards reviewed</div></>}>
      {tiles(stats).map(([label, value, hint]) => <StatTile key={label} label={label} value={value} hint={hint} />)}
    </HubHero>
  );
}
