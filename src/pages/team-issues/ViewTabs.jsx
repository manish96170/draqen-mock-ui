import { useDispatch, useSelector } from 'react-redux';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { ContextMenu } from '../../ui-kit/Menu/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { personalActions } from '../../store/index.js';
import { useVD } from '../../store/viewsDashboards.js';
import { copyText } from '../../actions/clipboard.js';

export const BUILTIN_TABS = [{ id: 'all', label: 'All issues' }, { id: 'active', label: 'Active' }, { id: 'backlog', label: 'Backlog' }];

/** Tab strip of the team issues page: built-in tabs, then the views pinned as team tabs (spec issue-list-surfaces 2). Right-click: Copy link, Favorite page, Unpin. */
export function ViewTabs({ teamKey, value, onChange }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const { can } = useCapabilities();
  const pins = useSelector((s) => s.personal.pins);
  const favs = useSelector((s) => s.personal.favorites);
  const { views } = useVD();
  const pinned = pins.map((id) => views.find((v) => v.id === id)).filter(Boolean);
  const tabs = [...BUILTIN_TABS, ...pinned.map((v) => ({ id: v.id, label: v.name, icon: <Icon name="filter" size={12} /> }))];
  const link = (id) => `${location.origin}${location.pathname}#/team/${teamKey}/issues${id === 'all' ? '' : `?view=${id}`}`;
  const items = (t) => {
    const view = pinned.find((v) => v.id === t.id);
    const fav = favs.find((f) => f.type === 'view' && f.targetId === t.id);
    return [{ id: 'copy', label: 'Copy link', icon: 'link', onSelect: async () => { await copyText(link(t.id)); toast.push({ title: 'Link copied', kind: 'success' }); } },
      ...(view ? [{ id: 'fav', label: fav ? 'Remove favorite' : 'Favorite page', icon: 'star', onSelect: () => dispatch(personalActions.toggleFavorite({ type: 'view', targetId: t.id, label: t.label })) }] : []),
      ...(view && can('admin.workflow') ? [{ id: 'unpin', label: 'Unpin from team tabs', icon: 'pin', onSelect: () => dispatch(personalActions.setPin({ id: t.id, on: false })) }] : [])];
  };
  return <Tabs label="Issue views" tabs={tabs} value={value} onChange={onChange} wrapTab={(t, node) => <ContextMenu key={t.id} label={`${t.label} tab`} items={items(t)}>{node}</ContextMenu>} />;
}
