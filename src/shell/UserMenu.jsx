import { useDispatch, useSelector } from 'react-redux';
import { settingsActions } from '../store/index.js';
import { personaById } from '../personas/index.js';
import { useNavigate } from '../router/index.jsx';
import { useT } from '../i18n/index.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { LazyMenu } from './LazyMenu.jsx';
import { Avatar } from '../ui-kit/Avatar/index.jsx';
import { hostSignOut, userMenuItems } from './hostConfig.js';

/** Bottom-of-sidebar user menu (docs/ui/shell.md): profile, preferences, theme, language, sign out via the host. */
export function UserMenu({ rail }) {
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const dispatch = useDispatch();
  const settings = useSelector((s) => s.settings);
  const persona = personaById(settings.persona);
  const set = (p) => dispatch(settingsActions.set(p));
  const items = userMenuItems({
    t, go: nav, staff: persona.kind === 'staff', theme: settings.theme, lang: settings.lang, onTheme: () => set({ theme: settings.theme === 'dark' ? 'light' : 'dark' }), onLang: (lang) => set({ lang }),
    onSignOut: () => { hostSignOut(); toast.push({ title: t('wsmenu.signed_out') }); },
  });
  const trigger = (props) => (
    <button type="button" className="dq-sb__userbtn" aria-haspopup="menu" title={rail ? persona.label : undefined} {...props}>
      <Avatar name={persona.label} size={20} />{!rail && <span className="dq-sb__wsname">{persona.label}</span>}
      <span className="dq-sr-only">{t('usermenu.label', { name: persona.label })}</span>
    </button>
  );
  return <LazyMenu label={t('usermenu.label', { name: persona.label })} trigger={trigger} items={items} placement="top-start" />;
}
