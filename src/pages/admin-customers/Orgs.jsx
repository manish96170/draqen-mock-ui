import { useState } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { CUSTOMER_ORGS } from '../../data/seeds/access.js';
import { usePersistentState } from '../../store/usePersistentState.js';

const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

/** Organisations list, domain auto-join rules and customer admin invites (allowed domains enforced). */
export function Orgs() {
  const [orgs, setOrgs] = usePersistentState('admin-customers.orgs', CUSTOMER_ORGS);
  const [sel, setSel] = useState('c-1');
  const [domain, setDomain] = useState('');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState('');
  const org = orgs.find((o) => o.id === sel);
  const patch = (p) => setOrgs((l) => l.map((o) => (o.id === sel ? { ...o, ...p } : o)));
  const domainErr = domain && !DOMAIN.test(domain) ? 'Enter a domain like example.com' : '';
  const emailDomain = email.split('@')[1];
  const inviteErr = email.includes('@') && !org.domains.includes(emailDomain) ? 'invite_domain_not_allowed: use an address on a verified domain' : '';
  return (
    <Stack dir="col" align="stretch" gap="6">
      <Stack dir="col" align="stretch" height="200px">
        <DataTable label="Customer organisations" rows={orgs} rowHeight={40} onRowOpen={(o) => setSel(o.id)} columns={[
          { id: 'name', header: 'Organisation', width: 200, render: (o) => <Button variant="ghost" size="sm" onClick={() => setSel(o.id)}>{o.name}</Button> },
          { id: 'domains', header: 'Domains', width: 260, render: (o) => o.domains.map((d) => <Chip key={d}>{d}</Chip>) },
          { id: 'tier', header: 'Tier', width: 110 }, { id: 'visibility', header: 'Visibility mode', width: 140 },
          { id: 'admins', header: 'Customer admins', width: 120, render: (o) => o.admins.length }]} />
      </Stack>
      <SectionCard title={`${org.name}: domains`} description="Verified domains control auto-join and who customer admins may invite.">
        <Stack dir="col" align="stretch" gap="5">
          <Stack wrap>{org.domains.map((d) => <Chip key={d} onRemove={() => patch({ domains: org.domains.filter((x) => x !== d) })}>{d}</Chip>)}</Stack>
          <Stack align="end"><FormField label="Add domain" error={domainErr}><Input value={domain} onChange={(e) => setDomain(e.target.value)} /></FormField>
            <Button disabled={!domain || !!domainErr} onClick={() => { patch({ domains: [...org.domains, domain] }); setDomain(''); }}>Add</Button></Stack>
          <Switch label="Auto-join users from verified domains" checked={org.autoJoin} onChange={(v) => patch({ autoJoin: v })} />
        </Stack>
      </SectionCard>
      <SectionCard title={`${org.name}: customer admins`} description="Customer admins invite customer users only, on the domains above.">
        <Stack dir="col" align="stretch" gap="5">
          {org.admins.map((a) => <span key={a}>{a}</span>)}
          <FormField label="Invite customer user" error={inviteErr} hint={`Allowed domains: ${org.domains.join(', ')}`}><Input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setSent(''); }} /></FormField>
          <Button disabled={!email || !!inviteErr} onClick={() => setSent(`Invitation sent to ${email}`)}>Send invitation</Button>
          {sent && <Banner tone="success">{sent}</Banner>}
        </Stack>
      </SectionCard>
    </Stack>
  );
}
