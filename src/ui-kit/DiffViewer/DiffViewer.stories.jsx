import { useState } from 'react';
import { DiffViewer } from './index.jsx';

const rows = (n) => Array.from({ length: n }, (_, i) => ({ t: i % 7 === 3 ? '+' : i % 11 === 5 ? '-' : ' ', o: i % 7 === 3 ? null : i + 1, n: i % 11 === 5 ? null : i + 1, s: i % 4 ? `  const v${i} = await ctx.ledger.reconcile('id', ${i}); // note` : 'export async function run() {' }));
const file = { path: 'src/ledger/reconcile.ts', status: 'modified', category: 'implementation', additions: 12, deletions: 4, hunks: [{ header: '@@ -1,5000 +1,5000 @@', rows: rows(5000) }] };
export const FiveThousandLines = () => { const [mode, setMode] = useState('unified'); return <DiffViewer file={file} mode={mode} onMode={setMode} height={420} />; };
export const SplitWithDiagonals = () => { const [mode, setMode] = useState('split'); return <DiffViewer file={{ ...file, hunks: [{ header: '@@ @@', rows: rows(60) }] }} mode={mode} onMode={setMode} diagonal height={320} />; };
