import { useState } from 'react';
import { Dropzone } from './index.jsx';

export const Empty = () => { const [f, setF] = useState([]); return <Dropzone files={f} onAdd={(x) => setF([...f, ...x])} onRemove={(i) => setF(f.filter((_, j) => j !== i))} />; };
export const WithFiles = () => <Dropzone files={[{ name: 'trace.log', size: 4096 }, { name: 'screen.png', size: 120000 }]} onAdd={() => {}} onRemove={() => {}} hint="Max 25 MB" />;
