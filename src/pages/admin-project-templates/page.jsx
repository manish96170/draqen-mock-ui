import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useStructure, nextId } from '../../store/structure.js';

export const settings = { group: 'Projects', label: 'Project templates', order: 30, feature: 'projects_adv', perm: 'admin.settings' };

export default function AdminProjectTemplatesPage() {
  const { s, patch } = useStructure();
  const rows = s.projectTemplates;
  const put = (list) => patch({ projectTemplates: list });
  const create = () => put([...rows, { id: nextId('pt', rows), name: `New project template ${rows.length + 1}`, scope: 'workspace', builtin: false, milestones: 0, issues: 0, reminder: false, isDefault: false, updated: '2026-11-24' }]);
  return (
    <ListPage title="Project templates" subtitle={<span className="dq-tabular">{rows.length}</span>} actions={<Button variant="primary" icon="plus" onClick={create}>New template</Button>}
      banner={<Banner tone="info">A project template is prefilled content: milestones, issues, labels, role defaults, documents. The built-in Feature project and Bug bash are read-only. A status is chosen by name and resolved when the template is applied.</Banner>}>
      <DataTable autoHeight label="Project templates" rows={rows} rowHeight={44} columns={[
        { id: 'name', header: 'Name', width: 240, render: (r) => <span>{r.name}{r.builtin && <Chip icon="lock">Built-in</Chip>}</span> },
        { id: 'scope', header: 'Scope', width: 130, render: (r) => (r.scope === 'team' ? `Team ${r.team}` : 'Workspace') },
        { id: 'milestones', header: 'Milestones', width: 100 }, { id: 'issues', header: 'Issues', width: 80 },
        { id: 'reminder', header: 'Update reminder', width: 150, render: (r) => <Switch label="" aria-label={`Update reminder for ${r.name}`} disabled={r.builtin} checked={r.reminder} onChange={(v) => put(rows.map((x) => (x.id === r.id ? { ...x, reminder: v } : x)))} /> },
        { id: 'isDefault', header: 'Default', width: 100, render: (r) => (r.isDefault ? <Chip tone="accent">Default</Chip> : '—') },
        { id: 'act', header: '', width: 240, render: (r) => <Stack gap="2"><Button size="sm" disabled={r.isDefault} onClick={() => put(rows.map((x) => ({ ...x, isDefault: x.id === r.id ? true : x.scope === r.scope ? false : x.isDefault })))}>Set as default</Button>
          <Button size="sm" variant="danger" disabled={r.builtin} onClick={() => put(rows.filter((x) => x.id !== r.id))}>Delete</Button></Stack> },
      ]} />
    </ListPage>
  );
}
