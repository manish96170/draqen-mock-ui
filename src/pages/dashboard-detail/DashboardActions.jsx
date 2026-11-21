import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';

/** Edit / add widget / TV / share / home / clone controls. Built-in dashboards are cloned to edit. */
export function DashboardActions({ dash, ui, patch, canEdit, onSave, onClone }) {
  const toast = useToast();
  return (
    <>
      {canEdit && <Button size="sm" icon="plus" disabled={!ui.edit} onClick={() => patch({ gallery: true })}>Add widget</Button>}
      {canEdit ? <Button size="sm" aria-pressed={ui.edit} variant={ui.edit ? 'primary' : 'secondary'} onClick={() => patch({ edit: !ui.edit })}>{ui.edit ? 'Done editing' : 'Edit'}</Button>
        : <Button size="sm" onClick={onClone}>Clone to edit</Button>}
      <IconButton icon="expand" label="TV mode" onClick={() => patch({ tv: true })} />
      <Button size="sm" icon="users" onClick={() => patch({ share: true })}>Share</Button>
      <Menu label="Dashboard actions" trigger={<IconButton icon="more" label="More actions" />} items={[
        { id: 'home', label: dash.home ? 'Is your home' : 'Set as home', icon: 'home', disabled: dash.home, onSelect: () => { onSave({ home: true }); toast.push({ title: `${dash.name} is now your home` }); } },
        { id: 'fav', label: dash.favorite ? 'Remove favorite' : 'Add favorite', icon: 'star', onSelect: () => onSave({ favorite: !dash.favorite }) },
        { id: 'clone', label: 'Clone', icon: 'paperclip', onSelect: onClone }]} />
    </>
  );
}
