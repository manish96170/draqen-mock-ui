import { ProgressRing } from './index.jsx';

export const Values = () => <div style={{ display: 'flex', gap: 12 }}>{[0, 35, 72, 100].map((v) => <ProgressRing key={v} value={v} label={`${v}%`} />)}</div>;
export const Tones = () => <div style={{ display: 'flex', gap: 12 }}>{['accent', 'success', 'warning', 'danger'].map((t) => <ProgressRing key={t} tone={t} value={60} label={t} />)}</div>;
export const CustomCentre = () => <ProgressRing size={80} value={45} label="Scope">9/20</ProgressRing>;
export const Small = () => <ProgressRing size={28} value={50} label="half">{' '}</ProgressRing>;
