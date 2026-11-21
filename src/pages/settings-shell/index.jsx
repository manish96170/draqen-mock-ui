import { useEffect, useMemo, useState } from 'react';
import { SettingsLayout } from '../../ui-kit/SettingsNav/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useRouter } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { GROUPS, settingsEntries, loadDeclared } from './registry.js';

/** Settings layout shared by every admin page: left menu grouped, filtered by permission, locked by plan, searchable. */
export function SettingsShell({ children }) {
  const t = useT();
  const { path } = useRouter();
  const { can, entitled, planFor } = useCapabilities();
  const [query, setQuery] = useState('');
  const [meta, setMeta] = useState({});
  useEffect(() => { loadDeclared().then(setMeta); }, []);
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = settingsEntries(meta).filter((e) => can(e.perm) && (!q || e.label.toLowerCase().includes(q)));
    return GROUPS.map((g) => ({
      id: g, label: t(`admin.group.${g}`),
      items: items.filter((e) => e.group === g).sort((a, b) => a.order - b.order).map((e) => ({
        id: e.id, label: e.label, href: `#${e.path}`, active: path === e.path || path.startsWith(`${e.path}/`),
        lock: entitled(e.feature) ? undefined : t('admin.menu.lock', { plan: planFor(e.feature) }),
      })),
    })).filter((g) => g.items.length);
  }, [query, meta, can, entitled, planFor, path, t]);
  return (
    <SettingsLayout groups={groups} query={query} onQuery={setQuery} navLabel={t('admin.menu.title')} heading={t('admin.menu.title')} searchLabel={t('admin.menu.search')} empty={t('admin.menu.empty')}>
      {children}
    </SettingsLayout>
  );
}
