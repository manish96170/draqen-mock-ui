import { PAGES } from '../pages/index.js';

/** Linear-style settings groups (docs/ui/shell.md "Settings shell"). */
export const SETTINGS_GROUPS = ['personal', 'issues', 'projects', 'features', 'integrations', 'administration', 'teams'];

/**
 * Items per group. `page` = an existing mock page id (inventory); `planned` = planned in the docs, no mock page yet
 * (`doc` is the spec, `later` marks "after first release"). `alias` shares the page of another entry (never marked active).
 */
export const SETTINGS_NAV = {
  personal: [
    { id: 'preferences', label: 'Preferences', page: 'preferences' }, { id: 'preferences-shortcuts', label: 'Shortcuts', page: 'preferences-shortcuts' },
    { id: 'preferences-account', label: 'Profile, security and access', page: 'preferences-account' },
    { id: 'preferences-notifications', label: 'Notifications', page: 'preferences-notifications' },
    { id: 'preferences-code', label: 'Code and reviews', page: 'preferences-code' },
    { id: 'connected-accounts', label: 'Connected accounts', page: 'preferences-code', alias: true },
    { id: 'agent-personalization', label: 'Agent personalization', planned: { doc: 'features/F18-rules-engine.md', later: true } },
  ],
  issues: [
    { id: 'admin-labels-components-versions', label: 'Labels, components, versions', page: 'admin-labels-components-versions' },
    { id: 'admin-issue-types', label: 'Issue types', page: 'admin-issue-types' }, { id: 'admin-fields', label: 'Fields', page: 'admin-fields' },
    { id: 'admin-workflows', label: 'Workflows', page: 'admin-workflows' }, { id: 'admin-sla', label: 'SLAs', page: 'admin-sla' },
    { id: 'issue-templates', label: 'Issue templates', planned: { doc: 'ui/admin-teams.md' } },
  ],
  projects: [
    { id: 'project-labels', label: 'Project labels', planned: { doc: 'ui/admin-workspace.md' } },
    { id: 'project-templates', label: 'Project templates', planned: { doc: 'ui/planning.md' } },
    { id: 'project-statuses', label: 'Project statuses', planned: { doc: 'ui/planning.md' } },
    { id: 'project-updates', label: 'Project updates', planned: { doc: 'ui/admin-workspace.md' } },
  ],
  features: [
    { id: 'ai-agents', label: 'AI and agents', planned: { doc: 'features/F18-rules-engine.md', later: true } },
    { id: 'admin-rules', label: 'Rules and gates', page: 'admin-rules' },
    { id: 'loops', label: 'Loops', planned: { doc: '09-automation-rules-and-loops.md', later: true } },
    { id: 'admin-customers', label: 'Customers and organisations', page: 'admin-customers' },
    { id: 'documents', label: 'Document templates', planned: { doc: 'ui/knowledge-docs.md' } },
    { id: 'releases', label: 'Releases', planned: { doc: 'ui/planning.md' } },
    { id: 'pulse', label: 'Pulse', planned: { doc: 'features/F17-notifications-realtime.md', later: true } },
    { id: 'asks', label: 'Asks (intake)', planned: { doc: 'ui/admin-integrations.md' } },
    { id: 'custom-emojis', label: 'Custom emojis', planned: { doc: 'features/F05-issue-detail-collaboration.md', later: true } },
  ],
  integrations: [
    { id: 'admin-integrations', label: 'All integrations', page: 'admin-integrations' }, { id: 'admin-repos', label: 'Repositories and code access', page: 'admin-repos' },
    { id: 'admin-webhooks', label: 'Webhooks', page: 'admin-webhooks' }, { id: 'admin-mcp', label: 'MCP server', page: 'admin-mcp' },
    { id: 'mcp-connectors', label: 'MCP connectors', planned: { doc: 'features/F28-sdks-cli-mcp-explorer.md', later: true } },
    { id: 'google-sheets', label: 'Google Sheets', planned: { doc: 'features/F21-import-sync-export.md', later: true } },
  ],
  administration: [
    { id: 'admin-workspace-general', label: 'Workspace', page: 'admin-workspace-general' }, { id: 'admin-branding', label: 'Branding', page: 'admin-branding' },
    { id: 'admin-blueprints', label: 'Blueprints', page: 'admin-blueprints' }, { id: 'admin-teams', label: 'Teams', page: 'admin-teams' },
    { id: 'admin-members', label: 'Members', page: 'admin-members' }, { id: 'admin-groups', label: 'Groups', page: 'admin-groups' },
    { id: 'admin-roles', label: 'Roles and permissions', page: 'admin-roles' }, { id: 'admin-access-tools', label: 'Access tools', page: 'admin-access-tools' },
    { id: 'admin-auth', label: 'Auth realms', page: 'admin-auth' }, { id: 'admin-security-policy', label: 'Security policy', page: 'admin-security-policy' },
    { id: 'admin-security-levels', label: 'Security levels', page: 'admin-security-levels' }, { id: 'admin-audit', label: 'Audit log', page: 'admin-audit' },
    { id: 'admin-retention', label: 'Retention', page: 'admin-retention' }, { id: 'admin-api-keys', label: 'API keys', page: 'admin-api-keys' },
    { id: 'admin-api-usage', label: 'API usage', page: 'admin-api-usage' }, { id: 'admin-oauth-apps', label: 'Applications (OAuth apps)', page: 'admin-oauth-apps' },
    { id: 'admin-billing', label: 'Plan, usage and limits', page: 'admin-billing' }, { id: 'admin-import', label: 'Import', page: 'admin-import' },
    { id: 'admin-export', label: 'Export', page: 'admin-export' }, { id: 'admin-sync', label: 'Sync connectors', page: 'admin-sync' },
    { id: 'admin-translation', label: 'Translation', page: 'admin-translation' },
  ],
};

