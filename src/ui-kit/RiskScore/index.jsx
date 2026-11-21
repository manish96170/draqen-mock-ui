import { Chip } from '../Chip/index.jsx';
import { TreeView } from '../TreeView/index.jsx';
import './styles.css';

const TONE = { Low: 'success', Typical: 'neutral', High: 'warning', 'Very high': 'danger' };
const ICON = { Low: 'check', Typical: 'minus', High: 'warning', 'Very high': 'bolt' };
const RANK = { Low: 1, Typical: 2, High: 3, 'Very high': 4 };

/** Areas ordered by level descending; ties keep the supplied order (F29 RULE-39). */
export const sortAreas = (areas) => areas.map((a, i) => [a, i]).sort((x, y) => RANK[y[0].level] - RANK[x[0].level] || x[1] - y[1]).map((x) => x[0]);

/** Tree nodes for risk areas: each area path ("src/ledger/") gets its parent segments as folders; the level chip carries the explanation as its tooltip. */
export function areaNodes(areas) {
  const nodes = new Map();
  for (const a of sortAreas(areas)) {
    const parts = a.area.split('/').filter(Boolean);
    parts.forEach((p, i) => {
      const id = parts.slice(0, i + 1).join('/');
      if (!nodes.has(id)) nodes.set(id, { id, title: p, parentId: i ? parts.slice(0, i).join('/') : null, icon: 'folder' });
      if (i === parts.length - 1) nodes.set(id, { ...nodes.get(id), title: <>{p} <Chip tone={TONE[a.level]} icon={ICON[a.level]} title={a.explanation}>{a.level}</Chip></> });
    });
  }
  return [...nodes.values()];
}

/**
 * Risk level chip (icon shape differs per level) and, with `areas`, the tree of risky areas with explanations,
 * who reported it and when, and a greyed "stale" note when the score targets an older head (`stale`, `staleSha`).
 * @param {{score:number, level:string, areas?:{area:string,level:string,explanation?:string}[], compact?:boolean, reporter?:string, updatedAt?:string, stale?:boolean, staleSha?:string}} props
 */
export function RiskScore({ score, level, areas, compact, reporter, updatedAt, stale, staleSha }) {
  const chip = <Chip tone={stale ? 'neutral' : TONE[level]} icon={ICON[level]} title={`Risk score ${score} of 100${stale ? ` (stale: for ${staleSha})` : ''}`}>{compact ? level : `${level} risk · ${score}`}</Chip>;
  if (compact || !areas?.length) return chip;
  return (
    <div className={`dq-risk${stale ? ' is-stale' : ''}`}>
      {chip}
      {stale && <p className="dq-risk__meta">Stale: this score is for {staleSha}, an older head.</p>}
      <TreeView label="Risk areas" readOnly nodes={areaNodes(areas)} />
      <ul className="dq-risk__why" aria-label="Why these areas">{sortAreas(areas).filter((a) => a.explanation).map((a) => <li key={a.area}><code>{a.area}</code> {a.explanation}</li>)}</ul>
      {reporter && <p className="dq-risk__meta">Reported by {reporter}{updatedAt ? ` on ${updatedAt.slice(0, 10)}` : ''}</p>}
    </div>
  );
}
