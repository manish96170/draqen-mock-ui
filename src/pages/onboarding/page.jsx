import { useDispatch } from 'react-redux';
import { Checklist } from '../../ui-kit/Checklist/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { settingsActions } from '../../store/index.js';
import { usePrefs } from '../../store/usePrefs.js';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';

const STEPS = [['team', 'admin/workspace'], ['invite', 'admin/team/ENG'], ['import', 'admin/integrations'], ['issue', 'new?title=My%20first%20issue']];

export default function Onboarding() {
  const t = useT();
  const toast = useToast();
  const nav = useNavigate();
  const dispatch = useDispatch();
  const [prefs, set] = usePrefs();
  const done = prefs.onboarding || [];
  const items = STEPS.map(([id, to]) => ({ id, label: t(`sys.onb.${id}`), hint: t(`sys.onb.${id}.hint`), done: done.includes(id), actionLabel: t('sys.onb.start'),
    onAction: () => { set({ onboarding: [...done, id] }); toast.push({ title: t('sys.onb.marked', { step: t(`sys.onb.${id}`) }) }); nav(`/${to}`); } }));
  const finish = <Button variant="primary" disabled={done.length < STEPS.length} onClick={() => { dispatch(settingsActions.set({ workspaceState: 'active' })); nav('/team/ENG/issues'); }}>{t('sys.onb.finish')}</Button>;
  return <Checklist title={t('sys.onb.title')} items={items} progressLabel={t('sys.onb.progress', { done: done.length, total: STEPS.length })} footer={finish} />;
}
