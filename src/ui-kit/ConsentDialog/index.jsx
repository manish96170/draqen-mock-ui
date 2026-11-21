import { useState } from 'react';
import { Dialog } from '../Dialog/index.jsx';
import { Button } from '../Button/index.jsx';
import { Checkbox } from '../Checkbox/index.jsx';

/**
 * Confirmation that needs an explicit acknowledgement (code access, AI consent). `legal` is the note shown above the checkbox.
 * @param {{open:boolean, title:string, body:any, legal?:string, ack:string, confirmLabel:string, onConfirm:()=>void, onClose:()=>void}} props
 */
export function ConsentDialog({ open, title, body, legal, ack, confirmLabel, onConfirm, onClose }) {
  const [ok, setOk] = useState(false);
  const close = () => { setOk(false); onClose(); };
  return (
    <Dialog open={open} onClose={close} title={title} size="md" footer={<><Button onClick={close}>Cancel</Button><Button variant="primary" disabled={!ok} onClick={() => { setOk(false); onConfirm(); }}>{confirmLabel}</Button></>}>
      <p>{body}</p>
      {legal && <p><small>{legal}</small></p>}
      <Checkbox checked={ok} onChange={setOk} label={ack} />
    </Dialog>
  );
}
