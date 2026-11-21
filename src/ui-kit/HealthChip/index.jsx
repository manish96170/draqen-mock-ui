import { Chip } from '../Chip/index.jsx';
import { Picker } from '../Picker/index.jsx';
import { Button } from '../Button/index.jsx';

export const HEALTH = {
  on_track: { label: 'On track', icon: 'check', tone: 'success' },
  at_risk: { label: 'At risk', icon: 'warning', tone: 'warning' },
  off_track: { label: 'Off track', icon: 'flag', tone: 'danger' },
};

/** Project health chip: icon shape + text carry meaning, tone is secondary. */
export function HealthChip({ value, labels = {} }) {
  const h = HEALTH[value];
  if (!h) return <Chip>—</Chip>;
  return <Chip tone={h.tone} icon={h.icon}>{labels[value] || h.label}</Chip>;
}

/** Inline health picker (set manually in updates, or inline in lists). */
export function HealthPicker({ value, onChange, disabled, open, onOpenChange }) {
  const options = Object.entries(HEALTH).map(([id, h]) => ({ id, label: h.label, leading: <HealthChip value={id} /> }));
  return (
    <Picker label="Health" placeholder="Set health…" options={options} value={value} onChange={onChange} open={open} onOpenChange={onOpenChange}
      trigger={<Button variant="ghost" size="sm" disabled={disabled} aria-label={`Health: ${HEALTH[value]?.label || 'none'}`}><HealthChip value={value} /></Button>} />
  );
}
