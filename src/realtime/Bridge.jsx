import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { entities, settingsActions } from '../store/index.js';
import { useRealtime, router } from './index.js';
import { resolveConfig, planFloor } from './policy.js';
import { setBroken } from './server.js';

const SETTINGS_KEY = 'draqen-mock-settings-v1';

/** Starts the router from settings and applies delta events to the stores; renders nothing. */
export function RealtimeBridge() {
  const dispatch = useDispatch();
  const rt = useSelector((s) => s.settings.realtime);
  const teams = useSelector((s) => entities.teams.selectors.selectIds(s));
  const plan = useSelector((s) => s.settings.plan);
  const offline = useSelector((s) => s.settings.offline);
  const config = useMemo(() => resolveConfig({ ...rt, planFloorS: planFloor(plan) }, teams), [rt, plan, teams]);
  useEffect(() => { router.started ? router.setConfig(config) : router.start(config); }, [config]);
  useEffect(() => { setBroken(!!rt?.breakSocket); if (!rt?.breakSocket) router.retryNow(); }, [rt?.breakSocket]);
  useEffect(() => { router.setOnline(!offline); }, [offline]);
  useEffect(() => {
    const vis = () => router.setVisible(document.visibilityState !== 'hidden');
    const store = (e) => { if (e.key === SETTINGS_KEY && e.newValue) dispatch(settingsActions.set({ realtime: JSON.parse(e.newValue).realtime })); };
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('storage', store);
    return () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('storage', store); };
  }, [dispatch]);
  const up = (name) => entities[name].slice.actions.upsertOne;
  const onInbox = useMemo(() => (e) => dispatch(up('notifications')({ ...e.payload })), [dispatch]);
  useRealtime('inbox', 'ws', onInbox);
  return <>{teams.map((id) => <TeamFeed key={id} id={id} up={up('issues')} />)}</>;
}

function TeamFeed({ id, up }) {
  const dispatch = useDispatch();
  const apply = useMemo(() => (e) => dispatch(up({ ...e.payload })), [dispatch, up]);
  useRealtime('issue', id, apply);
  useRealtime('list', id, apply);
  return null;
}
