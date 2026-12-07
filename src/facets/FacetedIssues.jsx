import { useSelector } from 'react-redux';
import { Button } from '../ui-kit/Button/index.jsx';
import { Chip } from '../ui-kit/Chip/index.jsx';
import { Tooltip } from '../ui-kit/Tooltip/index.jsx';
import { matchAst } from '../store/queryEngine.js';
import { personaById } from '../personas/index.js';
import { useFacets } from './useFacets.jsx';
import { useSeeChips } from './useSeeChips.js';

/** Persona kinds that may see the facet panel: staff only, never customer or guest views (F07b 9.2, B50-14). */
export const canSeeFacets = (persona) => persona?.kind === 'staff';

/**
 * Hosts the Details facet panel next to an issue list that is a shared set (project, cycle, saved view; F07b 9.2).
 * `issues` is the scope the viewer already sees; `children({ apply, leaves })` renders the list: `apply(list)` filters rows by the transient chips,
 * `leaves` are the same chips as filter leaves for query-driven lists. Never mount it on My issues, inbox, triage or customer views.
 */
export function FacetedIssues({ issues, children }) {
  const persona = personaById(useSelector((s) => s.settings.persona));
  const chips = useSeeChips();
  const f = useFacets({ issues, addSee: chips.add });
  const on = canSeeFacets(persona) && !!f.toolbar;
  const ast = { op: 'and', children: chips.leaves };
  const apply = (list) => (chips.leaves.length ? list.filter((i) => matchAst(i, ast)) : list);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, flex: 1 }}>
      {on && (
        <div role="toolbar" aria-label="Issue list options" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {chips.see.map((c) => <Chip key={c.facet} tone="accent" onRemove={() => chips.remove(c.facet)} removeLabel={`Remove ${c.facet} chip`}>{c.facet}: {c.label}</Chip>)}
          <span style={{ flex: 1 }} />
          <Tooltip label="View details"><Button size="sm" icon="list" aria-pressed={f.toolbar.open} onClick={f.toolbar.toggle}>Details</Button></Tooltip>
        </div>
      )}
      <div style={{ display: 'flex', gap: 12, minWidth: 0, flex: 1 }}>
        <div style={{ flex: 1, minWidth: 0 }}>{children({ apply: on ? apply : (l) => l, leaves: on ? chips.leaves : [] })}</div>
        {on && f.pane(f.onSee)}
      </div>
    </div>
  );
}
