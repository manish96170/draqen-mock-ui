import { useState } from 'react';
import { Dialog } from '../Dialog/index.jsx';
import { Button } from '../Button/index.jsx';
import { Textarea } from '../Textarea/index.jsx';
import { FormField } from '../FormField/index.jsx';
import { Banner } from '../Banner/index.jsx';

/** Workflow gate prompt (`gate_failed`): asks for the missing field, then retries the transition. */
export function GatePromptDialog({ open, onClose, title = 'Resolution required', message, fieldLabel = 'Resolution notes', onSubmit, submitLabel = 'Save and continue', cancelLabel = 'Cancel', busy }) {
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');
  const go = () => { if (!val.trim()) return setErr(`${fieldLabel} cannot be empty`); setErr(''); onSubmit(val.trim()); setVal(''); };
  return (
    <Dialog open={open} onClose={onClose} title={title}
      footer={<><Button onClick={onClose}>{cancelLabel}</Button><Button variant="primary" loading={busy} onClick={go}>{submitLabel}</Button></>}>
      <div style={{ display: 'grid', gap: 12 }}>
        {message && <Banner tone="warning">{message}</Banner>}
        <FormField label={fieldLabel} error={err} required><Textarea autoFocus rows={4} value={val} onChange={(e) => setVal(e.target.value)} /></FormField>
      </div>
    </Dialog>
  );
}
