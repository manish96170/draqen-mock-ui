import { useEffect } from 'react';

/** While `open`, remember the focused element (Shadow DOM aware) and restore it when the layer closes or unmounts. */
export function useReturnFocus(open, layerRoot) {
  useEffect(() => {
    if (!open) return undefined;
    const scope = layerRoot?.getRootNode?.() || document;
    const prev = scope.activeElement && scope.activeElement !== document.body ? scope.activeElement : null;
    return () => { requestAnimationFrame(() => { if (prev?.isConnected) prev.focus?.({ preventScroll: true }); }); };
  }, [open, layerRoot]);
}
