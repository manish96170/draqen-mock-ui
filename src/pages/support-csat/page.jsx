import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { DashboardPage } from '../../templates/index.js';
import { Chart } from '../../ui-kit/Chart/index.jsx';
import { Rating } from '../../ui-kit/Rating/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { useT } from '../../i18n/index.jsx';

const NOW = Date.UTC(2026, 10, 16, 9);
const avg = (l) => (l.length ? l.reduce((n, x) => n + x.score, 0) / l.length : 0);

export default function CsatPage() {
  const t = useT();
  const members = useSelector((s) => s.members.entities);
  const [days, setDays] = useState('30');
  const [team, setTeam] = useState('t-sup');
  const sent = useMemo(() => SEEDS.support.csat.filter((x) => x.teamId === team && NOW - new Date(x.at) <= Number(days) * 86400000), [days, team]);
  const done = sent.filter((x) => x.sent);
  const byAgent = [...new Set(done.map((x) => x.agentId))].map((id) => { const l = done.filter((x) => x.agentId === id); return { id, name: members[id]?.name, n: l.length, score: avg(l) }; });
  const dist = [1, 2, 3, 4, 5].map((n) => ({ id: `s${n}`, label: `${n}★`, value: done.filter((x) => x.score === n).length }));
  const widgets = [
    { id: 'kpi', title: t('sup.csat.summary'), span: 3, node: <Stack gap="6" wrap><StatTile label={t('sup.csat.score')} value={<Rating value={avg(done)} label={t('sup.csat.score')} />} hint={`${done.length} ${t('sup.csat.responses')}`} /><StatTile label={t('sup.csat.rate')} value={`${sent.length ? Math.round((done.length / sent.length) * 100) : 0}%`} hint={t('sup.csat.rate.hint', { n: sent.length })} /><StatTile tone={avg(done) >= 4 ? 'success' : 'warning'} label={t('sup.csat.satisfied')} value={`${done.length ? Math.round((done.filter((x) => x.score >= 4).length / done.length) * 100) : 0}%`} hint={t('sup.csat.satisfied.hint')} /></Stack> },
    { id: 'dist', title: t('sup.csat.dist'), span: 1, node: <Chart type="bar" label={t('sup.csat.dist')} data={dist} /> },
    { id: 'agents', title: t('sup.csat.byagent'), span: 2, node: <SimpleTable label={t('sup.csat.byagent')} rows={byAgent} columns={[{ id: 'n', header: t('sup.csat.agent'), render: (r) => r.name }, { id: 'c', header: t('sup.csat.responses'), align: 'end', render: (r) => r.n }, { id: 's', header: t('sup.csat.score'), render: (r) => <Rating value={r.score} label={r.name} /> }]} /> },
    { id: 'comments', title: t('sup.csat.comments'), span: 3, node: <Stack dir="col" gap="2" align="stretch">{done.filter((x) => x.comment).slice(0, 8).map((x) => <MiniRow key={x.id} kicker={x.ticketId} leading={<Rating value={x.score} label={x.ticketId} />} title={x.comment} meta={members[x.agentId]?.name} onClick={() => { location.hash = `#/support/ticket/${x.ticketId}`; }} />)}</Stack> },
  ];
  return (
    <>
      <Banner tone="info">{t('sup.csat.default_off')}</Banner>
      <DashboardPage title={t('sup.csat.title')} widgets={widgets} toolbar={<Stack gap="3">
        <Select aria-label={t('sup.csat.period')} value={days} onChange={setDays} options={['30', '60', '90'].map((d) => ({ id: d, label: t('sup.csat.days', { n: d }) }))} />
        <Select aria-label={t.term('team')} value={team} onChange={setTeam} options={[{ id: 't-sup', label: 'Support' }]} /></Stack>} />
    </>
  );
}
