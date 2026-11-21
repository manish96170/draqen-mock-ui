export const EVENTS = ['assigned', 'mention', 'comment', 'status', 'sla', 'digest'];
export const CHANNELS = ['inbox', 'email', 'slack', 'teams', 'push'];
export const cellKey = (ev, ch) => `${ev}:${ch}`;
/** Cells fixed by a workspace admin (shown as managed and not editable). */
export const LOCKED = new Set(['sla:inbox', 'sla:email', 'mention:inbox']);
