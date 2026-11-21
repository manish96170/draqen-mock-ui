import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SUBJECT_TYPES, DYNAMIC_SUBJECTS } from '../../data/seeds/access.js';

const label = (m) => (m.type === 'dynamic' ? DYNAMIC_SUBJECTS.find(([k]) => k === m.value)?.[1] : m.value);

/** Allowed viewers of one level: user, group, role or dynamic subjects (reporter, assignees, customer admins of issue customer). */
export function Members({ level, members, onChange }) {
  const [type, setType] = useState('user');
  const [value, setValue] = useState('');
  const add = () => { onChange([...members, { type, value: type === 'dynamic' ? value || 'reporter' : value }]); setValue(''); };
  return (
    <SectionCard title={`${level.name}: who is allowed`} description="Customers and guests only qualify through dynamic subjects.">
      <Stack dir="col" align="stretch" gap="5">
        <Stack wrap>{members.map((m, i) => <Chip key={i} tone={m.type === 'dynamic' ? 'accent' : 'neutral'} icon={m.type === 'dynamic' ? 'bolt' : undefined}
          onRemove={() => onChange(members.filter((_, j) => j !== i))} removeLabel={`Remove ${label(m)}`}>{m.type}: {label(m)}</Chip>)}</Stack>
        <Stack wrap>
          <Select aria-label="Subject type" value={type} onChange={(v) => { setType(v); setValue(v === 'dynamic' ? 'reporter' : ''); }} options={SUBJECT_TYPES.map(([id, l]) => ({ id, label: l }))} />
          {type === 'dynamic' ? <Select aria-label="Dynamic subject" value={value || 'reporter'} onChange={setValue} options={DYNAMIC_SUBJECTS.map(([id, l]) => ({ id, label: l }))} />
            : <Input aria-label="Subject name" placeholder="Name" value={value} onChange={(e) => setValue(e.target.value)} />}
          <Button disabled={type !== 'dynamic' && !value} onClick={add}>Add</Button>
        </Stack>
      </Stack>
    </SectionCard>
  );
}
