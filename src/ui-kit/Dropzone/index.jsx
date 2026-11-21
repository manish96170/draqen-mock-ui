import { useRef, useState } from 'react';
import { Icon } from '../Icon/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Attachments drop zone: drag/drop, click to browse, paste. Lists chosen files as removable chips.
 * @param {{files:{name:string,size:number}[], onAdd:(files:File[])=>void, onRemove:(i:number)=>void, label?:string, hint?:string, removeLabel?:string, maxMb?:number}} props
 */
export function Dropzone({ files, onAdd, onRemove, label, hint, removeLabel, maxMb = 25 }) {
  const L = useKitLabels();
  label ??= L.drop_files;
  removeLabel ??= L.remove;
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const take = (list) => onAdd([...list].filter((f) => f.size <= maxMb * 1048576));
  return (
    <div className="dq-drop-wrap">
      <div className={cx('dq-drop', over && 'is-over')} role="button" tabIndex={0} aria-label={label}
        onClick={() => input.current?.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
        onPaste={(e) => take(e.clipboardData?.files || [])}>
        <Icon name="paperclip" size={16} /> <span>{label}</span>{hint && <small>{hint}</small>}
        <input ref={input} type="file" multiple hidden onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
      </div>
      {files.length > 0 && <ul className="dq-drop__list">{files.map((f, i) => <li key={f.name + i}><Chip removeLabel={`${removeLabel} ${f.name}`} onRemove={() => onRemove(i)}>{f.name} · {Math.max(1, Math.round(f.size / 1024))} KB</Chip></li>)}</ul>}
    </div>
  );
}
