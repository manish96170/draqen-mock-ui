import { useSelector } from 'react-redux';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { sel, selectIssueKeyMap } from '../../store/selectors.js';
import { docActions } from '../../store/knowledge.js';
import { useNavigate } from '../../router/index.jsx';

const ICON = { completed: 'check', started: 'clock', canceled: 'x' };

export function LinksPanel({ doc, html }) {
  const nav = useNavigate();
  const keyMap = useSelector(selectIssueKeyMap);
  const issues = useSelector((s) => s.issues.entities);
  const dashboards = useSelector(sel.dashboards.selectAll);
  const keys = [...new Set([...html.matchAll(/#?\b([A-Z]{2,4}-\d+)\b/g)].map((m) => m[1]))].filter((k) => keyMap.has(k));
  const embeds = doc.embeds || [];
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <SectionCard title="Linked issues" description="Type #ENG-3 in the text">
        {keys.length ? keys.map((k) => { const i = issues[keyMap.get(k)]; return (
          <div key={k}><Chip icon={ICON[i.statusCategory] || 'dot'} tone={i.statusCategory === 'completed' ? 'success' : 'neutral'} onClick={() => nav(`/issue/${k}`)}>{k} · {i.statusCategory}</Chip> {i.title}</div>); }) : 'No issue links yet.'}
      </SectionCard>
      <SectionCard title="Embedded views" description="Read-only">
        {dashboards.map((d) => <Switch key={d.id} label={d.name} checked={embeds.includes(d.id)} onChange={(c) => docActions.update(doc.id, { embeds: c ? [...embeds, d.id] : embeds.filter((x) => x !== d.id) })} />)}
        {embeds.map((id) => <Chip key={id} icon="chart">{dashboards.find((d) => d.id === id)?.name} · {dashboards.find((d) => d.id === id)?.widgets} widgets</Chip>)}
      </SectionCard>
    </div>
  );
}
