import { Icon, ICON_NAMES } from './index.jsx';

export const AllIcons = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(110px,1fr))', gap: 12 }}>
    {Object.keys(ICON_NAMES).map((n) => (
      <div key={n} style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Icon name={n} /> <small>{n}</small></div>
    ))}
  </div>
);
