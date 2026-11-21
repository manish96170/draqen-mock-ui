import { useCallback } from 'react';
import { useLayerRoot } from './layers.jsx';
import { useKitLabels } from './labels.jsx';

const HIDE = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

/** Replace `{name}` placeholders. */
export const fill = (text, vars = {}) => String(text).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

/**
 * Polite live-region announcement (one region per host). The text is cleared first and set ~500 ms later so a moved
 * item that re-takes focus does not swallow the message in VoiceOver (guide drag-and-drop).
 */
export function announce(message, host) {
  const parent = host || document.body;
  let region = parent.querySelector(':scope > [data-dq-live]');
  if (!region) {
    region = document.createElement('div');
    region.setAttribute('data-dq-live', '');
    region.setAttribute('role', 'status');
    region.style.cssText = HIDE;
    parent.appendChild(region);
  }
  clearTimeout(region.dqTimer);
  region.textContent = '';
  region.dqTimer = setTimeout(() => { region.textContent = message; }, 500);
}

/** `say(labelKey, vars)` announces a translated kit label inside the app root (Shadow DOM safe). */
export function useAnnounce() {
  const root = useLayerRoot();
  const L = useKitLabels();
  return useCallback((key, vars) => announce(fill(L[key] ?? key, vars), root), [root, L]);
}
