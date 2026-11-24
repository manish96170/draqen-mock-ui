import { useSelector } from 'react-redux';
import { SettingsPage } from '../../templates/index.js';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { sel } from '../../store/selectors.js';
import { useStructure } from '../../store/structure.js';
import { epicsOn } from '../../store/hierarchy.js';

export const settings = { group: 'Features', label: 'Initiatives', order: 20, perm: 'admin.settings' };

const LEVELS = [['Initiative', 'Optional. Workspace level. Groups projects. Off by default.'], ['Project', 'Optional. Cross-team. Holds issues directly or through epics.'], ['Epic', 'Optional. An issue type that belongs to one team. Off by default per team.'],
  ['Issue', 'Belongs to one team.'], ['Sub-issue', 'Always has a parent issue in the same team.']].map(([id, text]) => ({ id, text }));

export default function AdminInitiativesPage() {
  const { s, setting } = useStructure();
  const teams = useSelector(sel.teams.selectAll);
  const toggleEpic = (key, on) => setting({ epicTeams: on ? [...new Set([...s.settings.epicTeams, key])] : s.settings.epicTeams.filter((k) => k !== key) });
  return (
    <SettingsPage title="Initiatives and work hierarchy" description="Every level above Issue is optional. A small team sees Project, Issue and Sub-issue." sections={[
      { id: 'initiatives', title: 'Initiatives', description: 'Setting planning.initiatives_enabled. When off: no sidebar entry, no picker on projects, no roadmap group, and the API answers 404 feature_disabled.',
        content: <Stack dir="col" align="stretch" gap="4">
          <SettingRow label="Enable initiatives" hint="Flat: one level, a project belongs to one initiative. No sub-initiatives."><Switch label="Initiatives" checked={!!s.settings.initiativesEnabled} onChange={(v) => setting({ initiativesEnabled: v })} /></SettingRow>
          {s.settings.initiativesEnabled && <Banner tone="success">Initiatives are on. Guests and customers never see them.</Banner>}
        </Stack> },
      { id: 'epics', title: 'Epics per team', description: 'The Epic is an issue type, switched on per team (team_issue_types). It belongs to one team and may link to one project.',
        content: <Stack dir="col" align="stretch" gap="3">{teams.map((t) => (
          <SettingRow key={t.id} label={t.name} hint={`Team ${t.key}`}><Switch label={`Epics for ${t.name}`} checked={epicsOn(t, s.settings)} onChange={(v) => toggleEpic(t.key, v)} /></SettingRow>))}</Stack> },
      { id: 'depth', title: 'Sub-issue depth', description: 'Setting issues.max_sub_issue_depth. The depth counts the epic: epic 0, issue 1, sub-issue 2. Lowering it never breaks existing data; it is checked on write.',
        content: <SettingRow label="Maximum depth" hint="Two is the simple choice"><Select aria-label="Maximum sub-issue depth" value={String(s.settings.maxSubIssueDepth)} onChange={(v) => setting({ maxSubIssueDepth: Number(v) })} options={[1, 2, 3, 4, 5, 6, 8, 10].map((n) => ({ id: String(n), label: String(n) }))} /></SettingRow> },
      { id: 'levels', title: 'The five levels', content: <SimpleTable label="Work hierarchy" rows={LEVELS} columns={[{ id: 'id', header: 'Level' }, { id: 'text', header: 'Rule' }]} /> },
      { id: 'guidance', title: 'Where do I put this?', content: <Banner tone="info">Cross-team work goes in a project. Team-specific work goes under an epic. An issue has at most one epic and one project; when it gets an epic and has no project, the epic's project is copied once, and after that the project is an ordinary field.</Banner> },
    ]} />
  );
}
