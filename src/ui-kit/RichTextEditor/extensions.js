import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Mention from '@tiptap/extension-mention';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';

export const buildExtensions = (placeholder) => [
  StarterKit.configure({ link: { openOnClick: false } }),
  Placeholder.configure({ placeholder }),
  TaskList, TaskItem.configure({ nested: true }),
  Mention.configure({ HTMLAttributes: { class: 'dq-mention' }, renderText: ({ node }) => `@${node.attrs.label ?? node.attrs.id}` }),
  Table.configure({ resizable: false }), TableRow, TableCell, TableHeader,
];

export const SLASH = [
  { id: 'h2', label: 'Heading', run: (c) => c.toggleHeading({ level: 2 }) },
  { id: 'ul', label: 'Bullet list', run: (c) => c.toggleBulletList() },
  { id: 'task', label: 'Checklist', run: (c) => c.toggleTaskList() },
  { id: 'code', label: 'Code block', run: (c) => c.toggleCodeBlock() },
  { id: 'quote', label: 'Quote', run: (c) => c.toggleBlockquote() },
  { id: 'table', label: 'Table', run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }) },
];
