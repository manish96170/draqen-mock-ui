import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export function DeleteStatusDialog({ status, wf, onClose, onConfirm }) {
  const [repl, setRepl] = useState({});
  if (!status) return <Dialog open={false} onClose={onClose} title="" />;
  const cats = [...new Set([status.category, ...SEEDS.adminConfig.categories])];
  const options = (c) => wf.statuses.filter((s) => s.category === c && s.id !== status.id).map((s) => ({ id: s.id, label: s.name }));
  const choice = (c) => repl[c] ?? options(c)[0]?.id ?? '';
  const count = SEEDS.adminConfig.statusCounts[status.id] ?? 0;
  const missing = options(status.category).length === 0;
  return (
    <Dialog open onClose={onClose} title={`Delete status "${status.name}"`} description="Runs as an audited batch job after publish."
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="danger" disabled={missing} onClick={() => onConfirm(status.id)}>Delete and move {count}</Button></>}>
      <Banner tone="warning" title={`${count} issues affected`}>2 rules, 1 gate and 3 saved views reference this status; they will be remapped to the replacement.</Banner>
      {missing && <Banner tone="danger">No other status in this category: add one first.</Banner>}
      {cats.slice(0, 1).map((c) => (
        <FormField key={c} label={`Replacement for category ${c}`}>
          <Select options={options(c)} value={choice(c)} onChange={(v) => setRepl({ ...repl, [c]: v })} />
        </FormField>
      ))}
    </Dialog>
  );
}
