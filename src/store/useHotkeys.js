import { useEffect, useRef } from 'react';

/** Single-key page hotkeys: map like {'u': fn, 'shift+backspace': fn, 'alt+u': fn}. Ignored while typing in a field. */
export function useHotkeys(map) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    const h = (e) => {
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.metaKey || e.ctrlKey) return;
      const path = e.composedPath?.() || [];
      if (!path.some((n) => n.classList?.contains('dq-keymap'))) return; // host policy: never capture keys while focus is outside the app
      const el = path[0] || e.target;
      if (el?.closest?.('input,textarea,select,[contenteditable="true"],[role="dialog"],[role="menu"],[role="listbox"]:not(.dq-vl)')) return;
      const k = `${e.altKey ? 'alt+' : ''}${e.shiftKey ? 'shift+' : ''}${e.key.toLowerCase()}`;
      const fn = ref.current[k];
      if (fn) { e.preventDefault(); fn(e); }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);
}
