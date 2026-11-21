import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { RichTextEditor } from '../../ui-kit/RichTextEditor/index.jsx';
import { PresenceBar, PresenceCursors, usePresence } from '../../ui-kit/PresenceBar/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { useKnowledge, docActions } from '../../store/knowledge.js';
import { DocComments } from './DocComments.jsx';
import { DocHistory } from './DocHistory.jsx';
import { LinksPanel } from './LinksPanel.jsx';

const BOTS = [{ id: 'bot-alice', name: 'Alice Kim' }];

export function DocEditor({ doc, limit }) {
  const { docs, docComments } = useKnowledge();
  const { can, entitled } = useCapabilities();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const members = useSelector(sel.members.selectAll);
  const meName = members.find((m) => m.id === persona.memberId)?.name || persona.label;
  const me = useMemo(() => ({ id: persona.id, name: meName }), [persona.id, meName]);
  const collab = entitled('collab_editing');
  const { peers, moveCursor } = usePresence(collab ? doc.id : null, me, collab ? BOTS : []);
  const [tab, setTab] = useState('edit');
  const [html, setHtml] = useState(doc.html);
  const box = useRef(null);
  useEffect(() => setHtml(doc.html), [doc.html]);
  const ro = !can('comment.internal');
  const full = peers.length + 1 > limit;
  const trail = []; for (let d = doc; d; d = docs.find((x) => x.id === d.parentId)) trail.unshift({ label: d.title, href: `#/docs?doc=${d.id}` });
  const open = docComments.filter((c) => c.docId === doc.id && !c.resolved).length;
  const track = (e) => { const r = box.current.getBoundingClientRect(); moveCursor((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  return (
    <DetailPage crumbs={<Breadcrumbs items={trail} />}
      title={<Input variant="title" aria-label="Title" value={doc.title} readOnly={ro} onChange={(e) => docActions.update(doc.id, { title: e.target.value })} />}
      actions={<Button variant="primary" disabled={ro || html === doc.html} onClick={() => { docActions.saveVersion({ ...doc, html }); docActions.update(doc.id, { html }); }}>Save version</Button>}
      meta={collab ? <PresenceBar peers={peers} limit={limit} /> : <Banner tone="info">Real-time collaboration needs the Pro plan; editing is single-user.</Banner>}
      tabs={<Tabs label="Document sections" value={tab} onChange={setTab} tabs={[{ id: 'edit', label: 'Edit' }, { id: 'comments', label: 'Comments', count: open }, { id: 'history', label: 'History' }]} />}
      sidebar={<LinksPanel doc={doc} html={html} />}>
      <TabPanel id="edit" value={tab}>
        <div ref={box} style={{ position: 'relative' }} onPointerMove={collab ? track : undefined}>
          {full && <Banner tone="warning" title="Room is full">You joined read-only. {limit} people are already editing.</Banner>}
          <RichTextEditor value={doc.html} label="Document body" minHeight={320} onChange={setHtml} resetKey={doc.updatedAt + doc.html} mentions={members.map((m) => ({ id: m.id, label: m.name }))} />
          {collab && <PresenceCursors peers={peers} />}
        </div>
      </TabPanel>
      <TabPanel id="comments" value={tab}><EntitlementLock feature="knowledge_base"><DocComments doc={doc} /></EntitlementLock></TabPanel>
      <TabPanel id="history" value={tab}><DocHistory doc={doc} html={html} readOnly={ro} /></TabPanel>
    </DetailPage>
  );
}
