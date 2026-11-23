import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { SettingsLayout } from '../../ui-kit/SettingsNav/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useRouter } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { buildSettingsNav } from '../../shell/settingsNav.js';

const isActive = (item, path, query) => {
  if (item.alias) return false;
  if (item.team) return path === '/admin/teams' && query?.team === item.team;
  return path === item.path || path.startsWith(`${item.path}/`);
};

/** One settings sidebar for every settings page: Personal, Issues, Projects, Features, Integrations, Administration, Your teams. */
export function SettingsShell({ children }) {
  const t = useT();
  const { path, query } = useRouter();
  const { can, entitled, planFor } = useCapabilities();
  const teams = useSelector(sel.teams.selectAll);
  const customer = personaById(useSelector((s) => s.settings.persona)).kind !== 'staff';
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return buildSettingsNav({ can, entitled, planFor, teams, customer }).map((g) => ({
      id: g.id, label: t(`settings.group.${g.id}`),
      items: g.items.filter((i) => !needle || i.label.toLowerCase().includes(needle)).map((i) => ({
        id: i.id, label: i.label, href: `#${i.path}`, active: isActive(i, path, query),
        lock: i.locked ? t('admin.menu.lock', { plan: i.locked }) : undefined,
        note: i.planned ? t(i.planned.later ? 'settings.planned.later' : 'settings.planned.badge') : undefined,
      })),
    })).filter((g) => g.items.length);
  }, [q, can, entitled, planFor, teams, customer, path, query, t]);
  return (
    <SettingsLayout groups={groups} query={q} onQuery={setQ} navLabel={t('admin.menu.title')} heading={t('admin.menu.title')} searchLabel={t('admin.menu.search')} empty={t('admin.menu.empty')}>
      {children}
    </SettingsLayout>
  );
}
