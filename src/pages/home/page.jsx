import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { DashboardPage } from '../../templates/index.js';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { CATALOG, useWidgets } from './useWidgets.js';
import { renderWidget } from './Widgets.jsx';

const VIEWS = [
  { id: 'v1', title: 'Active sprint', icon: 'cycle', to: '/team/ENG/issues' }, { id: 'v2', title: 'Open bugs', icon: 'warning', to: '/team/ENG/issues' }, { id: 'v3', title: 'Support backlog', icon: 'inbox', to: '/team/SUP/issues' },
];

export default function HomePage() {
  const t = useT();
  const nav = useNavigate();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const issues = useSelector(sel.issues.selectAll);
  const statuses = useSelector(sel.statuses.selectEntities);
  const tickets = useSelector(sel.tickets.selectAll);
  const w = useWidgets();
  const mine = useMemo(() => issues.filter((i) => i.assigneeId === persona.memberId && !['completed', 'canceled'].includes(i.statusCategory)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [issues, persona.memberId]);
  const ctx = { mine, statuses, tickets, views: VIEWS, nav, open: (i) => nav(`/issue/${i.key}`) };
  const widgets = w.ids.map((id, n) => { const c = CATALOG.find((x) => x.id === id); return {
    ...c, node: renderWidget(id, ctx),
    actions: <>
      <IconButton icon="chevronUp" label={`Move ${c.title} earlier`} size="sm" disabled={n === 0} onClick={() => w.move(id, -1)} />
      <IconButton icon="chevronDown" label={`Move ${c.title} later`} size="sm" disabled={n === w.ids.length - 1} onClick={() => w.move(id, 1)} />
      <IconButton icon="x" label={`Remove ${c.title}`} size="sm" onClick={() => w.remove(id)} /></>,
  }; });
  const missing = CATALOG.filter((c) => !w.ids.includes(c.id));
  const toolbar = (
    <div style={{ display: 'flex', gap: 8 }}>
      <Menu label="Add widget" trigger={<Button size="sm" icon="plus" disabled={!missing.length}>Add widget</Button>} items={missing.map((c) => ({ id: c.id, label: c.title, onSelect: () => w.add(c.id) }))} />
      <Button size="sm" variant="ghost" onClick={w.reset}>{t('nav.reset')}</Button>
    </div>
  );
  if (persona.kind !== 'staff') return <EmptyState icon="home" title={t('nav.my_tickets')} description="Customers land on My tickets." action={<Button onClick={() => nav('/portal/tickets')}>{t('nav.my_tickets')}</Button>} />;
  return <DashboardPage title={`Home · ${persona.label}`} toolbar={toolbar} widgets={widgets} />;
}
