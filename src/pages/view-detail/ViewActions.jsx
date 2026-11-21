import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';

const PIN = [['none', 'Not pinned'], ['team', 'Tab on team page'], ['sidebar', 'Sidebar item']];

/** Favorite, subscribe, pin, share and save controls for a view. */
export function ViewActions({ view, canEdit, draft, onShare, onSave }) {
  const toast = useToast();
  const set = (p, title) => { onSave({ id: view.id, ...p }); toast.push({ title }); };
  return (
    <>
      <IconButton icon="star" label={view.favorite ? 'Remove favorite' : 'Add favorite'} active={view.favorite} onClick={() => onSave({ id: view.id, favorite: !view.favorite })} />
      <Button size="sm" icon="bell" aria-pressed={view.subscribed} onClick={() => set({ subscribed: !view.subscribed }, view.subscribed ? 'Unsubscribed' : 'Subscribed: you will be notified of new matches')}>{view.subscribed ? 'Subscribed' : 'Subscribe'}</Button>
      <Menu label="Pin view" trigger={<Button size="sm" icon="pin">Pin</Button>} items={PIN.map(([id, label]) => ({ id, label: `${view.pinned === id ? '✓ ' : ''}${label}`, onSelect: () => set({ pinned: id }, `Pinned: ${label}`) }))} />
      <Button size="sm" icon="users" onClick={onShare}>Share</Button>
      {canEdit && draft.dirty && <><Button size="sm" onClick={draft.discard}>Discard</Button><Button size="sm" variant="primary" onClick={() => { draft.save(); toast.push({ title: 'View saved: new version created' }); }}>Save</Button></>}
    </>
  );
}
