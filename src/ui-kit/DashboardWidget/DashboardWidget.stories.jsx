import { DashboardWidget } from './index.jsx';

export const Default = () => <DashboardWidget title="Open by status">Body</DashboardWidget>;
export const HiddenCount = () => <DashboardWidget title="Open by status" hiddenCount={14} hiddenLabel="14 restricted issues you cannot see">Body</DashboardWidget>;
export const Loading = () => <DashboardWidget title="Loading" loading />;
export const Error = () => <DashboardWidget title="Failed" error="Widget timed out" />;
