import { useState } from 'react';
import { HubCard } from './index.jsx';

const tiles = [{ title: 'F00 Platform kit', url: '/#/diagram/features--F00-platform-kit', hint: 'features/F00', size: 90000 }, { title: 'F01 Auth', url: '/#/diagram/features--F01', size: 70000, status: 'pending' }];
export const GroupCard = () => {
  const [r, setR] = useState({ done: false, note: '' });
  return (
    <div style={{ maxWidth: 380 }}>
      <HubCard id="demo" title="Feature docs" purpose="One spec per feature." status="draft" meta="2 items · 160 KB" open={{ url: tiles[0].url, label: 'Open first item', title: tiles[0].title }}
        why="What builders follow." questions={['Q one?', 'Q two?', 'Q three?']} tiles={tiles} review={r} onReview={(p) => setR({ ...r, ...p })} />
    </div>
  );
};
export const WithVerdict = () => (
  <div style={{ maxWidth: 380 }}><HubCard id="s1" title="S1 Floci" purpose="CI backbone." status="unverified" verdict="GO-WITH-FALLBACK" open={{ url: '/x', label: 'Open' }} questions={['a?']} tiles={[]} review={{ done: true, note: 'ok' }} onReview={() => {}} /></div>
);
