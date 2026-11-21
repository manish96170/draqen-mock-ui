import { Input } from '../../ui-kit/Input/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Popover } from '../../ui-kit/Popover/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';

/** Matrix toolbar: search, role columns, compare, only-differences, clone, reset. */
export function RoleToolbar({ q, setQ, all, shown, setShown, compare, setCompare, onlyDiff, setOnlyDiff, onClone, cloneFrom, setCloneFrom }) {
  const toggle = (id, v) => setShown((s) => (v ? [...s, id] : s.filter((x) => x !== id)));
  return (
    <Stack wrap gap="5">
      <Input type="search" placeholder="Search permissions" aria-label="Search permissions" value={q} onChange={(e) => setQ(e.target.value)} />
      <Popover label="Choose roles" trigger={<Button icon="users">Roles ({shown.length})</Button>}>
        <Stack dir="col" align="start" gap="2">{all.map((r) => <Checkbox key={r.id} label={r.label} checked={shown.includes(r.id)} onChange={(v) => toggle(r.id, v)} />)}</Stack>
      </Popover>
      <Switch label="Compare mode" checked={compare} onChange={setCompare} />
      <Switch label="Show only differences" checked={onlyDiff} onChange={setOnlyDiff} />
      <Select aria-label="Role to clone" value={cloneFrom} onChange={setCloneFrom} options={all.map((r) => ({ id: r.id, label: r.label }))} />
      <Button onClick={onClone}>Clone role</Button>
    </Stack>
  );
}
