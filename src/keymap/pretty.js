/** Display form of a binding string: 'mod+shift+d' -> 'Mod+Shift+D', 'y i' -> 'Y I'. */
const NAMES = { mod: 'Mod', shift: 'Shift', alt: 'Alt', arrowup: 'Up', arrowdown: 'Down', backspace: 'Backspace', delete: 'Del', enter: 'Enter', contextmenu: 'Menu', escape: 'Esc', space: 'Space' };
export const pretty = (k) => k.split(' ').map((c) => c.split('+').map((p) => NAMES[p] || (p.length === 1 ? p.toUpperCase() : p.toUpperCase())).join('+')).join(' ');
