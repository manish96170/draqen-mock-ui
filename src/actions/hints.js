import { SHORTCUTS } from '../keymap/shortcuts.js';
import { pretty } from '../keymap/pretty.js';

const mac = () => typeof navigator !== 'undefined' && /Mac/.test(navigator.platform);
/** Shortcut hint for an action id, generated from the binding table (so menus never drift from the keymap). Delete shows Mod+Delete outside macOS (spec 4.1). */
export function hintFor(action) {
  if (action === 'issue.delete') return mac() ? 'Mod+Backspace' : 'Mod+Delete';
  const s = SHORTCUTS.find((x) => x.action === action && x.keys !== 'contextmenu' && !x.linear) || SHORTCUTS.find((x) => x.action === action && x.keys !== 'contextmenu');
  return s ? pretty(s.keys) : undefined;
}
