import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { Reviewers } from '../../ui-kit/PullRequestCard/index.jsx';
import { RiskScore } from '../../ui-kit/RiskScore/index.jsx';
import { SizeChip, SizeCounts } from '../../ui-kit/SizeChip/index.jsx';
import { ChecksList } from '../../ui-kit/ChecksList/index.jsx';
import { ProviderLabels } from '../../ui-kit/ProviderLabels/index.jsx';
import { PreviewLinks } from '../../ui-kit/PreviewLinks/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { TEAM_MAX } from '../../store/reviewQueries.js';
import { SEEDS } from '../../data/seeds/index.js';

function TeamRequest({ team }) {
  const small = team.members <= TEAM_MAX;
  return <Chip icon="users" title={small ? 'Small team: each member gets a request' : `Teams above ${TEAM_MAX} people only appear here: no notification, not in To review`}>Team {team.team} ({team.members}){small ? '' : ' · not in To review'}</Chip>;
}

export function ReviewSidebar({ pr, people, issue, rv, terms }) {
  const r = pr.risk;
  return (
    <Stack dir="col" gap="4" align="stretch">
      {issue && <PropertyRow label="Issue"><a href={`#/issue/${issue.key}`}>{issue.key} {issue.title}</a></PropertyRow>}
      <PropertyRow label="Reviewers"><Stack dir="col" gap="2" align="start"><Reviewers reviewers={pr.reviewers} people={people} />{!pr.reviewers.length && !pr.teamRequest && 'None'}{pr.teamRequest && <TeamRequest team={pr.teamRequest} />}</Stack></PropertyRow>
      <PropertyRow label="Checks"><ChecksList compact checks={pr.checks} /></PropertyRow>
      <PropertyRow label="Size"><Stack dir="col" gap="2" align="start"><SizeChip size={pr.size} /><SizeCounts size={pr.size} files={pr.diff.files} /></Stack></PropertyRow>
      <PropertyRow label="Risk"><RiskScore compact score={r.score} level={r.level} /></PropertyRow>
      <SectionCard title="Risk areas"><RiskScore score={r.score} level={r.level} areas={r.areas} reporter={r.reporter} updatedAt={r.updatedAt} stale={r.stale} staleSha={r.staleSha} /></SectionCard>
      <PropertyRow label="Labels"><ProviderLabels labels={pr.labels} available={SEEDS.reviews.labels} onChange={(l) => rv.setLabels(pr.id, l)} readOnly={!rv.can.write}
        unsupported={pr.provider === 'bitbucket' ? `${terms.name} does not support labels on pull requests (unsupported_by_provider).` : undefined} /></PropertyRow>
      {pr.previews.length > 0 && <PropertyRow label="Preview"><PreviewLinks links={pr.previews} /></PropertyRow>}
      <PropertyRow label="Branch"><Chip icon="code" title={pr.head}>{pr.head}</Chip></PropertyRow>
      <PropertyRow label="Target"><Chip icon="code">{pr.base}</Chip></PropertyRow>
    </Stack>
  );
}
