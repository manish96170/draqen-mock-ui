import { useCapabilities } from '../_core/layers.jsx';
import { useKitLabels } from '../_core/labels.jsx';

/** Hides (default), disables, or replaces content when the persona lacks `perm`. */
export function PermissionGate({ perm, mode = 'hide', fallback = null, deniedLabel, children }) {
  const L = useKitLabels();
  deniedLabel ??= L.no_permission;
  const { can } = useCapabilities();
  if (can(perm)) return children;
  if (mode === 'hide') return fallback;
  return <span className="dq-gated" aria-disabled="true" title={deniedLabel} inert>{children}</span>;
}
