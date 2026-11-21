import { StatusIcon } from './index.jsx';

export const Categories = () => (
  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
    {['triage', 'backlog', 'unstarted', 'started', 'completed', 'canceled'].map((c) => <span key={c}><StatusIcon category={c} size={20} /> {c}</span>)}
    <StatusIcon category="started" progress={0.25} size={20} /><StatusIcon category="started" progress={0.75} size={20} />
  </div>
);
