import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { nextBreach, fmtMin } from './slaCalc.js';

export function Calendars() {
  const toast = useToast();
  const [sel, setSel] = useState('cal-1');
  const [start, setStart] = useState('2026-12-24T15:00');
  const [target, setTarget] = useState(480);
  const cal = SEEDS.sla.calendars.find((c) => c.id === sel);
  const hol = cal.holidays.map(([date, name]) => ({ id: date, date, name }));
  return (
    <Stack dir="col" gap="5" align="stretch">
      <SectionCard title="Calendars" actions={<Button icon="import" onClick={() => toast.push({ title: 'Import holidays from ICS (mock)' })}>Import ICS</Button>}>
        <Stack dir="col" gap="3" align="stretch">
          <Stack gap="2" wrap>{SEEDS.sla.calendars.map((c) => <Chip key={c.id} tone={c.id === sel ? 'accent' : 'neutral'} onClick={() => setSel(c.id)}>{c.name}</Chip>)}</Stack>
          <Stack gap="3" wrap><Chip icon="clock">{cal.days} {cal.hours}</Chip><Chip icon="calendar">{cal.tz}</Chip><Chip>{cal.scope}</Chip></Stack>
          <Stack dir="col" height="130px" align="stretch"><DataTable label="Holidays" rows={hol} rowHeight={34} empty={<p>No holidays: this calendar never closes.</p>} columns={[{ id: 'date', header: 'Date', width: 130 }, { id: 'name', header: 'Holiday', width: 220 }]} /></Stack>
        </Stack>
      </SectionCard>
      <SectionCard title="Next-breach preview" description="Shows the due time for a target on the selected calendar (holidays and closed hours skipped).">
        <Stack dir="col" gap="3" align="stretch">
          <Stack gap="3" wrap align="end">
            <FormField label="Ticket created (UTC)"><Input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} /></FormField>
            <FormField label="Target"><Select options={[60, 240, 480, 1440, 2880].map((m) => ({ id: m, label: fmtMin(m) }))} value={target} onChange={(v) => setTarget(Number(v))} /></FormField>
          </Stack>
          <Banner tone="info" title={`Due ${nextBreach(cal, start, target)}`}>{fmtMin(target)} of {cal.name === '24x7' ? 'calendar' : 'business'} time from {start.replace('T', ' ')}.</Banner>
        </Stack>
      </SectionCard>
    </Stack>
  );
}
