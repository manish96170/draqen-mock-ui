import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Picker } from '../../ui-kit/Picker/index.jsx';
import { sel } from '../../store/selectors.js';

export function DuplicateDialog({ issue, onClose, onSubmit }) {
  const all = useSelector(sel.issues.selectAll);
  const [orig, setOrig] = useState(null);
  const load = async (q) => all.filter((i) => i.id !== issue.id && i.statusCategory !== 'triage' && `${i.key} ${i.title}`.toLowerCase().includes(q.toLowerCase())).slice(0, 30).map((i) => ({ id: i.id, label: `${i.key} ${i.title}` }));
  const found = all.find((i) => i.id === orig);
  return (
    <Dialog open size="sm" onClose={onClose} title={`Mark ${issue.key} as duplicate`} description="Subscribers are merged into the original."
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!found} onClick={() => onSubmit(found).then((ok) => ok && onClose())}>Mark duplicate</Button></>}>
      <Picker load={load} value={orig} onChange={setOrig} placeholder="Search the original…" trigger={<Button block>{found ? `${found.key} ${found.title}` : 'Pick the original'}</Button>} />
    </Dialog>
  );
}
