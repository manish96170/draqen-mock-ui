import { useState } from 'react';
import { Tabs, TabPanel } from '../Tabs/index.jsx';
import { Button } from '../Button/index.jsx';
import './styles.css';

/**
 * Facet breakdown of a view (F07b): one tab per facet, rows with name and count, "See issues" on hover and on keyboard focus.
 * `results` = [{facet, values, other, none, truncated}] from computeFacet; `onSee(facet, key)` adds a transient chip. Shared by the side panel and the Insights panel.
 * @param {{facets:[string,string][], results:any[], onSee:(facet:string,key:string,label:string)=>void, loading?:boolean, error?:string, onRetry?:()=>void}} props
 */
export function FacetPanel({ facets, results, onSee, loading, error, onRetry }) {
  const [tab, setTab] = useState(facets[0][0]);
  const cur = results.find((r) => r.facet === tab);
  const row = (v, clickable = true) => (
    <li key={v.key} className="dq-facet__row">
      <span className="dq-facet__name">{v.label}</span>
      <span className="dq-facet__count dq-tabular" aria-label={`${v.count} issues`}>{v.count > 10000 ? '10,000+' : v.count}</span>
      {clickable && <Button size="sm" variant="ghost" className="dq-facet__see" aria-label={`See issues: ${v.label}`} onClick={() => onSee(tab, v.key, v.label)}>See issues</Button>}
    </li>
  );
  return (
    <section className="dq-facet" aria-label="Breakdown">
      <Tabs label="Facets" value={tab} onChange={setTab} tabs={facets.map(([id, label]) => ({ id, label }))} />
      <TabPanel id={tab} value={tab}>
        {error ? <p role="alert">{error} {onRetry && <Button size="sm" onClick={onRetry}>Retry</Button>}</p>
          : loading ? <p role="status">Loading</p>
          : !cur || (!cur.values.length && !cur.none) ? <p role="status">No issues in this view</p>
          : <ul className="dq-facet__list">
            {cur.values.map((v) => row(v))}
            {cur.other && row(cur.other, false)}
            {cur.none && row(cur.none)}
          </ul>}
      </TabPanel>
    </section>
  );
}
