import { IconButton } from '../IconButton/index.jsx';

const BTNS = [
  ['bold', 'Bold', (c) => c.toggleBold(), 'bold'], ['italic', 'Italic', (c) => c.toggleItalic(), 'italic'],
  ['code', 'Inline code', (c) => c.toggleCode(), 'code'], ['bulletList', 'Bullet list', (c) => c.toggleBulletList(), 'list'],
  ['taskList', 'Checklist', (c) => c.toggleTaskList(), 'check'], ['codeBlock', 'Code block', (c) => c.toggleCodeBlock(), 'terminal'],
  ['table', 'Insert table', (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }), 'board'],
];

export function Toolbar({ editor }) {
  return (
    <div className="dq-rte__bar" role="toolbar" aria-label="Formatting">
      {BTNS.map(([name, label, run, icon]) => (
        <IconButton key={name + label} size="sm" label={label} icon={icon} active={editor.isActive(name)}
          onMouseDown={(e) => e.preventDefault()} onClick={() => run(editor.chain().focus()).run()} />
      ))}
    </div>
  );
}
