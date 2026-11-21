import { SettingsLayout } from '../../ui-kit/SettingsNav/index.jsx';
import './styles.css';

const GROUPS = [
  { id: 'me', labelKey: 'prefs.group', items: [['preferences', '/preferences', 'prefs.general'], ['preferences-notifications', '/preferences/notifications', 'prefs.notifications'], ['preferences-code', '/preferences/code-reviews', 'prefs.code'], ['preferences-shortcuts', '/preferences/shortcuts', 'prefs.shortcuts'], ['preferences-account', '/preferences/account', 'prefs.account']] },
];
const CUSTOMER_ONLY = new Set(['preferences', 'preferences-notifications']);

/**
 * Personal preferences layout: left menu (reduced for customers) + content. Children are SectionCards.
 * @param {{active:string, t:(k:string)=>string, title:string, description?:string, reduced?:boolean, children:any}} props
 */
export function PreferencesPage({ active, t, title, description, reduced, children }) {
  const groups = GROUPS.map((g) => ({ id: g.id, label: t(g.labelKey), items: g.items.filter(([id]) => !reduced || CUSTOMER_ONLY.has(id)).map(([id, to, key]) => ({ id, label: t(key), href: `#${to}`, active: id === active })) }));
  return (
    <SettingsLayout groups={groups} navLabel={t('prefs.group')}>
      <div className="dq-prefs">
        <header><h1 className="dq-prefs__title">{title}</h1>{description && <p className="dq-prefs__desc">{description}</p>}</header>
        {children}
      </div>
    </SettingsLayout>
  );
}
