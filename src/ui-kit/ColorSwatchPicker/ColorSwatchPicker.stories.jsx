import { useState } from 'react';
import { ColorSwatchPicker } from './index.jsx';

export const Default = () => { const [v, setV] = useState('#3e63dd'); return <ColorSwatchPicker label="Colour" value={v} onChange={setV} />; };
export const Disabled = () => <ColorSwatchPicker label="Colour" value="#e5484d" onChange={() => {}} disabled />;
