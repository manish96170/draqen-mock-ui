import { useState } from 'react';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { TreeView } from '../../ui-kit/TreeView/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useKnowledge, docActions } from '../../store/knowledge.js';
import { useNavigate } from '../../router/index.jsx';
import { DocEditor } from './DocEditor.jsx';
import { TemplatePicker } from './TemplatePicker.jsx';

export default function DocsPage({ query }) {
  const { docs } = useKnowledge();
  const nav = useNavigate();
  const [picker, setPicker] = useState(false);
  const id = query.doc || docs[0]?.id;
  const doc = docs.find((d) => d.id === id);
  const create = (tpl) => { const nid = docActions.create({ title: tpl?.title || 'Untitled', html: tpl?.html || '', parentId: query.child ? doc?.id : null }); nav(`/docs?doc=${nid}`); };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 16, height: '100%' }}>
      <nav aria-label="Documents">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <strong>Docs</strong>
          <PermissionGate perm="comment.internal"><Button size="sm" icon="plus" onClick={() => setPicker(true)}>New</Button></PermissionGate>
        </div>
        <TreeView label="Document tree" nodes={docs} selectedId={id} onSelect={(d) => nav(`/docs?doc=${d}`)} onMove={docActions.move} />
      </nav>
      {doc ? <DocEditor key={doc.id} doc={doc} limit={Number(query.limit) || 25} />
        : <EmptyState icon="book" title="No document selected" description="Create one from a template." />}
      <TemplatePicker open={picker} onClose={() => setPicker(false)} onPick={(tpl) => { setPicker(false); create(tpl); }} />
    </div>
  );
}