/** Customer shell: only the two personal pages the reduced preferences spec allows. */
const CUSTOMER_PERSONAL = new Set(['preferences', 'preferences-notifications']);

const byId = () => Object.fromEntries(PAGES.map((p) => [p.id, p]));

/** Built admin and personal pages that no entry names land in Administration (so a new page is never unreachable). */
export function unmappedPages() {
  const named = new Set(Object.values(SETTINGS_NAV).flat().map((i) => i.page).filter(Boolean));
  return PAGES.filter((p) => p.Component && (p.area === 'Admin' || p.area === 'Personal') && !named.has(p.id));
}

/**
 * Groups for the side nav (`customer`: reduced to the two personal pages). `can`/`entitled`/`planFor` come from the capability context; teams are `{key, name}`.
 * @returns {{id:string,items:{id:string,label:string,path:string,page?:object,planned?:object,alias?:boolean,locked?:string}[]}[]}
 */
export function buildSettingsNav({ can, entitled, planFor, teams = [], customer = false }) {
  const pages = byId();
  const make = (i) => {
    if (i.page) {
      const p = pages[i.page];
      if (!p || !can(p.perm)) return null;
      return { ...i, path: p.path, locked: entitled(p.feature) ? undefined : planFor(p.feature) };
    }
    return { ...i, path: `/settings/planned/${i.id}` };
  };
  if (customer) return [{ id: 'personal', items: SETTINGS_NAV.personal.filter((i) => CUSTOMER_PERSONAL.has(i.id)).map(make) }];
  const extra = unmappedPages().map((p) => ({ id: p.id, label: p.title, page: p.id }));
  const groups = SETTINGS_GROUPS.filter((g) => g !== 'teams').map((g) => ({ id: g, items: [...SETTINGS_NAV[g], ...(g === 'administration' ? extra : [])].map(make).filter(Boolean) }));
  const teamItems = can('admin.settings') ? teams.map((x) => ({ id: `team-${x.key}`, label: x.name, path: `/admin/teams?team=${x.key}`, team: x.key })) : [];
  return [...groups, { id: 'teams', items: teamItems }].filter((g) => g.items.length);
}

/** Look up a planned entry (for the placeholder page). */
export const plannedEntry = (id) => Object.entries(SETTINGS_NAV).flatMap(([group, list]) => list.map((i) => ({ ...i, group }))).find((i) => i.id === id && i.planned);
