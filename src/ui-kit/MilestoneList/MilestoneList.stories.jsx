import { MilestoneList } from './index.jsx';

const ms = [{ id: 'a', name: 'Design sign-off', target: '2026-10-30', progress: 100 }, { id: 'b', name: 'Alpha', target: '2026-11-10', progress: 70 }, { id: 'c', name: 'Beta', target: '2026-12-20', progress: 20 }];
export const Default = () => <MilestoneList milestones={ms} today="2026-11-18" />;
export const Empty = () => <MilestoneList milestones={[]} today="2026-11-18" />;
