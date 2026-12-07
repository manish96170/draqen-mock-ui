import { lazy, Suspense } from 'react';
import { useSelector } from 'react-redux';
import { Breadcrumbs } from '../ui-kit/Breadcrumbs/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { sel } from '../store/index.js';
import { useNavigate } from '../router/index.jsx';
import { useT } from '../i18n/index.jsx';
import { HelpMenu } from './HelpMenu.jsx';
import { ModeToggle } from './ModeToggle.jsx';
import { ConnectedSyncStatus } from './SystemChrome.jsx';
import { useCrumbs } from './useCrumbs.js';
import { ActiveTimersChip } from '../timers/ActiveTimersChip.jsx';

const RealtimeChip = lazy(() => import('../realtime/Chip.jsx').then((m) => ({ default: m.RealtimeChip })));

export function TopBar({ onCommand, onHelp, customer }) {
  const t = useT();
  const nav = useNavigate();
  const unread = useSelector((s) => sel.notifications.selectAll(s).filter((n) => !n.read).length);
  const crumbs = useCrumbs();
  return (
    <header className="dq-topbar">
      <div className="dq-topbar__nav">
        <IconButton icon="chevronLeft" label={t('shell.back')} size="sm" onClick={() => history.back()} />
        <IconButton icon="chevronRight" label={t('shell.forward')} size="sm" onClick={() => history.forward()} />
      </div>
      <Breadcrumbs items={crumbs} />
      <span className="dq-topbar__spacer" />
      {!customer && <ActiveTimersChip />}
      {!customer && <Suspense fallback={null}><RealtimeChip /></Suspense>}
      {!customer && <ConnectedSyncStatus />}
      <Button size="sm" icon="search" kbd="⌘K" onClick={onCommand} aria-label={t('common.search')}>{t('common.search')}</Button>
      <HelpMenu onShortcuts={onHelp} />
      {!customer && <span className="dq-topbar__bell">
        <IconButton icon="bell" label={t('shell.notifications', { count: unread })} onClick={() => nav('/inbox')} />
        {unread > 0 && <span className="dq-topbar__badge dq-tabular" aria-hidden="true">{unread}</span>}
      </span>}
      <ModeToggle />
    </header>
  );
}
