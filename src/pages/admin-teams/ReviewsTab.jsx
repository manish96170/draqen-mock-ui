import { useSelector } from 'react-redux';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { sel } from '../../store/selectors.js';
import { useReviewModeConfig } from '../../store/useReviewMode.js';
import { MODES, MODE_LABEL } from '../../data/review/providers.js';

const INHERIT = { id: '', label: 'Inherit' };

function ModeRow({ label, hint, value, inherited, from, onChange, entitled }) {
  const options = [...(from ? [{ ...INHERIT, label: `Inherit (${MODE_LABEL[inherited]})` }] : []), ...MODES.map((m) => ({ id: m, label: MODE_LABEL[m] + (!entitled && (m === 'full' || m === 'full_ai') ? ' (plan)' : ''), disabled: !entitled && (m === 'full' || m === 'full_ai') }))];
  return (
    <SettingRow label={label} hint={hint} source={value ? 'overridden' : 'inherited'} from={from} onReset={value ? () => onChange('') : undefined}>
      <Select aria-label={label} value={value || ''} options={options} onChange={onChange} />
    </SettingRow>
  );
}

/** Per-team and per-project `reviews.mode` (off / list / full / full_ai) with value + source badge; full modes are plan-locked. */
export function ReviewsTab({ team }) {
  const { cfg, setWorkspace, setTeam, setProject } = useReviewModeConfig();
  const { entitled } = useCapabilities();
  const projects = useSelector(sel.projects.selectAll).filter((p) => p.teamIds.includes(team.id));
  const full = entitled('reviews_full');
  const teamMode = cfg.teams[team.id] || '';
  const effective = teamMode || cfg.workspace;
  return (
    <SectionCard title="Reviews" description="How much of a pull / merge request Draqen shows. Off hides it; List shows status only; Full reads the diff with each user's own provider token; Full + AI adds the guide.">
      {!full && <EntitlementLock feature="reviews_full" />}
      <ModeRow label="Workspace default" value={cfg.workspace} entitled={full} onChange={(m) => m && setWorkspace(m)} />
      <ModeRow label={`${team.name} reviews.mode`} value={teamMode} inherited={cfg.workspace} from="Workspace" entitled={full} onChange={(m) => setTeam(team.id, m)} />
      {projects.map((p) => <ModeRow key={p.id} label={`Project: ${p.name}`} value={cfg.projects[p.id] || ''} inherited={effective} from="Team" entitled={full} onChange={(m) => setProject(p.id, m)} />)}
    </SectionCard>
  );
}
