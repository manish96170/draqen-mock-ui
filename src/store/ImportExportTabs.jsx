import { Tabs } from '../ui-kit/Tabs/index.jsx';
import { useNavigate } from '../router/index.jsx';

/** "Import & export" is one settings entry with two tabs; each tab is its own route. */
export function ImportExportTabs({ active }) {
  const nav = useNavigate();
  return <Tabs label="Import & export" value={active} onChange={(id) => nav(id === 'import' ? '/admin/import' : '/admin/export')} tabs={[{ id: 'import', label: 'Import' }, { id: 'export', label: 'Export' }]} />;
}
