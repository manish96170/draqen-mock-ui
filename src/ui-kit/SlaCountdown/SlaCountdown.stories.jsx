import { SlaCountdown } from './index.jsx';

export const States = () => (
  <div style={{ display: 'grid', gap: 8 }}>
    <SlaCountdown minutes={300} kind="FR" /><SlaCountdown minutes={45} kind="FR" /><SlaCountdown minutes={-130} kind="RES" />
    <SlaCountdown minutes={200} paused kind="RES" /><SlaCountdown minutes={null} />
  </div>
);
