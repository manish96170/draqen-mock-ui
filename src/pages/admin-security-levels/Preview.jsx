import { useSelector } from 'react-redux';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SecurityLevelChip } from '../../ui-kit/SecurityLevelChip/index.jsx';
import { sel } from '../../store/selectors.js';

/** "Who can see this level": resolves static subjects against workspace members; admins see all when the policy says so. */
export function Preview({ level, members, adminsSeeAll }) {
  const all = useSelector(sel.members.selectAll);
  const hit = (m) => members.some((x) => (x.type === 'user' && x.value === m.name) || (x.type === 'role' && x.value === m.role))
    || (adminsSeeAll && ['Admin', 'Owner'].includes(m.role));
  const who = all.filter(hit);
  const dyn = members.filter((x) => x.type === 'dynamic').length;
  return (
    <SectionCard title="Who can see this level" description="Live preview from the current members and workspace policy." actions={<SecurityLevelChip name={level.name} color={level.color} />}>
      <Stack dir="col" align="stretch" gap="5">
        <Stack wrap>{who.map((m) => <Chip key={m.id}><Avatar name={m.name} id={m.id} size={16} /> {m.name}</Chip>)}{who.length === 0 && <span>Nobody by name or role.</span>}</Stack>
        {dyn > 0 && <Banner tone="info">{dyn} dynamic subject(s) also apply per issue (for example the reporter), so the viewer set differs for each issue.</Banner>}
        <Banner tone={adminsSeeAll ? 'info' : 'warning'}>{adminsSeeAll ? 'Owners and Admins see every level for audit (security.admins_see_all).' : 'Only Owners override. Admins need membership.'}</Banner>
      </Stack>
    </SectionCard>
  );
}
