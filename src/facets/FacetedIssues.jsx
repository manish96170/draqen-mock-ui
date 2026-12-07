import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Button } from '../ui-kit/Button/index.jsx';
import { Chip } from '../ui-kit/Chip/index.jsx';
import { Tooltip } from '../ui-kit/Tooltip/index.jsx';
import { matchAst } from '../store/queryEngine.js';
import { personaById } from '../personas/index.js';
import { useFacets } from './useFacets.jsx';
import { useSeeChips } from './useSeeChips.js';
import { useInsights } from '../insights/useInsights.jsx';
import { ProjectPeek } from '../insights/ProjectPeek.jsx';

/** Persona kinds that may see the facet panel: staff only, never customer or guest views (F07b 9.2, B50-14). */
export const canSeeFacets = (persona) => persona?.kind === 'staff';

/**
 * Hosts the Details facet panel next to an issue list that is a shared set (project, cycle, saved view; F07b 9.2).
 * `issues` is the scope the viewer already sees; `children({ apply, leaves })` renders the list: `apply(list)` filters rows by the transient chips,
 * `leaves` are the same chips as filter leaves for query-driven lists. Never mount it on My issues, inbox, triage or customer views.
 * `insights` = {kind, id, name, viewKey} adds the Insights panel (project issue lists, F08c 8; never on cycle pages, which have their own charts): same slot as Details, burn-up and flow on its scope.
 */
export function FacetedIssues({ issues, insights, children }) {
  const persona = personaById(useSelector((s) => s.settings.persona));
  const chips = useSeeChips();
  const f = useFacets({ issues, addSee: chips.add });
  const [peek, setPeek] = useState(null);
  const ins = useInsights({ issues: insights ? issues : [], viewKey: insights?.viewKey, active: !!peek, facets: f, onSee: f.onSee, onChips: chips.addMany, onOpenIssue: (id) => setPeek(id),
    scope: insights ? { ...insights, issues, extraFilter: chips.see.length > 0 } : null });
  const staff = canSeeFacets(persona);
  const details = staff && !!f.toolbar;
  const insightsOn = staff && !!insights && !!ins.toolbar;
  const on = details || insightsOn;
  const ast = { op: 'and', children: chips.leaves };
  const apply = (list) => (chips.leaves.length ? list.filter((i) => matchAst(i, ast)) : list);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, flex: 1 }}>
      {on && (
        <div role="toolbar" aria-label="Issue list options" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {chips.see.map((c) => <Chip key={c.facet} tone="accent" onRemove={() => chips.remove(c.facet)} removeLabel={`Remove ${c.facet} chip`}>{c.facet}: {c.label}</Chip>)}
          <span style={{ flex: 1 }} />
          {details && <Tooltip label="View details"><Button size="sm" icon="list" aria-pressed={f.toolbar.open} onClick={f.toolbar.toggle}>Details</Button></Tooltip>}
          {insightsOn && <Tooltip label="View insights"><Button size="sm" icon="chart" aria-pressed={ins.toolbar.open} onClick={ins.toolbar.toggle}>Insights <Chip tone="accent">Plus</Chip></Button></Tooltip>}
        </div>
      )}
      <div style={{ display: 'flex', gap: 12, minWidth: 0, flex: 1 }}>
        <div style={{ flex: 1, minWidth: 0 }}>{children({ apply: on ? apply : (l) => l, leaves: on ? chips.leaves : [] })}</div>
        {peek ? <ProjectPeek id={peek} onClose={() => setPeek(null)} /> : (details && f.pane(f.onSee)) || (insightsOn && ins.pane)}
      </div>
    </div>
  );
}
