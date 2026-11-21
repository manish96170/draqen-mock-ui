import { Banner } from './index.jsx';

export const Tones = () => (
  <div style={{ display: 'grid', gap: 8 }}>
    {['info', 'success', 'warning', 'danger', 'internal'].map((t) => <Banner key={t} tone={t} title={t}>Banner message text.</Banner>)}
  </div>
);
