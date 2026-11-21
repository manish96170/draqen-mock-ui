import { PermissionGate } from './index.jsx';
import { Button } from '../Button/index.jsx';
import { CapabilityContext } from '../_core/layers.jsx';

const caps = (ok) => ({ can: () => ok, entitled: () => true });
export const Modes = () => (
  <CapabilityContext.Provider value={caps(false)}>
    <PermissionGate perm="x" fallback={<em>hidden fallback</em>}><Button>Hidden</Button></PermissionGate>
    <PermissionGate perm="x" mode="disable"><Button>Disabled look</Button></PermissionGate>
  </CapabilityContext.Provider>
);
