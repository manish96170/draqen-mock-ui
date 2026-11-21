import { useState } from 'react';
import { Dialog } from '../Dialog/index.jsx';
import { Button } from '../Button/index.jsx';
import { RadioGroup } from '../Radio/index.jsx';
import { Input } from '../Input/index.jsx';
import { Textarea } from '../Textarea/index.jsx';
import { Checkbox } from '../Checkbox/index.jsx';
import { Banner } from '../Banner/index.jsx';

/** Merge dialog: method radios (none preselected for "choose each time"), commit title and message (squash, merge commit), delete branch, stack warning, queue variant. */
export function MergeDialog({ open, onClose, methods, initial, title, label, stackMessage, queue, onSubmit }) {
  const [method, setMethod] = useState(initial);
  const [commitTitle, setTitle] = useState(title);
  const [message, setMessage] = useState('');
  const [del, setDel] = useState(true);
  const needsMsg = method === 'squash' || method === 'merge';
  return (
    <Dialog open={open} onClose={onClose} title={queue ? 'Add to merge queue' : 'Merge pull request'} size="md"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!method} onClick={() => onSubmit(method, { title: commitTitle, message, deleteBranch: del })}>{queue ? 'Add to merge queue' : label}</Button></>}>
      <div style={{ display: 'grid', gap: 'var(--dq-space-5)' }}>
        {stackMessage && <Banner tone="warning" title="Stacked pull requests">{stackMessage}</Banner>}
        <RadioGroup label="Merge method" options={methods} value={method} onChange={setMethod} />
        {needsMsg && <>
          <Input aria-label="Commit title" value={commitTitle} onChange={(e) => setTitle(e.target.value)} />
          <Textarea aria-label="Commit message" rows={3} placeholder="Commit message (optional)" value={message} onChange={(e) => setMessage(e.target.value)} />
        </>}
        <Checkbox checked={del} onChange={setDel} label="Delete the branch after merging" />
        {queue && <p>The queue merges pull requests one at a time after their checks pass on the combined result.</p>}
      </div>
    </Dialog>
  );
}
