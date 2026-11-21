import { useState } from 'react';
import { SortableList } from '../../ui-kit/SortableList/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { ColorSwatchPicker } from '../../ui-kit/ColorSwatchPicker/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { DeleteStatusDialog } from './DeleteStatusDialog.jsx';

const { categories } = SEEDS.adminConfig;

function StatusRow({ s, set, onDelete }) {
  return (
    <>
      <span><StatusIcon category={s.category} color={s.color} /></span>
      <Input aria-label="Status name" value={s.name} onChange={(e) => set({ name: e.target.value })} />
      <Input aria-label="Customer label" placeholder="Customer label" value={s.customerLabel} onChange={(e) => set({ customerLabel: e.target.value })} />
      <ColorSwatchPicker label={`${s.name} colour`} value={s.color} onChange={(color) => set({ color })} />
      <Switch label="Pause SLA" checked={s.pausesSla} onChange={(pausesSla) => set({ pausesSla })} />
      <IconButton label={`Delete ${s.name}`} icon="trash" onClick={() => onDelete(s)} />
    </>
  );
}

export function StatusEditor({ wf, workflowId, patch }) {
  const [del, setDel] = useState(null);
  const set = (id, p) => patch({ statuses: wf.statuses.map((s) => (s.id === id ? { ...s, ...p } : s)) });
  const reorder = (cat) => (items) => patch({ statuses: categories.flatMap((c) => (c === cat ? items : wf.statuses.filter((s) => s.category === c))) });
  return (
    <>
      {wf.statuses.length > 30 && <Banner tone="warning">Max 30 statuses per workflow.</Banner>}
      {categories.map((cat) => {
        const items = wf.statuses.filter((s) => s.category === cat);
        return items.length > 0 && (
          <SectionCard key={cat} title={cat[0].toUpperCase() + cat.slice(1)}>
            <SortableList label={`${cat} statuses`} items={items} onReorder={reorder(cat)} renderItem={(s) => <StatusRow s={s} set={(p) => set(s.id, p)} onDelete={setDel} />} />
          </SectionCard>
        );
      })}
      <DeleteStatusDialog status={del} wf={wf} workflowId={workflowId} onClose={() => setDel(null)} onConfirm={(id) => { patch({ statuses: wf.statuses.filter((s) => s.id !== id) }); setDel(null); }} />
    </>
  );
}
