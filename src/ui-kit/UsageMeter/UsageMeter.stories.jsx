import { UsageMeter } from './index.jsx';

export const States = () => (
  <div style={{ width: 360, display: 'grid', gap: 16 }}>
    <UsageMeter label="Normal" used={1200} limit={5000} unit="runs" />
    <UsageMeter label="Warning at 80%" used={4100} limit={5000} unit="runs" hint="Rules pause at 100%." />
    <UsageMeter label="Limit reached" used={5000} limit={5000} unit="runs" hint="Rules paused. Admins were notified." />
  </div>
);
