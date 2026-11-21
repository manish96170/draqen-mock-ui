import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Banner } from '../ui-kit/Banner/index.jsx';
import { SyncStatus } from '../ui-kit/SyncStatus/index.jsx';
import { loadOutbox, syncOutbox, resolveOp, discardOp } from '../store/outbox.js';
import { settingsActions } from '../store/index.js';
import { Button } from '../ui-kit/Button/index.jsx';
import { useT } from '../i18n/index.jsx';

/** Loads the persisted outbox once and replays it when the DevToolbar offline switch turns off. */
export function useOutboxSync() {
  const dispatch = useDispatch();
  const offline = useSelector((s) => s.settings.offline);
  const ready = useSelector((s) => s.ui.status === 'ready');
  useEffect(() => { if (ready) dispatch(loadOutbox()).then(() => !offline && dispatch(syncOutbox())); }, [ready, offline, dispatch]);
}

export function OfflineBanner() {
  const t = useT();
  const dispatch = useDispatch();
  const { offline } = useSelector((s) => s.settings);
  const queued = useSelector((s) => s.ui.outbox.length);
  if (!offline) return null;
  return <Banner tone="warning" title={t('sys.offline.title')} action={<Button size="sm" onClick={() => dispatch(settingsActions.set({ offline: false }))}>{t('sys.offline.retry')}</Button>}>{t('sys.offline.desc', { count: queued })}</Banner>;
}

export function ConnectedSyncStatus() {
  const t = useT();
  const dispatch = useDispatch();
  const offline = useSelector((s) => s.settings.offline);
  const items = useSelector((s) => s.ui.outbox).map((o) => ({ id: o.id, label: `${o.key}: ${Object.keys(o.patch).join(', ')}`, status: o.status, detail: o.detail }));
  const labels = Object.fromEntries(['title', 'offline', 'syncing', 'conflicts', 'empty', 'queued', 'conflict', 'failed', 'keepMine', 'takeTheirs', 'discard'].map((k) => [k, t(`sys.sync.${k}`)]));
  return <SyncStatus offline={offline} items={items} labels={labels} onResolve={(id, pick) => dispatch(resolveOp(id, pick))} onDiscard={(id) => dispatch(discardOp(id))} />;
}
