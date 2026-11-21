import { useState } from 'react';
import { DiffView } from '../../ui-kit/DiffView/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useKnowledge, docActions } from '../../store/knowledge.js';
import { htmlLines } from '../../store/kbMeta.js';
import { ago } from '../../store/timeAgo.js';

export function DocHistory({ doc, html, readOnly }) {
  const { docVersions } = useKnowledge();
  const toast = useToast();
  const list = docVersions.filter((v) => v.docId === doc.id).sort((a, b) => b.n - a.n);
  const [pick, setPick] = useState(list[0]?.id);
  const v = list.find((x) => x.id === pick) || list[0];
  if (!v) return <p>No versions yet. Save a version to start history.</p>;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '200px minmax(0, 1fr)', gap: 16 }}>
      <ul role="listbox" aria-label="Document versions" style={{ listStyle: 'none', display: 'grid', gap: 4 }}>
        {list.map((x) => <li key={x.id} role="option" aria-selected={x.id === v.id}><Button block variant={x.id === v.id ? 'primary' : 'ghost'} onClick={() => setPick(x.id)}>v{x.n} · {ago(x.at)}</Button></li>)}
      </ul>
      <SectionCard title={`v${v.n} vs current`} actions={<Button disabled={readOnly} onClick={() => { docActions.restore(doc.id, v.id); toast.push({ title: `Restored v${v.n}` }); }}>Restore</Button>}>
        <DiffView before={htmlLines(v.html)} after={htmlLines(html)} label={`Changes from v${v.n}`} />
      </SectionCard>
    </div>
  );
}
