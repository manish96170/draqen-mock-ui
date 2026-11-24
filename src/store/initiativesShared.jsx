import { EmptyState } from '../ui-kit/EmptyState/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { useNavigate } from '../router/index.jsx';
import { usePlanning } from './planning.js';

export const STATUS_LABEL = { planned: 'Planned', started: 'Started', completed: 'Completed', canceled: 'Canceled' };
export const slugify = (n) => n.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Shown instead of the page while the workspace setting is off (the API would answer 404 feature_disabled). */
export function InitiativesOff() {
  const nav = useNavigate();
  return <EmptyState icon="flag" title="Initiatives are off" description="Initiatives are the optional level above projects. A workspace admin switches them on in Settings, Features, Initiatives."
    action={<Button onClick={() => nav('/admin/initiatives')}>Open the setting</Button>} />;
}

/** Ids of the projects the viewer may read (an initiative counts only these; no "N hidden"). */
export function useProjectsVisible() {
  const plan = usePlanning();
  return new Set(plan.projects.map((p) => p.id));
}
