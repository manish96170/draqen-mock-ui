import { IssueRow, GroupHeaderRow } from './index.jsx';
import { StatusIcon } from '../StatusIcon/index.jsx';
import { PriorityIcon } from '../PriorityIcon/index.jsx';
import { Avatar } from '../Avatar/index.jsx';

const issue = { id: '1', key: 'ENG-42', title: 'Checkout fails when coupon applied twice', dueDate: '2026-12-01', subDone: 1, subCount: 3, labels: [{ id: 'l', name: 'bug', color: '#E5484D' }] };
const row = (extra) => <div style={{ height: 32 }}><IssueRow issue={issue} priority={<PriorityIcon level={2} />} status={<StatusIcon category="started" />} assignee={<Avatar name="Ada L" />} updated="2d" {...extra} /></div>;
export const States = () => <div style={{ width: 800 }}><GroupHeaderRow title="In Progress" count={3} /><div style={{ height: 32 }}>{row().props.children}</div>{row({ selected: true })}{row({ active: true })}</div>;
