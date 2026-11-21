import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';

export function Control({ value, onChange, locked, label }) {
  if (typeof value === 'boolean') return <Switch checked={value} disabled={locked} onChange={onChange} label={value ? 'On' : 'Off'} />;
  return <Input aria-label={label} disabled={locked} type={typeof value === 'number' ? 'number' : 'text'} value={value} onChange={(e) => onChange(typeof value === 'number' ? Number(e.target.value) : e.target.value)} />;
}
