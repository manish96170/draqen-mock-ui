import { useState } from 'react';
import { ReviewChecklist } from './index.jsx';

export const WithNote = () => {
  const [c, setC] = useState(false);
  const [n, setN] = useState('');
  return <div style={{ maxWidth: 360 }}><ReviewChecklist subject="Plan for review" checked={c} note={n} onChecked={setC} onNote={setN} /></div>;
};
