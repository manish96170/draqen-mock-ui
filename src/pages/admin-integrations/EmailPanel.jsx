import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { ResultList } from '../../ui-kit/ResultList/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { SmartValueInput } from '../../ui-kit/SmartValueInput/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const E = SEEDS.integrations.email;
const PROV = ['ses', 'smtp', 'sendgrid', 'mailgun'].map((p) => ({ id: p, label: p.toUpperCase() }));
export function EmailPanel() {
  const toast = useToast();
  const [prov, setProv] = useState(E.provider);
  const [ev, setEv] = useState(E.templateEvents[0]);
  const [body, setBody] = useState('Hi {{trigger.actor.name}}, we received {{issue.key}}: {{issue.title}}.');
  return (
    <Stack dir="col" gap="5" align="stretch">
      <SectionCard title="Outbound provider" actions={<Button onClick={() => toast.push({ title: 'Test email sent', kind: 'success' })}>Send test email</Button>}>
        <FormField label="Provider"><Select options={PROV} value={prov} onChange={setProv} /></FormField>
      </SectionCard>
      <SectionCard title={`Sender domain: ${E.domain}`} description="Live DNS verification." actions={<Button onClick={() => toast.push({ title: 'Verification re-run' })}>Verify now</Button>}>
        <ResultList label="DNS status" items={E.dns.map((d) => ({ id: d.id, ok: d.ok, label: `${d.name}: ${d.ok ? 'verified' : 'not found'}`, detail: d.detail }))} />
      </SectionCard>
      <SectionCard title="Support addresses" description="Map each address to a team, issue type and template.">
        <Stack dir="col" height="140px" align="stretch"><DataTable label="Support addresses" rows={E.addresses} rowHeight={36} columns={[{ id: 'address', header: 'Address', width: 240 }, { id: 'team', header: 'Team', width: 110 }, { id: 'type', header: 'Issue type', width: 110 }, { id: 'template', header: 'Template', width: 110 }]} /></Stack>
      </SectionCard>
      <SectionCard title="Templates preview" description="Per event and language, with smart values.">
        <Tabs label="Template events" tabs={E.templateEvents.map((e) => ({ id: e, label: e }))} value={ev} onChange={setEv} />
        <TabPanel id={ev} value={ev}><SmartValueInput multiline label={`${ev} body`} value={body} onChange={setBody} values={SEEDS.automation.smartValues} /></TabPanel>
      </SectionCard>
      <SectionCard title="Bounces and suppression list">
        <Stack dir="col" height="120px" align="stretch"><DataTable label="Suppressed addresses" rows={E.suppressed} rowHeight={36} columns={[{ id: 'address', header: 'Address', width: 220 }, { id: 'reason', header: 'Reason', width: 120 }, { id: 'at', header: 'Date', width: 110 }]} /></Stack>
      </SectionCard>
      <SectionCard title="Loop protection">
        <Stack dir="col" gap="3" align="start"><Switch label="Ignore auto-replies (Auto-Submitted)" checked disabled /><Switch label="Rate-limit per sender" checked disabled /><Switch label="De-duplicate by Message-ID" checked disabled /><Banner tone="info">Thread matching uses headers and the [DQ-123] token.</Banner></Stack>
      </SectionCard>
    </Stack>
  );
}
