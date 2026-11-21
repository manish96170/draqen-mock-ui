import { createContext, useContext } from 'react';

/** Element inside `.dq-root` where popovers/dialogs portal to (keeps Shadow DOM + tokens working). */
export const LayerContext = createContext(null);
export const useLayerRoot = () => useContext(LayerContext);

/** Capability bridge: the app supplies can()/entitled(); the kit stays store-free. */
export const CapabilityContext = createContext({ can: () => true, entitled: () => true, planFor: () => null });
export const useCapabilities = () => useContext(CapabilityContext);
