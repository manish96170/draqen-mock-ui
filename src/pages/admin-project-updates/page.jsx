import { SettingsPage } from '../../templates/index.js';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { useStructure } from '../../store/structure.js';

export const settings = { group: 'Projects', label: 'Project updates', order: 40, perm: 'admin.settings' };

const CADENCE = [['none', 'No expectation for updates'], ['weekly', 'Weekly'], ['biweekly', 'Every two weeks'], ['monthly', 'Monthly']].map(([id, label]) => ({ id, label }));
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d) => ({ id: d, label: d }));

export default function AdminProjectUpdatesPage() {
  const { s, patch } = useStructure();
  const u = s.updateSchedule;
  const set = (p) => patch({ updateSchedule: { ...u, ...p } });
  const channels = SEEDS.integrations.channels;
  return (
    <SettingsPage title="Project updates" description="One update schedule and one Slack route for project and initiative updates." sections={[
      { id: 'projects', title: 'Projects', description: 'Leads get a reminder when the cadence is on.', content: <>
        <SettingRow label="Update schedule"><Select aria-label="Project update schedule" value={u.projects} onChange={(v) => set({ projects: v })} options={CADENCE} /></SettingRow>
        {u.projects !== 'none' && <SettingRow label="Reminder day"><Select aria-label="Project reminder day" value={u.projectsDay} onChange={(v) => set({ projectsDay: v })} options={DAYS} /></SettingRow>}</> },
      { id: 'initiatives', title: 'Initiatives', description: s.settings.initiativesEnabled ? 'Owners get a reminder when the cadence is on.' : 'Initiatives are off. The schedule is kept for when you switch them on.', content: <>
        <SettingRow label="Update schedule"><Select aria-label="Initiative update schedule" value={u.initiatives} onChange={(v) => set({ initiatives: v })} options={CADENCE} /></SettingRow>
        {u.initiatives !== 'none' && <SettingRow label="Reminder day"><Select aria-label="Initiative reminder day" value={u.initiativesDay} onChange={(v) => set({ initiativesDay: v })} options={DAYS} /></SettingRow>}</> },
      { id: 'slack', title: 'Slack route', description: 'Updates are posted only when the item has at least one non-private team.', content: <>
        <SettingRow label="Post updates to"><Select aria-label="Slack channel route" value={u.slackRoute} onChange={(v) => set({ slackRoute: v })} options={[{ id: '', label: 'Do not post to Slack' }, ...channels.map((c) => ({ id: c, label: c })), ...(channels.includes(u.slackRoute) || !u.slackRoute ? [] : [{ id: u.slackRoute, label: u.slackRoute }])]} /></SettingRow>
        <Banner tone="info">The route is a channel route (channel_routes). Draqen never stores the Slack token in the browser.</Banner></> },
    ]} />
  );
}
