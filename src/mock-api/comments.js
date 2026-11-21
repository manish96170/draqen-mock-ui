import { mem, persist } from '../data/store.js';
import { personaById } from '../personas/index.js';
import { call, guard, session } from './session.js';

export const commentsApi = {
  list: (issueId) => call(() => {
    const customer = personaById(session.personaId).kind !== 'staff';
    return mem.comments.filter((c) => c.issueId === issueId && !(customer && c.internal)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }),
  add: ({ issueId, body, internal }) => call(() => {
    const p = guard('comment.create');
    if (internal) guard('comment.internal');
    const row = { id: `cm-${Date.now().toString(36)}`, issueId, authorId: p.memberId || p.contactId, internal: !!internal, body, createdAt: new Date().toISOString() };
    mem.comments.push(row); persist('comments', row);
    return row;
  }),
};
