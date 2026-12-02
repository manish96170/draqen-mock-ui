import { lazy, Suspense, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { settingsActions, sel, entities } from '../store/index.js';
import { useInitiativesEnabled } from '../store/structure.js';
import { useRouter } from '../router/index.jsx';
import { useT } from '../i18n/index.jsx';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { personaById } from '../personas/index.js';
import { usePrefs } from '../store/usePrefs.js';
import { Button } from '../ui-kit/Button/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { buildSections, filterAccess, applyLayout, setSiblingOrder, pinnedItems } from './navModel.js';
import { SidebarItem } from './SidebarItem.jsx';
import { SidebarTree } from './SidebarTree.jsx';
import { useNavigate, Link } from '../router/index.jsx';
import { Icon } from '../ui-kit/Icon/index.jsx';
import { itemMenu } from './sidebarMenus.js';
import { personalActions } from '../store/index.js';
import { WorkspaceMenu } from './WorkspaceMenu.jsx';
import { UserMenu } from './UserMenu.jsx';
import './sidebar.css';

const FavoritesSection = lazy(() => import('./FavoritesSection.jsx').then((m) => ({ default: m.FavoritesSection })));
const ReviewBadgeSource = lazy(() => import('./ReviewBadgeSource.jsx'));

export function Sidebar({ onCreate, forceRail }) {
  const dispatch = useDispatch();
  const t = useT();
  const { path } = useRouter();
  const { can, entitled } = useCapabilities();
  const settings = useSelector((s) => s.settings);
  const teams = useSelector(sel.teams.selectAll);
  const ws = useSelector(sel.workspace.selectAll)[0];
  const [editing, setEditing] = useState(false);
  const [reviewBadge, setReviewBadge] = useState(0);
  const [prefs] = usePrefs();
  const drafts = useSelector((s) => s.personal.drafts.length);
  const inboxBadge = useSelector((s) => s.personal.inboxBadge);
  const allNotifs = useSelector(sel.notifications.selectAll);
  const unread = allNotifs.filter((n) => !n.read).length;
  const initiatives = useInitiativesEnabled();
  const layout = settings.sidebar;
  const persona = personaById(settings.persona);
  const member = useSelector((s) => (persona.memberId ? sel.members.selectById(s, persona.memberId) : null));
  const sections = useMemo(() => filterAccess(buildSections({ teams, memberTeamIds: member?.teamIds || [], kind: persona.kind, initiatives }), { can: (perm) => can(perm) && !(perm === 'review.view' && !prefs.reviewsEnabled) }), [teams, member, persona.kind, can, prefs.reviewsEnabled, initiatives]);
  const view = useMemo(() => applyLayout(sections, layout, editing), [sections, layout, editing]);
  const pins = useMemo(() => pinnedItems(applyLayout(sections, layout, false), layout), [sections, layout]);
  const label = (i) => i.label || t(i.labelKey);
  const set = (p) => dispatch(settingsActions.setSidebar(p));
  const rail = layout.rail || forceRail;
  const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const itemProps = (i) => ({ badge: i.id === 'reviews' ? reviewBadge : i.id === 'inbox' ? unread : i.id === 'drafts' ? drafts : 0, badgeKind: i.id === 'inbox' ? inboxBadge : 'count', menu: customer ? undefined : itemMenu(i, { badge: inboxBadge, set: (b) => dispatch(personalActions.setBadge(b)), markAllRead: () => dispatch(entities.notifications.slice.actions.upsertMany(allNotifs.filter((n) => !n.read).map((n) => ({ ...n, read: true })))), hide: () => set({ hidden: toggle(layout.hidden, i.id) }), customize: () => setEditing(true), copy: () => navigator.clipboard?.writeText(`${location.origin}${location.pathname}#${i.to}`) }), locked: i.feature && !entitled(i.feature), onHide: (id) => set({ hidden: toggle(layout.hidden, id) }), onPin: (id) => set({ pinned: toggle(layout.pinned, id) }) });
  const active = (i) => path === i.to || path.startsWith(`${i.to}/`);
  const customer = persona.kind !== 'staff';
  const pinList = pins.map((i) => <SidebarItem key={i.id} item={i} label={label(i)} active={path === i.to} />);
  const nav = useNavigate();
  return (
    <nav className="dq-sb" aria-label={t('shell.primary')} style={{ width: rail ? 'var(--dq-sidebar-rail-w)' : layout.width }}>
      <Suspense fallback={null}><ReviewBadgeSource onCount={setReviewBadge} /></Suspense>
      <div className="dq-sb__top">
        {customer ? !rail && <strong className="dq-sb__ws">{ws?.name}</strong> : <WorkspaceMenu name={ws?.name || ''} rail={rail} />}
        <IconButton icon="panel" label={t(rail ? 'shell.sidebar.expand' : 'shell.sidebar.collapse')} size="sm" onClick={() => set({ rail: !rail })} />
      </div>
      <Link to="/hub" className="dq-sb__hub" aria-current={path === '/hub' ? 'page' : undefined} title={rail ? t('nav.hub') : undefined} aria-label={rail ? t('nav.hub') : undefined}><Icon name="star" />{!rail && <span>{t('nav.hub')}</span>}</Link>
      {customer
        ? <Button variant="primary" icon="plus" block={!rail} onClick={() => nav('/portal/new')} aria-label={t('nav.new_ticket')}>{rail ? '' : t('nav.new_ticket')}</Button>
        : can('issue.create') && <Button variant="primary" icon="plus" block={!rail} kbd={rail ? undefined : 'C'} onClick={onCreate} aria-label={t('create.new_issue')}>{rail ? '' : t('create.new_issue')}</Button>}
      <div className="dq-sb__scroll">
        {!rail && !customer && <Suspense fallback={<div className="dq-sb__sec"><h2 className="dq-sb__h">{t('nav.favorites')}</h2>{pinList}</div>}><FavoritesSection heading={t('nav.favorites')}>{pinList}</FavoritesSection></Suspense>}
        {!rail && customer && pins.length > 0 && <div className="dq-sb__sec"><h2 className="dq-sb__h">{t('nav.favorites')}</h2>{pins.map((i) => <SidebarItem key={i.id} item={i} label={label(i)} active={path === i.to} />)}</div>}
        {view.map((s) => (
          <div key={s.id} className="dq-sb__sec">
            {s.labelKey && !rail && <h2 className="dq-sb__h">{t(s.labelKey)}</h2>}
            <SidebarTree items={s.items} editing={editing} rail={rail} label={label} collapsed={layout.collapsed} active={active} itemProps={itemProps}
              onOrder={(ids) => set({ order: setSiblingOrder(sections, layout.order, ids) })} />
          </div>
        ))}
      </div>
      <div className="dq-sb__bottom">
        {!rail && !customer && <Button variant="ghost" size="sm" icon="settings" onClick={() => setEditing(!editing)}>{editing ? t('shell.sidebar.done') : t('nav.customize')}</Button>}
        {editing && !customer && <Button variant="ghost" size="sm" onClick={() => dispatch(settingsActions.resetSidebar())}>{t('nav.reset')}</Button>}
        <UserMenu rail={rail} />
      </div>
    </nav>
  );
}
