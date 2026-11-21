import { Button } from './index.jsx';

const row = { display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' };
export const Variants = () => (
  <div style={row}>
    {['primary', 'secondary', 'ghost', 'danger'].map((v) => <Button key={v} variant={v}>{v}</Button>)}
  </div>
);
export const Sizes = () => <div style={row}>{['sm', 'md', 'lg'].map((s) => <Button key={s} size={s}>{s}</Button>)}</div>;
export const States = () => (
  <div style={row}>
    <Button disabled>Disabled</Button><Button loading>Loading</Button>
    <Button icon="plus" variant="primary" kbd="C">New issue</Button>
  </div>
);
