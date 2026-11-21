import { useState } from 'react';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';

const o = (...a) => a.map(([id, label]) => ({ id, label }));

/** Scheduled email/Slack snapshot (PNG/PDF) and CSV export; scheduling needs Plus. */
export function ScheduleForm({ schedules, onChange }) {
  const toast = useToast();
  const [f, setF] = useState({ every: 'weekly', to: 'email', format: 'pdf' });
  const add = () => { onChange([...schedules, { id: `s-${Date.now()}`, ...f }]); toast.push({ title: 'Schedule created' }); };
  return (
    <section aria-label="Schedule" style={{ display: 'grid', gap: 10, marginTop: 16 }}>
      <h3 style={{ margin: 0, fontSize: 'var(--dq-f12)' }}>Schedule snapshot</h3>
      <EntitlementLock feature="sla" plan="Plus">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end' }}>
          <FormField label="Every"><Select options={o(['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'])} value={f.every} onChange={(every) => setF({ ...f, every })} /></FormField>
          <FormField label="Deliver to"><Select options={o(['email', 'Email'], ['slack', 'Slack'])} value={f.to} onChange={(to) => setF({ ...f, to })} /></FormField>
          <FormField label="Format"><Select options={o(['pdf', 'PDF'], ['png', 'PNG'])} value={f.format} onChange={(format) => setF({ ...f, format })} /></FormField>
          <Button variant="primary" onClick={add}>Add schedule</Button>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {schedules.map((s) => <Chip key={s.id} icon="clock" onRemove={() => onChange(schedules.filter((x) => x.id !== s.id))}>{s.every} · {s.to} · {s.format}</Chip>)}
        </div>
      </EntitlementLock>
      <Button size="sm" icon="paperclip" onClick={() => toast.push({ title: 'CSV per widget exported' })}>Export CSV per widget</Button>
    </section>
  );
}
