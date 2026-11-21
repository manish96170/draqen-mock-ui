import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { DatePicker } from '../../ui-kit/DatePicker/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { ROLE_COLS } from '../../data/seeds/access.js';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
/** Parse "email,role" CSV lines; returns rows + invalid lines. */
export const parseCsv = (text) => {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const ok = []; const bad = [];
  lines.forEach((l, i) => { const [email, role] = l.split(',').map((x) => x.trim()); if (EMAIL.test(email) && (i > 0 || email !== 'email')) ok.push({ email, role: role || 'Viewer' }); else if (!(i === 0 && /^email/i.test(l))) bad.push(l); });
  return { ok, bad };
};

export function InviteDialog({ open, onClose, teams, onInvite }) {
  const [tab, setTab] = useState('single');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Developer');
  const [teamIds, setTeamIds] = useState([]);
  const [expires, setExpires] = useState('');
  const [csv, setCsv] = useState('email,role\nnew.hire@acme.test,Developer\nbroken-address,QA');
  const guest = role === 'Guest';
  const parsed = parseCsv(csv);
  const err = email && !EMAIL.test(email) ? 'Enter a valid email address' : guest && !expires ? 'Guests need an expiry date' : '';
  const submit = () => { onInvite(tab === 'single' ? [{ email, role, teamIds, type: guest ? 'guest' : 'staff', expires }] : parsed.ok.map((r) => ({ ...r, teamIds: [], type: 'staff' }))); onClose(); };
  return (
    <Dialog open={open} onClose={onClose} title="Invite members" size="lg" footer={<><Button onClick={onClose}>Cancel</Button>
      <Button variant="primary" disabled={tab === 'single' ? !email || !!err : !parsed.ok.length} onClick={submit}>Send invitations</Button></>}>
      <Tabs label="Invite mode" value={tab} onChange={setTab} tabs={[{ id: 'single', label: 'By email' }, { id: 'csv', label: 'Bulk CSV' }]} />
      <TabPanel id="single" value={tab}><Stack dir="col" align="stretch" gap="5">
        <FormField label="Email" error={email && !EMAIL.test(email) ? err : ''}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></FormField>
        <FormField label="Role"><Select value={role} onChange={setRole} options={ROLE_COLS.filter((r) => r.type !== 'customer').map((r) => ({ id: r.label, label: r.label }))} /></FormField>
        {guest && <FormField label="Expires on" required error={!expires ? err : ''}><DatePicker value={expires} onChange={setExpires} /></FormField>}
        <FormField label="Teams"><Stack wrap>{teams.map((t) => <Checkbox key={t.id} label={t.name} checked={teamIds.includes(t.id)} onChange={(v) => setTeamIds((s) => (v ? [...s, t.id] : s.filter((x) => x !== t.id)))} />)}</Stack></FormField>
      </Stack></TabPanel>
      <TabPanel id="csv" value={tab}><Stack dir="col" align="stretch" gap="4">
        <FormField label="CSV (email,role)" hint="Header row optional. Customers are invited from the customer organisation page."><Textarea rows={6} value={csv} onChange={(e) => setCsv(e.target.value)} /></FormField>
        <Banner tone={parsed.bad.length ? 'warning' : 'success'}>{parsed.ok.length} valid, {parsed.bad.length} invalid{parsed.bad.length ? `: ${parsed.bad.join(' | ')}` : ''}</Banner>
      </Stack></TabPanel>
    </Dialog>
  );
}
