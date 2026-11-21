import { DashboardCanvas } from './DashboardCanvas.jsx';
import { useDashboardData } from './useDashboardData.js';

/** One dashboard rendered for TV mode (viewer's normal permissions: logged-in kiosk session). */
export function TvDashboard({ dash, global }) {
  const { results } = useDashboardData(dash.widgets, global, 0);
  return <DashboardCanvas widgets={dash.widgets} results={results} onDrill={() => {}} />;
}
