import { Link } from '../router/index.jsx';
import { Icon } from '../ui-kit/Icon/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { LazyActionMenu } from './LazyActionMenu.jsx';

const ICON = { issue: 'dot', project: 'folder', view: 'filter' };
/** One favorite in the sidebar: link, hover remove button, right-click menu (Copy URL, Move to, Remove favorite), draggable into folders. */
export function FavoriteRow({ fav, label, to, folders, onMove, onNewFolder, onRemove, onCopy, nested }) {
  const items = [
    { id: 'copy', label: 'Copy URL', icon: 'link', onSelect: onCopy },
    { id: 'move', label: 'Move to', icon: 'folder', sub: { placeholder: 'Move to...', filter: false, items: [
      { id: 'root', label: 'No folder', checked: !fav.folderId, onSelect: () => onMove(null) }, ...folders.map((f) => ({ id: f.id, label: f.name, checked: fav.folderId === f.id, onSelect: () => onMove(f.id) })),
      { id: 'new', label: 'New folder...', icon: 'plus', onSelect: onNewFolder }] } },
    { id: 'rm', label: 'Remove favorite', icon: 'x', danger: true, onSelect: onRemove },
  ];
  return (
    <LazyActionMenu label={`${label} favorite menu`} items={items}>
      {() => (
        <div className="dq-sb__row" style={{ paddingInlineStart: nested ? 20 : 0 }} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', fav.id)}>
          <Link to={to.replace(/^#/, '')} className="dq-sb__item" title={label}><Icon name={ICON[fav.type]} /><span className="dq-sb__label">{label}</span></Link>
          <span className="dq-sb__more"><IconButton size="sm" icon="x" label={`Remove ${label} from favorites`} onClick={onRemove} /></span>
        </div>
      )}
    </LazyActionMenu>
  );
}
