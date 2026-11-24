import { useImperativeHandle, useRef, useState } from 'react';
import { ActionChordMenu } from '../ActionChordMenu/index.jsx';
import { Banner } from '../Banner/index.jsx';
import { Button } from '../Button/index.jsx';
import { Tabs } from '../Tabs/index.jsx';
import { Textarea } from '../Textarea/index.jsx';
import { Switch } from '../Switch/index.jsx';
import { cx } from '../_core/cx.js';
import { CannedList } from './CannedList.jsx';
import './styles.css';

const merge = (text, ctx) => text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => ctx[k] ?? m);

/**
 * Agent composer: external reply / internal note, leader chord Mod+Shift+Space (action menu: I internal, T translate, R canned, M macros, A attach, S send and set status), canned responses (`/`), macros, merge fields, translate-my-reply preview,
 * send & set status. `onSend({body, internal, status})`. Store-free: libraries arrive as props.
 * @param {{canned:any[], macros:any[], mergeContext?:Record<string,string>, fromLine?:string, canInternal?:boolean, sendOptions?:{id:string,label:string,status:string,shortcut?:string}[], translate?:(t:string)=>string, translateLang?:string, onSend:(m:any)=>void, onMacro?:(m:any)=>void, onTyping?:(typing:boolean)=>void, onAttach?:(files:File[])=>void, labels?:Record<string,string>, ref?:any}} props (ref exposes `run(action)` for command-menu entries)
 */
