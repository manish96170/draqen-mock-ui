import { useState } from 'react';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Prose } from '../../ui-kit/Prose/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { kbActions } from '../../store/knowledge.js';
import { LANG_NAME } from '../../store/kbMeta.js';

export function ArticleView({ a, siblings, onBack, onOpen }) {
  const [vote, setVote] = useState(null);
  const [note, setNote] = useState('');
  const cast = (helpful) => { setVote(helpful ? 'yes' : 'no'); kbActions.feedback(a.id, helpful); };
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: 'Knowledge base', onClick: (e) => { e.preventDefault(); onBack(); } }, { label: a.title }]} />}
      title={a.title}
      meta={<>{siblings.length > 1 && siblings.map((s) => <Chip key={s.id} icon="flag" tone={s.id === a.id ? 'accent' : 'neutral'} onClick={() => onOpen(s.id)}>{LANG_NAME[s.lang]}</Chip>)}</>}>
      <Prose html={a.body} label={a.title} />
      <section aria-label="Feedback" style={{ marginTop: 24, display: 'grid', gap: 8, maxWidth: 480 }}>
        {vote ? <Banner tone="success">Thanks for your feedback.</Banner> : (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>Was this article helpful?
            <Button icon="check" onClick={() => cast(true)}>Yes</Button><Button icon="x" onClick={() => cast(false)}>No</Button></div>)}
        {vote === 'no' && <Textarea aria-label="What was missing?" placeholder="What was missing? (optional)" value={note} onChange={(e) => setNote(e.target.value)} />}
      </section>
    </DetailPage>
  );
}
