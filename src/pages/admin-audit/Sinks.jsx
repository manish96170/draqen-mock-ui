import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';

const DAYS = [90, 180, 365, 730].map((n) => ({ id: String(n), label: `${n} days` }));

export function Sinks({ sinks }) {
  return (
    <SectionCard title="SIEM sinks" description="Stream events to your security tooling.">
      <SimpleTable label="SIEM sinks" rows={sinks} columns={[{ id: 'type', header: 'Sink' }, { id: 'target', header: 'Target' },
        { id: 'status', header: 'Status', render: (r) => <Chip tone={r.live ? 'success' : 'neutral'}>{r.live ? r.status : 'After launch'}</Chip> },
        { id: 'on', header: 'Enabled', render: (r) => <Switch checked={r.live} disabled={!r.live} label={`${r.type} enabled`} /> }]} />
    </SectionCard>
  );
}

export function Retention() {
  const [days, setDays] = useState('365');
  return (
    <SectionCard title="Audit retention" description="Chain anchors live in an S3 Object Lock bucket (default 1 year).">
      <FormField label="Keep audit events"><Select value={days} options={DAYS} onChange={setDays} /></FormField>
    </SectionCard>
  );
}
