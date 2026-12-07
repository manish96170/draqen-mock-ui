import { useState } from 'react';
import { Dialog } from '../ui-kit/Dialog/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { FormField } from '../ui-kit/FormField/index.jsx';
import { Textarea } from '../ui-kit/Textarea/index.jsx';
import { routeFor, MAX_IDS } from '../store/idList.js';
import { useNavigate } from '../router/index.jsx';

/** Command menu entry "Open issues by identifier": a text box that takes commas or spaces (pasted text is split on both). One identifier opens the issue, several open the list. */
export function IdListDialog({ open, onClose }) {
  const nav = useNavigate();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const close = () => { setText(''); setError(''); onClose(); };
  const go = () => {
    const r = routeFor(text);
    if (!r) return setError('Type at least one identifier, for example ENG-12.');
    if (r.error) return setError(`Too many identifiers: ${r.count}. Use at most ${MAX_IDS}.`);
    close(); nav(r.to);
  };
  return (
    <Dialog open={open} onClose={close} title="Open issues by identifier" size="sm"
      footer={<><Button variant="ghost" onClick={close}>Cancel</Button><Button variant="primary" onClick={go}>Open</Button></>}>
      <FormField label="Identifiers" hint={`Separate with commas or spaces. Up to ${MAX_IDS}.`} error={error}>
        <Textarea autoFocus rows={4} value={text} placeholder="ENG-12, ENG-14 OPS-3" onChange={(e) => { setText(e.target.value); setError(''); }}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) go(); }} />
      </FormField>
    </Dialog>
  );
}
