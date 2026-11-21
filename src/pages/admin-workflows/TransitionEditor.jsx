import { useState } from 'react';
import { MatrixTable } from '../../ui-kit/MatrixTable/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const GATES = ['Required field: resolution', 'PR merged', 'Comment required'];

export function TransitionEditor({ wf, patch }) {
  const [pair, setPair] = useState(null);
  const sts = wf.statuses;
  const tr = wf.transitions;
  const [from, to] = pair || [sts[0].id, sts[1].id];
  const cfg = tr[`${from}:${to}`] || { roles: [], gates: [] };
  const setCfg = (p) => patch({ transitions: { ...tr, [`${from}:${to}`]: { ...cfg, ...p } } });
  const flip = (k, v, on) => setCfg({ [k]: on ? [...cfg[k], v] : cfg[k].filter((x) => x !== v) });
  const value = Object.fromEntries(Object.keys(tr).filter((k) => tr[k].on !== false).map((k) => [k, true]));
  const opts = sts.map((s) => ({ id: s.id, label: s.name }));
  return (
    <>
      <SectionCard title="Transition mode" description="The matrix applies only in strict mode.">
        <Switch label="Strict transitions" checked={wf.strict} onChange={(strict) => patch({ strict })} />
      </SectionCard>
      {!wf.strict ? <Banner tone="info">Free mode: any status to any status. Restrictions come from gates only.</Banner> : (
        <>
          <MatrixTable label="Transitions: from (rows) to (columns)" rows={sts.map((s) => ({ id: s.id, label: s.name }))} cols={sts.map((s) => ({ id: s.id, label: s.name }))} value={value}
            onToggle={(r, c, v) => patch({ transitions: { ...tr, [`${r}:${c}`]: { ...(tr[`${r}:${c}`] || { roles: [], gates: [] }), on: v } } })} />
          <SectionCard title="Transition details">
            <FormField label="From"><Select options={opts} value={from} onChange={(f) => setPair([f, to])} /></FormField>
            <FormField label="To"><Select options={opts} value={to} onChange={(t) => setPair([from, t])} /></FormField>
            {SEEDS.adminConfig.roles.map((r) => <Checkbox key={r} label={`Role: ${r}`} checked={cfg.roles.includes(r)} onChange={(on) => flip('roles', r, on)} />)}
            {GATES.map((g) => <Checkbox key={g} label={`Gate: ${g}`} checked={cfg.gates.includes(g)} onChange={(on) => flip('gates', g, on)} />)}
          </SectionCard>
        </>
      )}
    </>
  );
}
