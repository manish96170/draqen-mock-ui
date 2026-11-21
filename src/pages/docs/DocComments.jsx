import { useState } from 'react';
import { useSelector } from 'react-redux';
import { CommentThread } from '../../ui-kit/CommentThread/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { useKnowledge, docActions } from '../../store/knowledge.js';

export function DocComments({ doc }) {
  const { docComments } = useKnowledge();
  const members = useSelector(sel.members.selectAll);
  const persona = personaById(useSelector((s) => s.settings.persona));
  const [anchor, setAnchor] = useState('');
  const mine = docComments.filter((c) => c.docId === doc.id);
  const who = (id) => members.find((m) => m.id === id) || { id, name: 'Unknown' };
  const inline = mine.filter((c) => c.anchor);
  const grab = () => setAnchor(window.getSelection()?.toString().trim().slice(0, 120) || anchor);
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {inline.length > 0 && <SectionCard title="Inline comments">
        {inline.map((c) => (
          <div key={c.id}><blockquote>{c.anchor}</blockquote><strong>{who(c.authorId).name}</strong>: {c.body} {c.resolved ? <Chip tone="success" icon="check">Resolved</Chip> : <Button size="sm" onClick={() => docActions.resolve(c.id)}>Resolve</Button>}</div>))}
      </SectionCard>}
      <SectionCard title="Comment on selection" description="Select text in the document, then press Capture.">
        <div style={{ display: 'flex', gap: 8 }}><Button onMouseDown={(e) => e.preventDefault()} onClick={grab}>Capture selection</Button><Input aria-label="Anchored text" value={anchor} onChange={(e) => setAnchor(e.target.value)} placeholder="Anchored text" /></div>
      </SectionCard>
      <CommentThread canInternal={false} customerFacing={false} comments={mine.filter((c) => !c.anchor).map((c) => ({ ...c, internal: false, createdAt: c.at, author: who(c.authorId) }))}
        mentions={members.map((m) => ({ id: m.id, label: m.name }))}
        onSubmit={({ body }) => { docActions.comment({ docId: doc.id, authorId: persona.memberId || persona.id, body, anchor: anchor || null }); setAnchor(''); }} />
    </div>
  );
}
