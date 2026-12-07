import { GroupTotal } from './index.jsx';

export default { title: 'GroupTotal', component: GroupTotal };
export const Count = () => <GroupTotal count={12} onToggle={() => {}} />;
export const Estimate = () => <GroupTotal count={12} est={31.5} unest={3} mode="estimate" onToggle={() => {}} />;
export const MixedScales = () => <GroupTotal count={12} state="disabled" reason="Teams in this view use different estimate scales" />;
export const NoEstimates = () => <GroupTotal count={12} state="hidden" />;
