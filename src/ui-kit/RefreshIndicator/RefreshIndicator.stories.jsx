import { useState } from 'react';
import { RefreshIndicator } from './index.jsx';

export const States = () => {
  const [i, setI] = useState(30); const [u, setU] = useState(Date.now());
  return <div style={{ display: 'grid', gap: 12 }}><RefreshIndicator interval={i} onInterval={setI} onRefresh={() => setU(Date.now())} updatedAt={u} /><RefreshIndicator interval={0} onInterval={() => {}} onRefresh={() => {}} updatedAt={Date.now() - 90000} /></div>;
};
