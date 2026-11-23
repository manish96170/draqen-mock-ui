import { lazy, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { uiActions } from '../store/index.js';
import { useNavigate } from '../router/index.jsx';
import { useT } from '../i18n/index.jsx';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useAction } from '../keymap/KeymapProvider.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { Avatar } from '../ui-kit/Avatar/index.jsx';
import { Icon } from '../ui-kit/Icon/index.jsx';
import { LazyMenu } from './LazyMenu.jsx';
import { useHostConfig, workspaceMenuItems, hostSignOut } from './hostConfig.js';

const WorkspaceSwitcher = lazy(() => import('./WorkspaceSwitcher.jsx'));

/** Top-left workspace menu (Settings, members, download app, switch workspace, log out) with the `O W` switcher dialog. */
export function WorkspaceMenu({ name, rail }) {
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const dispatch = useDispatch();
  const { can } = useCapabilities();
  const [host] = useHostConfig();
  const switchOpen = useSelector((s) => s.ui.switcherOpen);
  const setSwitch = (v) => dispatch(uiActions.patch({ switcherOpen: v }));
  const say = (title) => toast.push({ title });
  useAction('workspace.switch', () => host.workspaces > 1 && setSwitch(true));
  const items = workspaceMenuItems({ t, host, can, go: nav, onSwitch: () => setSwitch(true), onSignOut: () => { hostSignOut(); say(t('wsmenu.signed_out')); } });
  const trigger = (props) => (
    <button type="button" className="dq-sb__wsbtn" aria-haspopup="menu" title={rail ? name : undefined} {...props}>
      <Avatar name={name} size={20} />{!rail && <><strong className="dq-sb__wsname">{name}</strong><Icon name="chevronDown" size={12} /></>}
      <span className="dq-sr-only">{t('wsmenu.label', { name })}</span>
    </button>
  );
  return (
    <>
      <LazyMenu label={t('wsmenu.label', { name })} trigger={trigger} items={items} />
      {switchOpen && <Suspense fallback={null}><WorkspaceSwitcher name={name} onClose={() => setSwitch(false)} onPick={(w, current) => { setSwitch(false); if (!current) say(t('wsmenu.switched', { name: w.name })); }} /></Suspense>}
    </>
  );
}
