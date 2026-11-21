import { SHORTCUTS, GROUPS } from '../../keymap/shortcuts.js';

const id = (s) => `shortcut.${s.action}.${s.keys}`;
const groups = {
  es: { Global: 'Global', Navigation: 'Navegación', List: 'Lista', Issue: 'Elemento', 'Support queue': 'Cola de soporte', 'Support composer': 'Redactor de soporte', 'Rule editor': 'Editor de reglas', 'Code review': 'Revisión de código' },
  fr: { Global: 'Global', Navigation: 'Navigation', List: 'Liste', Issue: 'Élément', 'Support queue': 'File de support', 'Support composer': 'Rédaction du support', 'Rule editor': 'Éditeur de règles', 'Code review': 'Revue de code' },
};
const grp = (lang) => Object.fromEntries(GROUPS.map((g) => [`shortcut.group.${g}`, groups[lang]?.[g] || g]));

/** Help-dialog labels are generated from the binding table so docs, help and translations share one source. */
export default {
  en: { 'help.search': 'Search shortcuts', 'help.single_off': 'Single-key shortcuts are turned off in Preferences. Every action is still in the command menu (Mod+K).', 'help.conflict_note': 'A warning mark means a browser reserves these keys; use the command menu entry or the button instead.', 'help.reserved': 'Reserved by: {by}. Use the command menu or the button.', ...Object.fromEntries(SHORTCUTS.map((s) => [id(s), s.label])), ...grp('en') },
  es: grp('es'),
  fr: grp('fr'),
};
