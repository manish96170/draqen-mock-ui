import { useState } from 'react';
import { ActionMenu } from './index.jsx';
import { Button } from '../Button/index.jsx';

const spec = {
  placeholder: 'Type to filter...',
  items: [
    { id: 'st', label: 'Status', icon: 'dot', shortcut: 'S', sub: { placeholder: 'Change status...', numberKeys: true, items: [
      { id: 'a', label: 'Todo', key: '1', checked: false }, { id: 'b', label: 'In Progress', key: '2', checked: true }, { id: 'c', label: 'Done', key: '3', checked: false }] } },
    { id: 'lb', label: 'Labels', icon: 'tag', shortcut: 'L', sub: { placeholder: 'Change or add labels...', items: [
      { id: 'x', label: 'bug', box: true, checked: true, swatch: '#E5484D', keepOpen: true }, { id: 'y', label: 'feature', box: true, checked: 'mixed', swatch: '#5E6AD2', keepOpen: true }] } },
    { separator: true },
    { id: 'del', label: 'Delete', icon: 'trash', danger: true, shortcut: 'Mod+Backspace' },
  ],
};
export const Cascading = () => {
  const [at, setAt] = useState(null);
  return <><Button onClick={(e) => setAt({ rect: e.currentTarget.getBoundingClientRect() })}>Open menu</Button><ActionMenu open={!!at} anchor={at} spec={spec} label="Issue actions" onClose={() => setAt(null)} /></>;
};
