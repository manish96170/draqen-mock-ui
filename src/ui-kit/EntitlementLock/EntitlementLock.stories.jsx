import { EntitlementLock } from './index.jsx';
import { CapabilityContext } from '../_core/layers.jsx';

export const Locked = () => (
  <CapabilityContext.Provider value={{ can: () => true, entitled: () => false, planFor: () => 'Enterprise' }}>
    <EntitlementLock feature="sso"><div>SSO settings</div></EntitlementLock>
    <EntitlementLock feature="sso" inline><span /></EntitlementLock>
  </CapabilityContext.Provider>
);
