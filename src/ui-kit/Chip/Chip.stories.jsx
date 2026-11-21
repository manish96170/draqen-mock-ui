import { Chip } from './index.jsx';

export const Tones = () => (
  <div style={{ display: 'flex', gap: 8 }}>
    {['neutral', 'accent', 'success', 'warning', 'danger'].map((t) => <Chip key={t} tone={t}>{t}</Chip>)}
  </div>
);
export const LabelsAndRemovable = () => (
  <div style={{ display: 'flex', gap: 8 }}>
    <Chip dot="#E5484D">bug</Chip><Chip dot="#30A46C">customer</Chip>
    <Chip onRemove={() => {}}>Status: In progress</Chip><Chip onClick={() => {}} icon="tag">Clickable</Chip>
  </div>
);
