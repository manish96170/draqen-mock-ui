import { useState } from 'react';
import { DiffFileTree } from './index.jsx';

const f = (path, category, additions, deletions) => ({ path, category, additions, deletions });
const files = [f('src/ledger/reconcile.ts', 'implementation', 30, 4), f('src/ledger/reconcile.test.ts', 'test', 20, 0), f('src/gen/api.generated.ts', 'generated', 200, 90), f('docs/ledger.md', 'documentation', 5, 1), f('AGENTS.md', 'agent_guidance', 3, 0), f('src/i18n/locales/fr.json', 'localization', 8, 2), f('public/logo.svg', 'assets', 1, 1)];
export const Default = () => {
  const [hide, setHide] = useState({ generated: true });
  const [sel, setSel] = useState();
  const [g, setG] = useState('type');
  return <DiffFileTree files={files} selected={sel} onSelect={setSel} viewed={new Set(['docs/ledger.md'])} hide={hide} onHide={(k, v) => setHide({ ...hide, [k]: v })} groupBy={g} onGroupBy={setG} threads={{ 'src/ledger/reconcile.ts': 2 }} />;
};
