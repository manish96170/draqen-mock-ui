import { useState } from 'react';
import { Button } from '../Button/index.jsx';
import { Textarea } from '../Textarea/index.jsx';
import { Chip } from '../Chip/index.jsx';
import './styles.css';

/**
 * Submit a review: optional summary + Comment / Request changes / Approve. `isAuthor` blocks approve/request (you cannot review your own change); `readOnly` blocks everything.
 * @param {{onSubmit:(kind:'approved'|'changes'|'commented', body:string)=>void, mine?:string, readOnly?:boolean, isAuthor?:boolean, approveLabel?:string}} props
 */
export function ReviewSubmitBar({ onSubmit, mine, readOnly, isAuthor, approveLabel = 'Approve' }) {
  const [body, setBody] = useState('');
  const send = (kind) => { onSubmit(kind, body.trim()); setBody(''); };
  const block = readOnly ? 'You have read-only access' : isAuthor ? 'You cannot review your own change' : null;
  return (
    <section className="dq-rsb" aria-label="Submit review">
      <div className="dq-rsb__top"><h2 className="dq-rsb__h">Your review</h2>{mine && <Chip tone={mine === 'approved' ? 'success' : mine === 'changes' ? 'danger' : 'neutral'} icon={mine === 'approved' ? 'check' : mine === 'changes' ? 'x' : 'send'}>{mine === 'approved' ? 'Approved' : mine === 'changes' ? 'Changes requested' : 'Commented'}</Chip>}</div>
      <Textarea rows={2} aria-label="Review summary" placeholder="Leave a summary (optional)" value={body} disabled={readOnly} onChange={(e) => setBody(e.target.value)} />
      <div className="dq-rsb__btns">
        {block && <span className="dq-rsb__why">{block}</span>}
        <Button disabled={readOnly || !body.trim()} onClick={() => send('commented')} icon="send">Comment</Button>
        <Button variant="danger" disabled={readOnly || isAuthor || !body.trim()} title={body.trim() ? undefined : 'Request changes needs a summary'} onClick={() => send('changes')} icon="x">Request changes</Button>
        <Button variant="primary" disabled={readOnly || isAuthor} onClick={() => send('approved')} icon="check">{approveLabel}</Button>
      </div>
    </section>
  );
}
