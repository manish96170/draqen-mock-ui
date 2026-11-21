import { Menu, ContextMenu } from './index.jsx';
import { Button } from '../Button/index.jsx';

const items = [
  { id: 'a', label: 'Assign to me', icon: 'user', shortcut: 'I' },
  { id: 'b', label: 'Copy link', icon: 'link' },
  { separator: true },
  { id: 'c', label: 'Archived (disabled)', disabled: true },
  { id: 'd', label: 'Delete', icon: 'trash', danger: true, shortcut: 'Mod+Delete' },
];
export const ButtonMenu = () => <Menu label="Actions" trigger={<Button icon="more">Actions</Button>} items={items} />;
export const RightClick = () => <ContextMenu items={items} label="Row"><div style={{ padding: 40, border: '1px dashed gray' }}>Right-click here</div></ContextMenu>;
