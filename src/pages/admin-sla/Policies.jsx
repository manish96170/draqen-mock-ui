import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

const LVL = { Urgent: 1, High: 2, Medium: 3, Low: 4 };
export function Policies() {
  const t = useT();
  const [pol, setPol] = usePersistentState('admin-sla.pol', SEEDS.sla.policies);
  const [sel, setSel] = useState('sp-1');
  const [recalc, setRecalc] = useState(false);
  const cur = pol.find((p) => p.id === sel);
  const move = (i, d) => setPol((l) => { const n = [...l]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n.map((p, k) => ({ ...p, order: k + 1 })); });
  const edit = (pri, k, v) => setPol((l) => l.map((p) => (p.id === sel ? { ...p, targets: p.targets.map((x) => (x.priority === pri ? { ...x, [k]: Number(v) } : x)) } : p)));
  return (
    <Stack dir="col" gap="5" align="stretch">
      <SectionCard title="Applicability order" description="First match wins. The last policy is the fallback.">
        <Stack dir="col" gap="2" align="stretch">
          {pol.map((p, i) => (
            <Stack key={p.id} gap="3"><Chip tone={p.id === sel ? 'accent' : 'neutral'} onClick={() => setSel(p.id)}>{p.order}. {p.name}</Chip><span>{p.filter}</span><Chip>{p.open} open {t.term('issue', true).toLowerCase()}</Chip>
              <IconButton icon="chevronUp" label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(i, -1)} /><IconButton icon="chevronDown" label={`Move ${p.name} down`} disabled={i === pol.length - 1} onClick={() => move(i, 1)} /></Stack>
          ))}
        </Stack>
      </SectionCard>
      <SectionCard title={`Targets: ${cur.name}`} description="Minutes. Per priority, in business or calendar time.">
        <Stack dir="col" gap="3" align="stretch">
          <Select aria-label="Time type" options={[{ id: 'business', label: 'Business time' }, { id: 'calendar', label: 'Calendar time' }]} value={cur.timeType} onChange={(timeType) => setPol((l) => l.map((p) => (p.id === sel ? { ...p, timeType } : p)))} />
          <Stack dir="col" height="170px" align="stretch">
            <DataTable label="Targets per priority" rows={cur.targets} getRowId={(r) => r.priority} rowHeight={36} columns={[
              { id: 'priority', header: t.term('priority'), width: 140, render: (r) => <Stack gap="2"><PriorityIcon level={LVL[r.priority]} />{r.priority}</Stack> },
              { id: 'firstResponse', header: 'First response (min)', width: 170, render: (r) => <Input type="number" aria-label={`${r.priority} first response`} value={r.firstResponse} onChange={(e) => edit(r.priority, 'firstResponse', e.target.value)} /> },
              { id: 'resolution', header: 'Resolution (min)', width: 160, render: (r) => <Input type="number" aria-label={`${r.priority} resolution`} value={r.resolution} onChange={(e) => edit(r.priority, 'resolution', e.target.value)} /> }]} />
          </Stack>
          <Switch label={`Recalculate open ${t.term('issue', true).toLowerCase()} on save (${cur.open} affected)`} checked={recalc} onChange={setRecalc} />
        </Stack>
      </SectionCard>
    </Stack>
  );
}
