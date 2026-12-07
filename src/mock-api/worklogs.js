import { mem, persist } from '../data/store.js';
import { call, guard, session } from './session.js';
import { ApiError } from './errors.js';

let seq = 0;
const MAX_SECONDS = 604800;
const minutesOf = (seconds) => Math.max(1, Math.round(seconds / 60));

/**
 * Worklog writes (F05 L1 shape plus the L2 origin fields). `create` is the ONE write path: the manual "Log time" dialog and a timer stop both call it.
 * `input` = { issueId, seconds, startedAt (ms), startedOn, description, billable, originSource: 'manual' | 'timer', timerId }.
 */
export const worklogsApi = {
  forIssue: (id) => call(() => mem.worklogs.filter((w) => w.issueId === id)),
  mine: () => call(() => { const me = guard('worklog.create').memberId; return mem.worklogs.filter((w) => w.memberId === me); }),
  create: (input) => call(() => {
    const p = guard('worklog.create');
    if (!mem.issues.some((i) => i.id === input.issueId)) throw new ApiError('not_found', 'Issue not found');
    if (!(input.seconds >= 1 && input.seconds <= MAX_SECONDS)) throw new ApiError('validation_failed', 'Seconds must be between 1 and 604,800');
    const row = {
      id: `wl-${Date.now().toString(36)}-${++seq}`, issueId: input.issueId, memberId: p.memberId, seconds: input.seconds, minutes: minutesOf(input.seconds),
      at: new Date(input.startedAt ?? Date.now()).toISOString(), startedOn: input.startedOn || new Date(input.startedAt ?? Date.now()).toISOString().slice(0, 10),
      description: input.description || '', billable: input.billable !== false, origin: 'native', originSource: input.originSource || 'manual', timerId: input.timerId || null, pendingSync: !!session.offline,
    };
    mem.worklogs.push(row); persist('worklogs', row);
    return row;
  }),
  update: (id, patch) => call(() => {
    guard('worklog.create');
    const row = mem.worklogs.find((w) => w.id === id);
    if (!row) throw new ApiError('not_found', 'Worklog not found');
    Object.assign(row, patch, patch.seconds ? { minutes: minutesOf(patch.seconds) } : {});
    persist('worklogs', row);
    return row;
  }),
  markSynced: (ids) => call(() => { for (const w of mem.worklogs) if (ids.includes(w.id) && w.pendingSync) { w.pendingSync = false; persist('worklogs', w); } return true; }),
};
