import { useState } from 'react';
import { DiffView } from '../../ui-kit/DiffView/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { useKnowledge, kbActions } from '../../store/knowledge.js';
import { htmlLines } from '../../store/kbMeta.js';
import { ago } from '../../store/timeAgo.js';

export function VersionsTab({ a, body, readOnly }) {
  const { versions } = useKnowledge();
  const members = useSelector(sel.members.selectAll);
  const toast = useToast();
  const list = versions.filter((v) => v.articleId === a.id).sort((x, y) => y.n - x.n);
  const [pick, setPick] = useState(list[0]?.id);
  const v = list.find((x) => x.id === pick) || list[0];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px minmax(0, 1fr)', gap: 16 }}>
      <ul role="listbox" aria-label="Versions" style={{ listStyle: 'none', display: 'grid', gap: 4 }}>
        {list.map((x) => (
          <li key={x.id} role="option" aria-selected={x.id === v?.id}>
            <Button block variant={x.id === v?.id ? 'primary' : 'ghost'} onClick={() => setPick(x.id)}>
              v{x.n} <Avatar name={members.find((m) => m.id === x.authorId)?.name} size={16} /> {ago(x.at)}</Button>
          </li>))}
      </ul>
      {v && (
        <SectionCard title={`v${v.n} compared with current editor`} actions={<><Chip tone={v.body === body ? 'success' : 'warning'}>{v.body === body ? 'Same as current' : 'Differs'}</Chip>
          <Button disabled={readOnly} onClick={() => { kbActions.restore(a.id, v.id); toast.push({ title: `Restored v${v.n}` }); }}>Restore</Button></>}>
          <DiffView before={htmlLines(v.body)} after={htmlLines(body)} label={`Changes from v${v.n}`} />
        </SectionCard>)}
    </div>
  );
}
