import { useEffect, useMemo, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { buildExtensions, SLASH } from './extensions.js';
import { Toolbar } from './Toolbar.jsx';
import { SuggestMenu } from './SuggestMenu.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';
import { isCommitEnter } from '../_core/ime.js';

const TRIGGER = /(^|\s)([/@])([\w-]*)$/;

/**
 * TipTap wrapper: toolbar, slash menu (/), mentions (@), checklist, code, table.
 * Mod+Enter calls onSubmit. `value` is HTML (initial / reset by `resetKey`).
 */
export function RichTextEditorCore({ value = '', onChange, onSubmit, placeholder = 'Write something…  (/ for commands, @ to mention)', mentions = [], internal, minHeight = 96, label = 'Editor', resetKey, autoFocus }) {
  const [sug, setSug] = useState(null);
  const sugRef = useRef(null);
  sugRef.current = sug;
  const mentionsRef = useRef(mentions);
  mentionsRef.current = mentions;
  const submitRef = useRef(onSubmit);
  submitRef.current = onSubmit;
  const extensions = useMemo(() => buildExtensions(placeholder), [placeholder]);
  const editor = useEditor({
    extensions, content: value, autofocus: autoFocus ? 'end' : false,
    editorProps: {
      attributes: { 'aria-label': label, role: 'textbox', 'aria-multiline': 'true', class: 'dq-rte__content' },
      handleKeyDown: (view, e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { submitRef.current?.(); return true; }
        const s = sugRef.current;
        if (!s) return false;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { setSug({ ...s, index: (s.index + (e.key === 'ArrowDown' ? 1 : s.items.length - 1)) % s.items.length }); return true; }
        if ((isCommitEnter(e) || e.key === 'Tab')) { pick(s.items[s.index], s); return true; }
        if (e.key === 'Escape') { setSug(null); return true; }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => { onChange?.(ed.getHTML(), ed.isEmpty); detect(ed); },
  });
  function detect(ed) {
    const { from } = ed.state.selection;
    const before = ed.state.doc.textBetween(Math.max(0, from - 40), from, '\n', '\0');
    const m = TRIGGER.exec(before);
    if (!m) return setSug(null);
    const q = m[3].toLowerCase();
    const pool = m[2] === '/' ? SLASH : mentionsRef.current;
    const items = pool.filter((x) => x.label.toLowerCase().includes(q)).slice(0, 6);
    const c = ed.view.coordsAtPos(from);
    const host = ed.view.dom.closest('.dq-rte').getBoundingClientRect();
    setSug({ kind: m[2], q: m[3], items, index: 0, x: c.left - host.left, y: c.bottom - host.top + 4 });
  }
  function pick(it, s = sugRef.current) {
    const ed = editor; if (!ed || !it) return;
    const { from } = ed.state.selection;
    const chain = ed.chain().focus().deleteRange({ from: from - s.q.length - 1, to: from });
    if (s.kind === '/') it.run(chain).run();
    else chain.insertContent([{ type: 'mention', attrs: { id: it.id, label: it.label } }, { type: 'text', text: ' ' }]).run();
    setSug(null);
  }
  const lastReset = useRef(resetKey);
  useEffect(() => {
    if (!editor || lastReset.current === resetKey) return;
    lastReset.current = resetKey;
    editor.commands.setContent(value);
  }, [resetKey, editor, value]);
  if (!editor) return null;
  return (
    <div className={cx('dq-rte', internal && 'is-internal')} style={{ '--dq-rte-min': `${minHeight}px` }}>
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
      <SuggestMenu state={sug} onPick={(it) => pick(it)} />
    </div>
  );
}
