import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { Input } from '../ui-kit/Input/index.jsx';
import { Icon } from '../ui-kit/Icon/index.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { personalActions } from '../store/index.js';
import { useVD } from '../store/viewsDashboards.js';
import { copyText } from '../actions/clipboard.js';
import { LazyActionMenu } from './LazyActionMenu.jsx';
import { FavoriteRow } from './FavoriteRow.jsx';
import { isCommitEnter } from '../ui-kit/_core/ime.js';

const hashOf = (f, ent, views) => (f.type === 'issue' ? `#/issue/${ent[f.targetId]?.key}` : f.type === 'project' ? `#/project/${f.targetId}` : `#/view/${views.some((v) => v.id === f.targetId) ? f.targetId : ''}`);
/** Sidebar Favorites with folders (spec issue-list-surfaces 1.2): one level of folders, drag in and out, Move to, Copy URL, Remove. */
export function FavoritesSection({ heading, children }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const { favorites, folders, folderOpen } = useSelector((s) => s.personal);
  const issues = useSelector((s) => s.issues.entities);
  const projects = useSelector((s) => s.projects.entities);
  const { views } = useVD();
  const [naming, setNaming] = useState(false);
  const [renaming, setRenaming] = useState(null);
  const [over, setOver] = useState(null);
  const name = (f) => (f.type === 'issue' ? issues[f.targetId]?.title : f.type === 'project' ? projects[f.targetId]?.name : views.find((v) => v.id === f.targetId)?.name);
  const url = (f) => `${location.origin}${location.pathname}${hashOf(f, issues, views)}`;
  const a = personalActions;
  const live = favorites.filter((f) => name(f));
  const copy = async (text) => { await copyText(text); toast.push({ title: 'Copied', kind: 'success' }); };
  const drop = (folderId) => (e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); setOver(null); if (id) dispatch(a.moveFavorite({ id, folderId })); };
  const dnd = (key, folderId) => ({ onDragOver: (e) => { e.preventDefault(); setOver(key); }, onDragLeave: () => setOver(null), onDrop: drop(folderId) });
  const row = (f, k) => <FavoriteRow key={f.id} fav={f} label={name(f)} to={hashOf(f, issues, views)} folders={folders} onMove={(folderId) => dispatch(a.moveFavorite({ id: f.id, folderId }))} onNewFolder={() => setNaming(true)}
    onRemove={() => dispatch(a.removeFavorite(f.id))} onCopy={() => copy(url(f))} nested={k} />;
  return (
    <div className="dq-sb__sec" aria-label={heading}>
      <h2 className="dq-sb__h">{heading} <IconButton size="sm" icon="plus" label="Create new folder" onClick={() => setNaming(true)} /></h2>
      {children}
      {naming && <div className="dq-sb__newfold"><Input autoFocus aria-label="Folder name" placeholder="Folder name" onKeyDown={(e) => { if (isCommitEnter(e)) { dispatch(a.addFolder(e.target.value)); setNaming(false); } else if (e.key === 'Escape') setNaming(false); }} onBlur={() => setNaming(false)} /></div>}
      <div className={`dq-sb__fav ${over === 'root' ? 'is-over' : ''}`} {...dnd('root', null)}>{live.filter((f) => !f.folderId).map((f) => row(f, false))}</div>
      {folders.map((fo) => {
        const items = live.filter((f) => f.folderId === fo.id);
        return (
          <div key={fo.id} className={`dq-sb__fav ${over === fo.id ? 'is-over' : ''}`} {...dnd(fo.id, fo.id)}>
            <LazyActionMenu label={`${fo.name} folder menu`} items={[{ id: 'urls', label: 'Copy URLs', icon: 'link', onSelect: () => copy(items.map(url).join('\n')) }, { id: 'rename', label: 'Rename', icon: 'italic', onSelect: () => setRenaming(fo.id) },
              { id: 'rm', label: 'Remove folder', icon: 'trash', danger: true, onSelect: () => { dispatch(a.removeFolder(fo.id)); toast.push({ title: `Folder ${fo.name} removed. Items moved to Favorites.` }); } }]}>
              {() => (renaming === fo.id ? <div className="dq-sb__newfold"><Input autoFocus aria-label="Folder name" defaultValue={fo.name} onKeyDown={(e) => { if (isCommitEnter(e)) { dispatch(a.renameFolder({ id: fo.id, name: e.target.value })); setRenaming(null); } else if (e.key === 'Escape') setRenaming(null); }} onBlur={() => setRenaming(null)} /></div>
                : <button type="button" className="dq-sb__fold" aria-expanded={!!folderOpen[fo.id]} onClick={() => dispatch(a.toggleFolderOpen(fo.id))}><Icon name="chevronDown" size={12} className="dq-sb__chev" /><Icon name="folder" /><span className="dq-sb__label">{fo.name}</span><span className="dq-tabular">{items.length}</span></button>)}
            </LazyActionMenu>
            {folderOpen[fo.id] && items.map((f) => row(f, true))}
          </div>
        );
      })}
    </div>
  );
}
