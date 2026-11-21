import { useState } from 'react';
import { Avatar } from '../Avatar/index.jsx';
import { Button } from '../Button/index.jsx';
import { Banner } from '../Banner/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { RichTextEditor } from '../RichTextEditor/index.jsx';
import { Tabs } from '../Tabs/index.jsx';
import { cx } from '../_core/cx.js';
import { SafeHtml } from '../_core/SafeHtml.jsx';
import './styles.css';

/**
 * Activity thread + composer with Internal / External (customer-visible) toggle.
 * @param {{comments:{id:string,author:{id:string,name:string},body:string,internal:boolean,createdAt:string}[], canInternal?:boolean, onSubmit:(c:{body:string,internal:boolean})=>Promise<any>|void, mentions?:any[], labels?:Record<string,string>}} props
 */
export function CommentThread({ comments, canInternal = true, onSubmit, mentions = [], labels = {}, customerFacing = true }) {
  const [mode, setMode] = useState(customerFacing ? 'external' : 'internal');
  const [html, setHtml] = useState('');
  const [empty, setEmpty] = useState(true);
  const [key, setKey] = useState(0);
  const internal = mode === 'internal';
  const send = async () => {
    if (empty) return;
    await onSubmit({ body: html, internal });
    setHtml(''); setEmpty(true); setKey((k) => k + 1);
  };
  const tabs = [{ id: 'external', label: labels.external || 'Reply to customer' }, ...(canInternal ? [{ id: 'internal', label: labels.internal || 'Internal note' }] : [])];
  return (
    <section className="dq-ct" aria-label="Activity">
      <ol className="dq-ct__list">
        {comments.map((c) => (
          <li key={c.id} className={cx('dq-ct__item', c.internal && 'is-internal')}>
            <Avatar id={c.author.id} name={c.author.name} size={24} />
            <div className="dq-ct__main">
              <div className="dq-ct__meta"><strong>{c.author.name}</strong><time dateTime={c.createdAt}>{new Date(c.createdAt).toLocaleDateString()}</time>{c.internal && <Chip tone="warning" icon="lock">{labels.internal || 'Internal note'}</Chip>}</div>
              <SafeHtml className="dq-ct__body" html={c.body} />
            </div>
          </li>
        ))}
        {!comments.length && <li className="dq-ct__none">No activity yet.</li>}
      </ol>
      <div className="dq-ct__composer">
        {customerFacing && <Tabs label="Comment type" tabs={tabs} value={mode} onChange={setMode} />}
        {internal && <Banner tone="internal">{labels.hint || 'Only staff can see internal notes.'}</Banner>}
        <RichTextEditor key={mode} resetKey={key} internal={internal} value={html} onChange={(h, e) => { setHtml(h); setEmpty(e); }} onSubmit={send} mentions={mentions} minHeight={72} label="Comment" />
        <div className="dq-ct__send"><Button variant="primary" kbd="⌘↵" disabled={empty} onClick={send}>{labels.submit || 'Comment'}</Button></div>
      </div>
    </section>
  );
}
