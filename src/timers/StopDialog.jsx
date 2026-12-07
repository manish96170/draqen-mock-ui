import { useState } from 'react';
import { Dialog } from '../ui-kit/Dialog/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { Banner } from '../ui-kit/Banner/index.jsx';
import { Checkbox } from '../ui-kit/Checkbox/index.jsx';
import { FormField } from '../ui-kit/FormField/index.jsx';
import { Textarea } from '../ui-kit/Textarea/index.jsx';
import { WORKSPACE_TZ } from './clock.js';
import { worklogOf, human } from './engine.js';

/** Stop dialog: description, billable and a preview of the one worklog that will be created; below 60 s it asks to confirm. `endAt` is frozen at open so the preview is what gets logged. */
export function StopDialog({ timer, endAt, onClose, onConfirm }) {
  const [description, setDescription] = useState(timer.description || '');
  const [billable, setBillable] = useState(timer.billable ?? true);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const w = worklogOf(timer, endAt, { description, billable });
  const submit = async () => {
    if (w.error) return;
    if (w.short && !ask) { setAsk(true); return; }
    setBusy(true);
    const r = await onConfirm({ endAt, description, billable });
    setBusy(false);
    if (r?.error) setError(r.message || r.error);
  };
  return (
    <Dialog open onClose={onClose} title={`Stop timer on ${timer.issueKey}`} description={timer.title} size="sm"
      footer={<><Button onClick={onClose}>Cancel</Button>{ask && <Button onClick={() => setAsk(false)}>Back</Button>}<Button variant="primary" disabled={busy || !!w.error} onClick={submit}>{ask ? 'Log it anyway' : 'Log time'}</Button></>}>
      <div style={{ display: 'grid', gap: 12 }}>
        <FormField label="Description"><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} /></FormField>
        <Checkbox checked={billable} onChange={setBillable} label="Billable" />
        <section aria-label="Worklog preview" style={{ padding: 8, borderRadius: 6, background: 'var(--dq-bg-sunken)' }}>
          <strong>Worklog preview</strong>
          {w.error ? <p style={{ margin: '4px 0 0' }}>This timer ran longer than 7 days and cannot be logged as one worklog. Discard it and log the time by hand.</p>
            : <p style={{ margin: '4px 0 0' }}>{human(w.seconds)} on {timer.issueKey}, day {w.startedOn} (workspace time zone {WORKSPACE_TZ}), {w.billable ? 'billable' : 'not billable'}.</p>}
        </section>
        {ask && <Banner tone="warning" title="Under a minute.">This worklog is {w.seconds} seconds long. Log it anyway?</Banner>}
        {error && <Banner tone="danger" title="Could not log the time.">{error}</Banner>}
      </div>
    </Dialog>
  );
}
