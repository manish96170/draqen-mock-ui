import { useState } from 'react';
import { Avatar } from '../Avatar/index.jsx';
import { Button } from '../Button/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { Textarea } from '../Textarea/index.jsx';
import { Menu } from '../Menu/index.jsx';
import { AgentBadge } from '../AgentBadge/index.jsx';
import { IconButton } from '../IconButton/index.jsx';
import './styles.css';

const EMOJI = ['👍', '🎉', '👀', '❤️', '😕'];
const when = (iso) => iso?.slice(0, 10);

function Reactions({ comment, meId, readOnly, onReact }) {
  const entries = Object.entries(comment.reactions || {}).filter(([, who]) => who.length);
  return (
    <div className="dq-rt__reacts">
      {entries.map(([e, who]) => <button key={e} type="button" className="dq-rt__react" aria-pressed={who.includes(meId)} disabled={readOnly} aria-label={`${e} ${who.length}`} onClick={() => onReact(comment.id, e)}>{e} {who.length}</button>)}
      {!readOnly && <Menu label="Add reaction" trigger={<IconButton size="sm" icon="plus" label="Add reaction" />} items={EMOJI.map((e) => ({ id: e, label: e, onSelect: () => onReact(comment.id, e) }))} />}
    </div>
  );
}

function Comment({ c, people, ...rest }) {
  const name = people[c.authorId] || 'Unknown';
  return (
    <div className="dq-rt__c">
      <Avatar name={name} id={c.authorId} size={22} />
      <div className="dq-rt__body">
        <div className="dq-rt__who"><strong>{name}</strong>
          {c.agent && <AgentBadge agent={c.agent} model={c.model} person={people[c.onBehalfOf] || name} />}
          <time>{when(c.at)}</time></div>
        <p className="dq-rt__text">{c.body}</p>
        <Reactions comment={c} {...rest} />
      </div>
    </div>
  );
}

/** Inline review thread anchored to a diff line: comments, emoji reactions, replies, resolve. `people` maps member id to name. */
export function ReviewThread({ thread, people, meId, readOnly, onReply, onReact, onResolve }) {
  const [text, setText] = useState('');
  const send = () => { if (text.trim()) { onReply(thread.id, text.trim()); setText(''); } };
  return (
    <section className="dq-rt" aria-label={`Thread on ${thread.path}:${thread.line}${thread.resolved ? ' (resolved)' : ''}`} data-resolved={thread.resolved || undefined}>
      <div className="dq-rt__head"><span className="dq-rt__path">{thread.path.split('/').pop()}:{thread.line}</span>
        {thread.resolved && <Chip tone="success" icon="check">Resolved</Chip>}
        {!readOnly && <Button size="sm" variant="ghost" onClick={() => onResolve(thread.id, !thread.resolved)}>{thread.resolved ? 'Reopen' : 'Resolve'}</Button>}</div>
      {!thread.resolved && thread.comments.map((c) => <Comment key={c.id} c={c} people={people} meId={meId} readOnly={readOnly} onReact={(cid, e) => onReact(thread.id, cid, e)} />)}
      {!thread.resolved && !readOnly && (
        <div className="dq-rt__reply">
          <Textarea rows={1} aria-label="Reply" placeholder="Reply…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } }} />
          <Button size="sm" variant="primary" disabled={!text.trim()} onClick={send}>Reply</Button>
        </div>
      )}
    </section>
  );
}

/** Composer for a new thread on a diff line (shown in the viewer's composer slot). */
export function ReviewComposer({ line, onSubmit, onCancel }) {
  const [text, setText] = useState('');
  return (
    <div className="dq-rt dq-rt--new" role="group" aria-label={`New comment on line ${line}`}>
      <Textarea rows={3} autoFocus aria-label={`Comment on line ${line}`} placeholder="Leave a comment" value={text} onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape') onCancel(); if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && text.trim()) onSubmit(line, text.trim()); }} />
      <div className="dq-rt__reply"><Button size="sm" onClick={onCancel}>Cancel</Button><Button size="sm" variant="primary" disabled={!text.trim()} onClick={() => onSubmit(line, text.trim())}>Comment</Button></div>
    </div>
  );
}
