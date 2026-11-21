import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { RadioGroup } from '../../ui-kit/Radio/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';

const TYPES = ['text', 'number', 'select', 'date', 'url'].map((x) => ({ id: x, label: x }));
const USAGE = [['Issues with a value', 120], ['Rules and gates', 3], ['Saved views', 5], ['Dashboards', 2], ['Webhooks', 1], ['Templates', 4]].map(([id, n]) => ({ id, n }));

function Body({ kind, field }) {
  const [to, setTo] = useState('number');
  const [mode, setMode] = useState('exempt');
  if (kind === 'Archive') return <Banner tone="info">{field.name} is hidden from forms, filters and columns. Data is kept and restorable; the API returns it with an archived flag.</Banner>;
  if (kind === 'Change type') return (
    <>
      <FormField label="Convert to"><Select options={TYPES} value={to} onChange={setTo} /></FormField>
      <Banner tone={to === 'number' ? 'warning' : 'info'}>{to === 'number' ? '14 of 120 values are not parseable as numbers and would fail.' : 'All values convert. A rollback window of 7 days applies.'}</Banner>
    </>
  );
  if (kind === 'Backfill') return (
    <>
      <RadioGroup label="Existing issues" value={mode} onChange={setMode} options={[{ id: 'set', label: 'Set a value on matching issues' }, { id: 'exempt', label: 'Exempt until next edit' }, { id: 'block', label: 'Block publish until resolved' }]} />
      <ProgressBar value={0} />
    </>
  );
  return <DataTable autoHeight label="Usage" rows={USAGE} rowHeight={32} columns={[{ id: 'id', header: 'Referenced by', width: 260 }, { id: 'n', header: 'Count', width: 100 }]} />;
}

export function Lifecycle({ state, onClose }) {
  const kind = state?.kind;
  return (
    <Dialog open={!!state} onClose={onClose} title={state ? `${kind}: ${state.field.name}` : ''} size="md"
      footer={<><Button onClick={onClose}>{kind === 'Usage report' ? 'Close' : 'Cancel'}</Button>{kind !== 'Usage report' && <Button variant="primary" onClick={onClose}>{kind === 'Backfill' ? 'Start job' : 'Confirm'}</Button>}</>}>
      {state && <Body kind={kind} field={state.field} />}
    </Dialog>
  );
}
