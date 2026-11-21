import { SettingsPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Integrations', label: 'MCP server', order: 50, perm: 'admin.settings' };

export default function AdminMcpPage() {
  const m = SEEDS.integrations.mcp;
  const [on, setOn] = usePersistentState('admin-mcp.on', m.enabled);
  const [dcr, setDcr] = usePersistentState('admin-mcp.dcr', m.dcr);
  const [tools, setTools] = usePersistentState('admin-mcp.tools', m.tools);
  const tone = { ok: 'success', denied: 'danger' };
  return (
    <SettingsPage title="MCP server" description="Lets AI clients use Draqen with OAuth or an API key."
      sections={[
        { id: 'server', title: 'Server', content: (
          <Stack dir="col" gap="4" align="stretch"><Switch label="Enable MCP server" checked={on} onChange={setOn} /><CodeBlock label="Endpoint" code={m.url} />
            <Switch label="Dynamic Client Registration" checked={dcr} onChange={setDcr} />
            {dcr && <Banner tone="warning">New clients wait for admin approval.</Banner>}</Stack>) },
        { id: 'tools', title: 'Tool allow-list', description: 'Per scope. Disabled tools are hidden from clients.', content: (
          <Stack dir="col" height="260px" align="stretch"><DataTable label="Tools" rows={tools} rowHeight={36} columns={[
            { id: 'id', header: 'Tool', width: 200 }, { id: 'scope', header: 'Scope', width: 100, render: (r) => <Chip>{r.scope}</Chip> },
            { id: 'allowed', header: 'Allowed', width: 110, render: (r) => <Switch checked={r.allowed} onChange={(v) => setTools((l) => l.map((t) => (t.id === r.id ? { ...t, allowed: v } : t)))} /> }]} /></Stack>) },
        { id: 'usage', title: 'Usage log', content: (
          <Stack dir="col" height="150px" align="stretch"><DataTable label="MCP usage" rows={m.log} rowHeight={36} columns={[
            { id: 'at', header: 'Time', width: 150 }, { id: 'client', header: 'Client', width: 150 }, { id: 'tool', header: 'Tool', width: 160 },
            { id: 'result', header: 'Result', width: 100, render: (r) => <Chip tone={tone[r.result]} icon={r.result === 'ok' ? 'check' : 'x'}>{r.result}</Chip> }]} /></Stack>) },
      ]} />
  );
}