export function ReplyComposer({ canned, macros, mergeContext = {}, fromLine, canInternal = true, sendOptions = [], translate, translateLang = 'es', onSend, onMacro, onTyping, onAttach, labels: L = {}, ref }) {
  const [mode, setMode] = useState('external');
  const [text, setText] = useState('');
  const [slash, setSlash] = useState(null);
  const [preview, setPreview] = useState(false);
  const [chord, setChord] = useState(null);
  const [files, setFiles] = useState([]);
  const keyRef = useRef(null);
  const fieldRef = useRef(null);
  const fileRef = useRef(null);
  const internal = mode === 'internal';
  const change = (v) => {
    setText(v); onTyping?.(v.length > 0);
    const m = /(?:^|\n)\/(\S*)$/.exec(v);
    setSlash(m ? m[1] : null);
  };
  const pick = (c) => { change(text.replace(/(^|\n)\/\S*$/, '$1') + merge(c.body, mergeContext)); setSlash(null); };
  const send = (status) => { if (!text.trim()) return; onSend({ body: text, internal, status }); setText(''); setSlash(null); onTyping?.(false); };
  const focusText = () => fieldRef.current?.querySelector('textarea')?.focus();
  const doRun = {
    toggleInternal: () => canInternal && setMode(internal ? 'external' : 'internal'),
    translate: () => translate && !internal && setPreview((v) => !v),
    canned: () => setSlash(''),
    macros: () => setChord('macros'),
    attach: () => fileRef.current?.click(),
    sendStatus: () => setChord('status'),
  };
  useImperativeHandle(ref, () => ({ run: (a) => doRun[a]?.() }));
  const onKeyDown = (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (slash != null && keyRef.current?.(e)) { e.preventDefault(); return; }
    if (mod && e.shiftKey && e.code === 'Space') { e.preventDefault(); setChord((c) => (c ? null : 'main')); }
    else if (mod && e.key === 'Enter') { e.preventDefault(); const o = sendOptions.find((x) => e.shiftKey && x.id === 'resolve'); send(o?.status); }
  };
  const chordItems = {
    main: [['i', 'toggleInternal', L.toggleInternal || 'Toggle internal / external', !canInternal], ['t', 'translate', L.translate || 'Translate preview', !translate || internal], ['r', 'canned', L.canned || 'Canned responses'],
      ['m', 'macros', L.macros || 'Macros'], ['a', 'attach', L.attach || 'Attach file'], ['s', 'sendStatus', L.sendAs || 'Send and set status', !sendOptions.length]].map(([key, a, label, disabled]) => ({ key, label, disabled, onSelect: () => doRun[a]() })),
    status: sendOptions.map((o) => ({ key: o.key || o.label[0], label: o.label, hint: o.shortcut, onSelect: () => send(o.status) })),
    macros: macros.slice(0, 9).map((m, n) => ({ key: String(n + 1), label: m.name, onSelect: () => onMacro?.(m) })),
  };
  const onFiles = (e) => { const f = [...e.target.files]; setFiles((x) => [...x, ...f.map((y) => y.name)]); onAttach?.(f); e.target.value = ''; };
  const tabs = [{ id: 'external', label: L.external || 'Reply to customer' }, ...(canInternal ? [{ id: 'internal', label: L.internal || 'Internal note' }] : [])];
  return (
    <section className={cx('dq-reply', internal && 'is-internal')} aria-label={L.composer || 'Reply'}>
      <Tabs label={`${L.mode || 'Reply type'} (⌘; I)`} tabs={tabs} value={mode} onChange={setMode} />
      {internal ? <Banner tone="internal">{L.internalHint || 'Only staff can see internal notes.'}</Banner>
        : fromLine && <p className="dq-reply__from">{L.from || 'From'}: <strong>{fromLine}</strong></p>}
      <div className="dq-reply__field" ref={fieldRef}>
        <Textarea aria-label={L.body || 'Message'} rows={5} value={text} placeholder={L.placeholder || 'Write a reply… type / for canned responses'} onChange={(e) => change(e.target.value)} onKeyDown={onKeyDown} />
        {chord && <ActionChordMenu key={chord} label={L.chordLabel || 'Composer actions'} items={chordItems[chord]} onClose={() => { setChord(null); focusText(); }} />}
        {slash != null && <CannedList items={canned} query={slash} onPick={pick} onClose={() => setSlash(null)} keyRef={keyRef} label={L.canned || 'Canned responses'} empty={L.noCanned || 'No canned responses'} />}
      </div>
      {preview && translate && !internal && (
        <div className="dq-reply__preview" aria-live="polite"><strong>{L.preview || 'Customer will see'} ({translateLang})</strong><p>{translate(merge(text, mergeContext)) || '…'}</p></div>
      )}
      {files.length > 0 && <ul className="dq-reply__files" aria-label={L.attachments || 'Attachments'}>{files.map((n, k) => <li key={n + k}>{n}</li>)}</ul>}
      <div className="dq-reply__bar">
        <input ref={fileRef} type="file" multiple hidden onChange={onFiles} aria-label={L.attach || 'Attach file'} />
        <Button size="sm" icon="bolt" onClick={() => setChord('macros')} kbd="⌘; M">{L.macros || 'Macros'}</Button>
        <Button size="sm" icon="book" onClick={() => setSlash('')} kbd="⌘; R">{L.canned || 'Canned responses'}</Button>
        <Button size="sm" icon="plus" onClick={doRun.attach} kbd="⌘; A">{L.attach || 'Attach file'}</Button>
        {translate && !internal && <Switch checked={preview} onChange={setPreview} label={`${L.translate || 'Translate preview'} (⌘; T)`} />}
        <Button size="sm" onClick={() => setChord('main')} kbd="⌘;" aria-haspopup="menu">{L.chordLabel || 'Composer actions'}</Button>
        <span className="dq-reply__grow" />
        {sendOptions.length > 0 && <Button size="sm" icon="chevronDown" kbd="⌘; S" aria-haspopup="menu" onClick={() => setChord('status')}>{L.sendAs || 'Send and set status'}</Button>}
        <Button variant="primary" icon="send" kbd="⌘↵" disabled={!text.trim()} onClick={() => send()}>{internal ? L.addNote || 'Add note' : L.send || 'Send'}</Button>
      </div>
    </section>
  );
}
