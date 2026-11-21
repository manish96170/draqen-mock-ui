import { useCapabilities } from '../_core/layers.jsx';
import { Icon } from '../Icon/index.jsx';
import { Chip } from '../Chip/index.jsx';
import './styles.css';

/** Shows children when `feature` is in the plan; otherwise a lock card naming the required plan. */
export function EntitlementLock({ feature, plan, inline, children, upgrade }) {
  const { entitled, planFor } = useCapabilities();
  if (entitled(feature)) return children;
  const need = plan || planFor?.(feature) || 'Pro';
  if (inline) return <Chip tone="warning" icon="lock">{need}</Chip>;
  return (
    <div className="dq-lock" role="group" aria-label={`Requires ${need} plan`}>
      <Icon name="lock" size={20} />
      <div><strong>Available on {need}</strong><p>Upgrade the plan to use this feature.</p></div>
      {upgrade}
    </div>
  );
}
