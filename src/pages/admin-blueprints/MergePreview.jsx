import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';

const plan = (bp) => bp.parts.flatMap((p, i) => [{ id: `${p}-add`, part: p, kind: 'add', text: `Add ${2 + i} new ${p.toLowerCase()}` }, ...(i % 2 ? [{ id: `${p}-chg`, part: p, kind: 'change', text: `${p}: 1 existing object differs` }] : [])]);

export function MergePreview({ bp, onClose, onApply }) {
  const [over, setOver] = useState({});
  if (!bp) return <Dialog open={false} onClose={onClose} title="" />;
  const items = plan(bp);
  return (
    <Dialog open onClose={onClose} title={`Merge preview: ${bp.name} ${bp.newer || bp.version}`} size="lg"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!items.length} onClick={() => onApply(bp)}>Apply as draft and publish</Button></>}>
      <Banner tone="info">Existing objects are never overwritten unless you tick them.</Banner>
      {items.length === 0 && <p>Nothing to add.</p>}
      {items.map((i) => (
        <div key={i.id}>
          <Chip tone={i.kind === 'add' ? 'success' : 'warning'}>{i.kind === 'add' ? 'Add' : 'Change'}</Chip>{' '}
          {i.kind === 'change' ? <Checkbox label={`${i.text} - overwrite`} checked={!!over[i.id]} onChange={(v) => setOver({ ...over, [i.id]: v })} /> : i.text}
        </div>
      ))}
    </Dialog>
  );
}
