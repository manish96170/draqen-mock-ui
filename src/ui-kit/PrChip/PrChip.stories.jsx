import { PrChip } from './index.jsx';

export const Counts = () => <div style={{ display: 'flex', gap: 8 }}>{[0, 1, 3, 12].map((n) => <PrChip key={n} count={n} onOpen={() => {}} />)}</div>;
