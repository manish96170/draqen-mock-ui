import { StatTile } from './index.jsx';

export const Tones = () => (
  <div style={{ display: 'flex', gap: 8 }}>
    <StatTile label="Lag" value="2 s" hint="healthy" tone="success" />
    <StatTile label="Errors" value="14" hint="needs review" tone="warning" />
    <StatTile label="Failed jobs" value="3" hint="retry" tone="danger" />
    <StatTile label="Neutral" value="120" />
  </div>
);
