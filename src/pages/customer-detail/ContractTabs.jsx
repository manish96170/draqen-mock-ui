import { useSelector } from 'react-redux';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { money } from './Badges.jsx';

export function ProjectsTab({ c, t }) {
  const projects = useSelector((s) => s.projects.entities);
  const list = c.projects.map((id) => projects[id]).filter(Boolean);
  return (
    <SectionCard title={t('sup.customers.tab.projects')} description={t('sup.projects.hint')}>
      <Stack dir="col" gap="3" align="stretch">
        {list.map((p) => <MiniRow key={p.id} title={p.name} kicker={p.key} meta={`${p.progress}%`} trailing={<Chip tone={p.health === 'on_track' ? 'success' : p.health === 'at_risk' ? 'warning' : 'danger'}>{p.health.replace('_', ' ')}</Chip>} />)}
        {!list.length && <EmptyState icon="folder" title={t('sup.projects.none')} />}
      </Stack>
    </SectionCard>
  );
}

export function SlaTab({ c, t }) {
  const policy = SEEDS.sla.policies.find((p) => p.id === c.slaPolicy);
  const cal = SEEDS.sla.calendars.find((x) => x.id === c.calendar);
  const total = new Date(c.contract.end) - new Date(c.contract.start), done = Date.now() - new Date(c.contract.start);
  return (
    <Stack dir="col" gap="6" align="stretch">
      <SectionCard title={t('sup.sla.contract')}>
        <PropertyRow label={t('sup.sla.plan')}>{c.contract.plan}</PropertyRow>
        <PropertyRow label={t('sup.sla.term')}>{c.contract.start} → {c.contract.end}</PropertyRow>
        <PropertyRow label={t('sup.customers.arr')}>{money(t, c.arr)}</PropertyRow>
        <ProgressBar value={Math.max(0, Math.min(100, Math.round((done / total) * 100)))} label={t('sup.sla.elapsed')} />
      </SectionCard>
      <SectionCard title={t('sup.sla.policy')}>
        <PropertyRow label={t('sup.sla.policy')}>{policy?.name}</PropertyRow>
        <PropertyRow label={t('sup.sla.calendar')}>{cal ? `${cal.name} · ${cal.hours} ${cal.tz}` : '—'}</PropertyRow>
        {policy?.targets.map((x) => <PropertyRow key={x.priority} label={x.priority}>{t('sup.sla.targets', { fr: x.firstResponse, res: x.resolution })}</PropertyRow>)}
      </SectionCard>
    </Stack>
  );
}

export function ActivityTab({ c, t, members }) {
  const events = [...c.tickets.map((x) => ({ id: x.id, at: x.createdAt, text: t('sup.activity.ticket', { key: x.key, subject: x.subject }) })),
    { id: 'own', at: c.lastActivity, text: t('sup.activity.owner', { name: members[c.ownerId]?.name || '—' }) }].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <SectionCard title={t('sup.customers.tab.activity')}>
      <Stack dir="col" gap="2" align="stretch">{events.map((e) => <MiniRow key={e.id} leading={<Chip icon="clock">{new Date(e.at).toLocaleDateString(t.lang)}</Chip>} title={e.text} />)}</Stack>
    </SectionCard>
  );
}
