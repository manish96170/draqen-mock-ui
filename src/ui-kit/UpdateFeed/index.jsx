import { useState } from 'react';
import { Avatar } from '../Avatar/index.jsx';
import { Button } from '../Button/index.jsx';
import { Textarea } from '../Textarea/index.jsx';
import { HealthChip, HealthPicker } from '../HealthChip/index.jsx';
import { EmptyState } from '../EmptyState/index.jsx';
import './styles.css';

/**
 * Update feed with optional composer (health + body). updates: [{id,authorId,health,body,at}]; `people` = [{id,name}].
 * @param {{updates:any[], people:{id:string,name:string}[], onPost?:(u:{health:string,body:string})=>void, labels?:Record<string,string>}} props
 */
export function UpdateFeed({ updates, people, onPost, labels = {} }) {
  const [health, setHealth] = useState('on_track');
  const [body, setBody] = useState('');
  const who = (id) => people.find((p) => p.id === id)?.name || '';
  const post = () => { if (!body.trim()) return; onPost({ health, body: body.trim() }); setBody(''); };
  return (
    <div className="dq-upd">
      {onPost && (
        <div className="dq-upd__composer">
          <Textarea aria-label={labels.compose || 'Post an update'} placeholder={labels.compose || 'Post an update…'} value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
          <div className="dq-upd__bar"><HealthPicker value={health} onChange={setHealth} /><Button variant="primary" size="sm" disabled={!body.trim()} onClick={post}>{labels.post || 'Post update'}</Button></div>
        </div>
      )}
      {!updates.length ? <EmptyState icon="chart" title={labels.empty || 'No updates yet'} /> : (
        <ol className="dq-upd__list" aria-label="Updates">
          {updates.map((u) => (
            <li key={u.id} className="dq-upd__item">
              <Avatar id={u.authorId} name={who(u.authorId)} size={24} />
              <div><div className="dq-upd__meta"><b>{who(u.authorId)}</b><HealthChip value={u.health} /><time dateTime={u.at}>{u.at.slice(0, 10)}</time></div><p>{u.body}</p></div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
