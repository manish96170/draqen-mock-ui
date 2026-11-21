import { mem } from '../data/store.js';
import { publish } from './server.js';

let k = 0;
/** "Someone else" acts: a notification, an edited issue and a new issue are written to the mock server and announced on the change log. */
export function simulateRemoteActivity() {
  const rows = mem.issues;
  if (!rows.length) return;
  const row = rows[Math.floor(Math.random() * rows.length)];
  const scope = row.teamId;
  const edited = { ...row, priority: ((row.priority ?? 0) + 1) % 5, updatedAt: new Date().toISOString() };
  Object.assign(row, edited);
  const created = { ...row, id: `iss-rt-${Date.now()}-${k++}`, title: 'Realtime demo issue', number: undefined, createdAt: new Date().toISOString() };
  mem.issues.push(created);
  const note = { id: `n-rt-${Date.now()}-${k}`, type: 'mention', issueId: row.id, actorId: mem.members[0]?.id, read: false, createdAt: new Date().toISOString() };
  mem.notifications.unshift(note);
  publish({ channel: 'issue', scope, payload: edited });
  publish({ channel: 'list', scope, payload: created });
  publish({ channel: 'inbox', scope: 'ws', payload: note });
}
