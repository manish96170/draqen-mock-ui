import { MEMBERS } from '../seed/people.js';

/** Per-user provider tokens (F29 8.4): status per provider and member. active | needs_reauth | none. */
const SPECIAL = { 'm-2': { github: 'needs_reauth' }, 'm-4': { github: 'none' }, 'm-5': { github: 'none', gitlab: 'none' } };
export const ACCOUNTS = Object.fromEntries(MEMBERS.map((m) => [m.id, { gitlab: 'active', github: 'active', bitbucket: 'none', ...SPECIAL[m.id] }]));
export const handleOf = (name, provider) => `${name.toLowerCase().replace(/[^a-z]+/g, '-')}${provider === 'gitlab' ? '' : '-dev'}`;
