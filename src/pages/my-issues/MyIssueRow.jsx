import { IssueRow } from '../../ui-kit/IssueRow/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { ago } from '../../store/timeAgo.js';

/** Read-only issue row (status / priority / assignee glyphs); editing happens in the issue page. */
export function MyIssueRow({ issue, status, who, labels, active, onOpen }) {
  const view = { ...issue, labels: (issue.labelIds || []).map((l) => labels[l]).filter(Boolean) };
  return (
    <IssueRow issue={view} active={active} onOpen={onOpen} updated={ago(issue.updatedAt)}
      priority={<PriorityIcon level={issue.priority} />} status={<StatusIcon category={status?.category} color={status?.color} />} assignee={<Avatar id={who?.id} name={who?.name} size={16} />} />
  );
}
