import { useState } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { SourceBadge } from '../../ui-kit/SourceBadge/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { effective } from './resolve.js';
import { Lifecycle } from './Lifecycle.jsx';

const o = (...a) => a.map((x) => ({ id: x, label: x }));
const REQ = o('never', 'on create', 'on transition', 'always');
const STATUSES = SEEDS.adminConfig.workflowStatuses.software.map((s) => ({ id: s.id, label: s.name }));
const { fieldBase: base, fields } = SEEDS.adminConfig;

export function FieldMatrix({ cfg, keys, lang, put, reset }) {
  const [life, setLife] = useState(null);
  const get = (f, p) => effective(cfg, base, f.id, p, keys);
  const cell = (p, render) => (f) => { const e = get(f, p); return render(e.value, (v) => put(f.id, { [p]: v }), f); };
  const sw = (p) => cell(p, (v, set, f) => <Switch checked={v} onChange={set} label="" aria-label={`${f.name} ${p}`} />);
  const sel = (p, opts) => cell(p, (v, set, f) => <Select aria-label={`${f.name} ${p}`} options={opts} value={v} onChange={set} />);
  const inp = (p) => cell(p, (v, set, f) => <Input aria-label={`${f.name} ${p}`} value={v} onChange={(e) => set(e.target.value)} />);
  const columns = [
    { id: 'name', header: 'Field', width: 170, render: (f) => <span>{f.name}{f.kind === 'role' ? ' (role)' : ''}</span> },
    { id: 'src', header: 'Source', width: 190, render: (f) => { const e = get(f, 'visible'); const anyOwn = Object.keys(cfg[keys.at(-1)[1]]?.[f.id] || {}).length > 0; return <span>{anyOwn ? <><SourceBadge source="overridden" /><Button size="sm" variant="ghost" onClick={() => reset(f.id)}>Reset</Button></> : <SourceBadge source="inherited" from={e.from} />}</span>; } },
    { id: 'visible', header: 'Visible', width: 80, render: sw('visible') },
    { id: 'required', header: 'Required', width: 130, render: sel('required', REQ) },
    { id: 'requiredStatuses', header: 'On transition to', width: 130, render: cell('requiredStatuses', (v, set, f) => (get(f, 'required').value === 'on transition' ? <Select aria-label={`${f.name} status`} options={STATUSES} value={v[0] || STATUSES.at(-3).id} onChange={(x) => set([x])} /> : <span>-</span>)) },
    { id: 'custVisible', header: 'Customer sees', width: 110, render: sw('custVisible') },
    { id: 'custEdit', header: 'Customer edits', width: 140, render: sel('custEdit', o('never', 'until triaged', 'always')) },
    { id: 'editPerm', header: 'Edit permission', width: 150, render: sel('editPerm', o('anyone', 'dev-lead', 'admin')) },
    { id: 'label', header: `Label (${lang})`, width: 150, render: (f) => { const k = lang === 'en' ? 'label' : `label_${lang}`; const e = get(f, k); return <Input aria-label={`${f.name} label`} placeholder={f.name} value={e.value ?? ''} onChange={(x) => put(f.id, { [k]: x.target.value })} />; } },
    { id: 'help', header: `Help (${lang})`, width: 150, render: inp('help') },
    { id: 'def', header: 'Default', width: 120, render: sel('def', o('', 'current user', 'team default', 'role default')) },
    { id: 'group', header: 'Group', width: 110, render: inp('group') },
    { id: 'placement', header: 'Placement', width: 170, render: sel('placement', o('create,sidebar', 'sidebar', 'create,sidebar,list', 'create,sidebar,list,card')) },
    { id: 'act', header: '', width: 60, render: (f) => <Menu trigger={<IconButton label={`${f.name} actions`} icon="more" />} items={['Archive', 'Change type', 'Backfill', 'Usage report'].map((l) => ({ id: l, label: l, onSelect: () => setLife({ kind: l, field: f }) }))} /> },
  ];
  return (
    <>
      <DataTable autoHeight label="Field configuration matrix" rows={fields} columns={columns} rowHeight={44} />
      <Lifecycle state={life} onClose={() => setLife(null)} />
    </>
  );
}
