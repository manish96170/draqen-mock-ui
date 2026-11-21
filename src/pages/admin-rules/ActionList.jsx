import { Select } from '../../ui-kit/Select/index.jsx';
import { SmartValueInput } from '../../ui-kit/SmartValueInput/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const A = SEEDS.automation;
export function ActionList({ list, onChange }) {
  const patch = (id, p) => onChange(list.map((a) => (a.id === id ? { ...a, ...p } : a)));
  return (
    <Stack dir="col" gap="3" align="stretch">
      {list.map((a, i) => (
        <Stack key={a.id} gap="3" align="start">
          <span>{i + 1}.</span>
          <Select aria-label="Action" options={A.actions} value={a.type} onChange={(type) => patch(a.id, { type })} />
          <Stack grow><SmartValueInput label="Action text (type {{ for smart values)" value={a.text || ''} values={A.smartValues} onChange={(text) => patch(a.id, { text })} multiline rows={2} /></Stack>
          <IconButton icon="x" label="Remove action" onClick={() => onChange(list.filter((x) => x.id !== a.id))} />
        </Stack>
      ))}
      <div><Button size="sm" icon="plus" disabled={list.length >= A.usage.maxActions} onClick={() => onChange([...list, { id: `a${Date.now()}`, type: 'add_comment', text: '' }])}>Add action</Button></div>
    </Stack>
  );
}
