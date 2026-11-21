import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { RadioGroup } from '../../ui-kit/Radio/index.jsx';
import { DatePicker } from '../../ui-kit/DatePicker/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { CUSTOMER_ORGS, GRANT_SCOPE_COUNTS } from '../../data/seeds/access.js';

const plus90 = () => new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);

/** Grant dialog (cross-company A -> B): scope, company, level, mandatory expiry, live exposure preview, confirm for team/project. */
export function GrantDialog({ open, onClose, onGrant }) {
  const [f, setF] = useState({ scope: 'team', target: 'Support', company: 'Globex', level: 'View', expires: plus90(), note: '', confirm: false });
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const [visible, hidden] = GRANT_SCOPE_COUNTS[f.scope];
  const needsConfirm = f.scope !== 'issue';
  const ok = f.company && f.expires && (!needsConfirm || f.confirm) && f.target;
  return (
    <Dialog open={open} onClose={onClose} title="Share with company" size="lg" footer={<><Button onClick={onClose}>Cancel</Button>
      <Button variant="primary" disabled={!ok} onClick={() => { onGrant({ scope: `${f.scope}: ${f.target}`, company: f.company, level: f.level, expires: f.expires }); onClose(); }}>Grant access</Button></>}>
      <Stack dir="col" align="stretch" gap="5">
        <Stack gap="5"><FormField label="Scope type"><Select value={f.scope} onChange={set('scope')} options={['issue', 'team', 'project'].map((s) => ({ id: s, label: s }))} /></FormField>
          <FormField label={`${f.scope} to share`}><Input value={f.target} onChange={(e) => set('target')(e.target.value)} /></FormField></Stack>
        <FormField label="Company"><Select value={f.company} onChange={set('company')} options={CUSTOMER_ORGS.map((o) => ({ id: o.name, label: o.name }))} /></FormField>
        <RadioGroup label="Level" value={f.level} onChange={set('level')} options={[{ id: 'View', label: 'View' }, { id: 'Comment', label: 'Comment' }]} />
        <FormField label="Expires on" required hint="Mandatory. Default 90 days. Grants are not transitive."><DatePicker value={f.expires} onChange={set('expires')} /></FormField>
        <FormField label="Note"><Textarea rows={2} value={f.note} onChange={(e) => set('note')(e.target.value)} /></FormField>
        <Banner tone="info" title="Exposure preview">{f.company} will see {visible} issues; {hidden} restricted stay hidden.</Banner>
        {needsConfirm && <Checkbox label={`I confirm sharing the whole ${f.scope} with ${f.company}`} checked={f.confirm} onChange={set('confirm')} />}
      </Stack>
    </Dialog>
  );
}
