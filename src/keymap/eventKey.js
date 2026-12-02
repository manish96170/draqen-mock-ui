const SYMBOL = { Period: '.', Comma: ',', Quote: "'" };
/** Normalise a KeyboardEvent to 'mod+shift+k' style. */
export function eventKey(e) {
  let k = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
  if (k === ' ' || e.code === 'Space') k = 'space'; // leader chord Mod+Shift+Space matches on code, not on the key value
  if (e.altKey && /^Key[A-Z]$/.test(e.code || '')) k = e.code.slice(3).toLowerCase(); // macOS Option+letter yields a symbol in e.key
  if (k === 'esc') k = 'escape';
  if ((e.metaKey || e.ctrlKey) && SYMBOL[e.code]) return [...(e.altKey ? ['mod', 'alt'] : ['mod']), ...(e.shiftKey ? ['shift'] : []), SYMBOL[e.code]].join('+'); // Mod+Shift+. reports '>' as key
  if (['control', 'shift', 'alt', 'meta'].includes(k)) return null;
  const mods = [];
  if (e.metaKey || e.ctrlKey) mods.push('mod');
  if (e.altKey) mods.push('alt');
  if (e.shiftKey && (k === 'space' || !(e.key.length === 1 && !/[a-z]/i.test(e.key)))) mods.push('shift');
  return [...mods, k].join('+');
}

export const isEditable = (el) => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
