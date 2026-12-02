import { loadStore, mem } from '../data/store.js';
import { call } from './session.js';
import { issuesApi } from './issues.js';
import { commentsApi } from './comments.js';
import { labelsApi } from './labels.js';

export { session, setSession } from './session.js';
export { ApiError } from './errors.js';

/** In-memory API facade over the IndexedDB-backed store (no network). */
export const api = {
  issues: issuesApi,
  comments: commentsApi,
  labels: labelsApi,
  bootstrap: (scale, opts) => loadStore(scale, opts),
  list: (collection) => call(() => mem[collection] || []),
  worklogs: { forIssue: (id) => call(() => mem.worklogs.filter((w) => w.issueId === id)) },
  attachments: { forIssue: (id) => call(() => mem.attachments.filter((w) => w.issueId === id)) },
};
