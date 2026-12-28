import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import './unitstatus.css';

const LABEL = { done: 'DONE', started: 'STARTED', partial: 'PARTIAL', blocked: 'BLOCKED' };

export function UnitBadge({ badge }) {
  return <Chip className={`dq-unitbadge dq-unitbadge--${badge}`}>{LABEL[badge]}</Chip>;
}

/** Display-only: unit badges read from docs status.json at `hub:sync` time. Purple done, green started, orange partial, yellow blocked. */
export function UnitStatus({ data }) {
  if (!data) return null;
  const { totals: t, features, units } = data;
  const flagged = Object.entries(units).filter(([, u]) => u.badge === 'partial' || u.badge === 'blocked');
  return (
    <>
      <SectionCard title="Unit status" description="From docs/build/UNIT-STATUS.md, refreshed about every 6 hours. Partial and blocked are overlays and are already counted in the other numbers.">
        <div role="list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
          {[['Done', t.built, 'done'], ['Started', t.in_progress, 'started'], ['Partial', t.partial, 'partial'], ['Blocked', t.blocked, 'blocked'], ['Not confirmed', t.not_confirmed, null]].map(([l, v, b]) => (
            <div role="listitem" key={l}><StatTile label={l} value={v} hint={b ? <UnitBadge badge={b} /> : `of ${t.units.toLocaleString('en')} units`} /></div>
          ))}
        </div>
      </SectionCard>
      <SectionCard title="By feature" description="Done, started, partial and blocked units per feature.">
        <div role="list" className="dq-unitrows">
          {features.filter((f) => f.built || f.inProgress || f.partial || f.blocked).map((f) => (
            <div role="listitem" key={f.id} className="dq-unitrow"><strong>{f.id}</strong>
              <UnitBadge badge="done" /> {f.built} <UnitBadge badge="started" /> {f.inProgress}
              {f.partial ? <><UnitBadge badge="partial" /> {f.partial}</> : null}{f.blocked ? <><UnitBadge badge="blocked" /> {f.blocked}</> : null}
              <span className="dq-unitrow__of">of {f.units}</span></div>
          ))}
        </div>
      </SectionCard>
      {flagged.length > 0 && (
        <SectionCard title="Partial and blocked units" description="Notes come from the claim files.">
          <ul className="dq-unitrows">{flagged.map(([id, u]) => <li key={id} className="dq-unitrow"><UnitBadge badge={u.badge} /> <strong>{id}</strong> {u.note}</li>)}</ul>
        </SectionCard>
      )}
    </>
  );
}
