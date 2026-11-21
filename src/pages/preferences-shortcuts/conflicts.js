import { keysOf, reservedBy } from '../../keymap/shortcuts.js';

const overlaps = (a, b) => a.scope === 'global' || b.scope === 'global' || a.scope === b.scope;

/** First other binding whose scope overlaps and whose keys equal or are a chord-prefix of `keys`; falls back to a browser-reserved entry `{label, reserved:true}`. */
export function findConflict(s, keys, all) {
  const hit = all.find((o) => {
    const k = o.action === s.action ? null : keysOf(o);
    return k && overlaps(s, o) && (k === keys || k.startsWith(`${keys} `) || keys.startsWith(`${k} `));
  });
  if (hit) return hit;
  const by = reservedBy(keys.toLowerCase());
  return by ? { label: `a browser shortcut (${by})`, reserved: true } : undefined;
}
