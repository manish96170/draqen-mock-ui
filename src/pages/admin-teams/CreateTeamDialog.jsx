import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { ColorSwatchPicker } from '../../ui-kit/ColorSwatchPicker/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { sel } from '../../store/selectors.js';
import { checkTeam, keyFromName, BLUEPRINTS } from './createTeam.js';

/** `CreateTeamDialog` (ui/admin-teams.md 1b, F03-25): name, key, blueprint, privacy, parent team, colour. `onCreate(team)` gets the validated team. */
export function CreateTeamDialog({ open, onClose, onCreate, planLimit = 25 }) {
  const teams = useSelector(sel.teams.selectAll);
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [keyEdited, setKeyEdited] = useState(false);
  const [blueprint, setBlueprint] = useState('software');
  const [priv, setPriv] = useState(false);
  const [parent, setParent] = useState('');
  const [color, setColor] = useState('#6D86CD');
  const [touched, setTouched] = useState(false);
  const k = keyEdited ? key : keyFromName(name);
  const err = useMemo(() => checkTeam({ name, key: k, parent }, teams, planLimit), [name, k, parent, teams, planLimit]);
  const reset = () => { setName(''); setKey(''); setKeyEdited(false); setBlueprint('software'); setPriv(false); setParent(''); setColor('#6D86CD'); setTouched(false); };
  const submit = () => { setTouched(true); if (err) return; onCreate({ id: `t-${k.toLowerCase()}`, key: k, name: name.trim(), color, blueprint, private: priv, parentId: parent || null }); reset(); };
  return (
    <Dialog open={open} onClose={() => { reset(); onClose(); }} title="New team"
      footer={<><Button onClick={() => { reset(); onClose(); }}>Cancel</Button><Button variant="primary" onClick={submit}>Create team</Button></>}>
      <Stack dir="col" align="stretch" gap="5" onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit(); }}>
        <FormField label="Name" required error={touched && err?.field === 'name' ? err.message : undefined}><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></FormField>
        <FormField label="Key" hint="2 to 6 letters. Editable until the first issue." error={touched && err?.field === 'key' ? err.message : undefined}>
          <Input value={k} onChange={(e) => { setKey(e.target.value.toUpperCase()); setKeyEdited(true); }} maxLength={6} /></FormField>
        <FormField label="Blueprint" hint="Applies workflow and issue types. Epics are off by default."><Select value={blueprint} onChange={setBlueprint} options={BLUEPRINTS} /></FormField>
        <FormField label="Parent team" hint="Optional. Sub-teams inherit settings. Depth limit 3." error={touched && err?.field === 'parent' ? err.message : undefined}>
          <Select value={parent} onChange={setParent} options={[{ id: '', label: 'None' }, ...teams.map((t) => ({ id: t.id, label: t.name }))]} /></FormField>
        <FormField label="Privacy"><Switch label="Private team (members only)" checked={priv} onChange={setPriv} /></FormField>
        <FormField label="Colour"><ColorSwatchPicker label="Team colour" value={color} onChange={setColor} /></FormField>
        {touched && err?.field === 'plan' && <Banner tone="danger" title="Team limit reached">{err.message}</Banner>}
      </Stack>
    </Dialog>
  );
}
