import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { RadioGroup } from '../../ui-kit/Radio/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';

const CHOICES = [{ id: 'next', label: 'Roll over to next cycle' }, { id: 'backlog', label: 'Move to backlog' }, { id: 'keep', label: 'Keep in this cycle' }];

/** Complete flow: choose a rollover per unfinished issue (default = team auto-rollover setting), then post the summary as a review note. */
export function CompleteDialog({ open, onClose, cycle, next, unfinished, onConfirm }) {
  const [def, setDef] = useState('next');
  const [per, setPer] = useState({});
  const choice = (id) => per[id] || def;
  return (
    <Dialog open={open} onClose={onClose} size="lg" title={`Complete ${cycle?.name || 'cycle'}`} description={`${unfinished.length} unfinished issues. Undo is available for 24 hours.`}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={def === 'next' && !next} onClick={() => onConfirm(Object.fromEntries(unfinished.map((i) => [i.id, choice(i.id)])))}>Complete cycle</Button></>}>
      <Stack dir="col" gap="4" align="stretch">
        {!next && <Banner tone="warning">There is no next cycle: roll over is unavailable.</Banner>}
        <RadioGroup label="Default for unfinished issues" options={CHOICES.map((c) => ({ ...c, disabled: c.id === 'next' && !next }))} value={def} onChange={(v) => { setDef(v); setPer({}); }} />
        <Stack dir="col" gap="1" align="stretch">{unfinished.slice(0, 12).map((i) => (
          <MiniRow key={i.id} kicker={i.key} title={i.title} trailing={<Select aria-label={`Rollover for ${i.key}`} value={choice(i.id)} onChange={(v) => setPer({ ...per, [i.id]: v })} options={CHOICES.filter((c) => next || c.id !== 'next')} />} />
        ))}</Stack>
        {unfinished.length > 12 && <span>…and {unfinished.length - 12} more follow the default.</span>}
      </Stack>
    </Dialog>
  );
}
