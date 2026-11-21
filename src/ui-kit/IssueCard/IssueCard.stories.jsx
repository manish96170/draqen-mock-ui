import { IssueCard } from './index.jsx';
import { PriorityIcon } from '../PriorityIcon/index.jsx';
import { Avatar } from '../Avatar/index.jsx';

const issue = { id: '1', key: 'ENG-7', title: 'Export CSV hangs on large workspaces with many custom fields', labels: [{ id: 'l', name: 'perf', color: '#F76B15' }] };
export const States = () => <div style={{ width: 260, display: 'grid', gap: 8 }}><IssueCard issue={issue} priority={<PriorityIcon level={1} />} assignee={<Avatar name="Grace H" />} /><IssueCard selected issue={issue} priority={<PriorityIcon level={3} />} /></div>;
