import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { RichTextEditor } from '../../ui-kit/RichTextEditor/index.jsx';
import { HealthChip } from '../../ui-kit/HealthChip/index.jsx';
import { MilestoneList } from '../../ui-kit/MilestoneList/index.jsx';
import { ProgressRing } from '../../ui-kit/ProgressRing/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { NOW } from '../../data/prng.js';
import { useT } from '../../i18n/index.jsx';

const today = new Date(NOW).toISOString().slice(0, 10);

export function Overview({ p, stats, people, edit, patch }) {
  const t = useT();
  const [title, setTitle] = useState('');
  const latest = p.updates[0];
  const addRes = () => { if (!title.trim()) return; patch({ resources: [...p.resources, { id: `r${Date.now()}`, title: title.trim(), url: '#', kind: 'link' }] }); setTitle(''); };
  return (
    <Stack dir="col" gap="5" align="stretch">
      <Stack gap="6">
        <ProgressRing value={stats.pct} size={64} label="Progress" tone={p.health === 'off_track' ? 'danger' : p.health === 'at_risk' ? 'warning' : 'accent'} />
        <StatTile label="Done" value={`${stats.done}/${stats.total}`} hint={`${stats.donePoints}/${stats.points} pts`} />
        <StatTile label="Target" value={p.targetDate} />
      </Stack>
      <RichTextEditor value={p.summary} minHeight={64} label="Description" readOnly={!edit} onChange={(h) => edit && patch({ summary: h })} />
      <SectionCard title="Latest update">
        {latest ? <div><HealthChip value={latest.health} /> <b>{people[latest.authorId]}</b> · {latest.at.slice(0, 10)}<p>{latest.body}</p></div> : 'No updates yet'}
      </SectionCard>
      <SectionCard title={t.term('milestone', true)}><MilestoneList milestones={p.milestones} today={today} /></SectionCard>
      <SectionCard title="Resources">
        {p.resources.map((r) => <MiniRow key={r.id} leading={<Icon name={r.kind === 'file' ? 'paperclip' : 'link'} />} title={<a href={r.url}>{r.title}</a>} />)}
        {edit && <Stack gap="3"><Input aria-label="Resource title" placeholder="Add link or file…" value={title} onChange={(e) => setTitle(e.target.value)} /><Button size="sm" onClick={addRes}>Add</Button></Stack>}
      </SectionCard>
    </Stack>
  );
}
