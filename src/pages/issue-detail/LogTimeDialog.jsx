import { useState } from 'react';
import { api } from '../../mock-api/index.js';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';

/** Manual worklog entry and edit (minutes, description, billable). Create goes through `api.worklogs.create`, the same call a timer stop makes. */
export function LogTimeDialog({ issueId, worklog, onClose, onSaved }) {
  const [minutes, setMinutes] = useState(worklog ? String(Math.max(1, Math.round((worklog.seconds ?? worklog.minutes * 60) / 60))) : '30');
  const [description, setDescription] = useState(worklog?.description || '');
  const [billable, setBillable] = useState(worklog ? worklog.billable !== false : true);
  const [error, setError] = useState('');
  const m = Number(minutes);
  const ok = Number.isFinite(m) && m >= 1 && m <= 10080;
  const save = async () => {
    try {
      if (worklog) await api.worklogs.update(worklog.id, { seconds: Math.round(m * 60), description, billable });
      else await api.worklogs.create({ issueId, seconds: Math.round(m * 60), startedAt: Date.now(), description, billable, originSource: 'manual' });
      onSaved(); onClose();
    } catch (e) { setError(e.message); }
  };
  return (
    <Dialog open onClose={onClose} title={worklog ? 'Edit worklog' : 'Log time'} size="sm" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!ok} onClick={save}>Save</Button></>}>
      <div style={{ display: 'grid', gap: 12 }}>
        <FormField label="Minutes"><Input type="number" min="1" max="10080" value={minutes} onChange={(e) => setMinutes(e.target.value)} /></FormField>
        <FormField label="Description"><Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></FormField>
        <Checkbox checked={billable} onChange={setBillable} label="Billable" />
        {error && <Banner tone="danger">{error}</Banner>}
      </div>
    </Dialog>
  );
}
