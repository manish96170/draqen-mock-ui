import { NOW } from '../../data/prng.js';

export const SOURCES = ['email', 'form', 'slack', 'git', 'api', 'customer', 'manual'];
export const SOURCE_LABELS = { email: 'Email', form: 'Form', slack: 'Slack intake', git: 'Git', api: 'API', customer: 'Customer portal', manual: 'Manual' };
export const DECLINE_REASONS = [
  { id: 'duplicate', label: 'Already reported' }, { id: 'wontfix', label: 'Out of scope / won\u2019t do' }, { id: 'info', label: 'Not enough information' }, { id: 'invalid', label: 'Not a valid request' },
];
export const SNOOZES = [{ id: 'h1', label: '1 hour', ms: 3600000 }, { id: 'tom', label: 'Tomorrow 9:00', ms: 86400000 }, { id: 'wk', label: 'Next week', ms: 7 * 86400000 }];

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** Deterministic mock intake source for an issue. */
export const sourceOf = (issue) => SOURCES[hash(issue.id) % SOURCES.length];

/** Time-in-triage clock against a 48h triage SLA. */
export function triageSla(issue) {
  const left = 48 * 60 - Math.round((NOW - Date.parse(issue.createdAt)) / 60000);
  const h = Math.abs(Math.round(left / 60));
  return { state: left < 0 ? 'breached' : left < 360 ? 'warning' : 'ok', label: left < 0 ? `-${h}h` : `${h}h` };
}
