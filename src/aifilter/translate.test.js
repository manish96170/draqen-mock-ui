import { describe, it, expect } from 'vitest';
import { translate, clip, codePoints, MAX_CHARS } from './translate.js';

const o = (...l) => l.map(([id, label]) => ({ id, label }));
const vocab = [
  { id: 'status', label: 'Status', options: o(['s1', 'Todo'], ['s2', 'In Review'], ['s3', 'Done'], ['s4', 'Canceled'], ['s5', 'In Progress']) },
  { id: 'assignee', label: 'Assignee', options: o(['', 'Unassigned'], ['m-1', 'Ada Lovelace'], ['m-2', 'Grace Hopper']) },
  { id: 'priority', label: 'Priority', options: o(['0', 'No priority'], ['1', 'Urgent'], ['2', 'High'], ['3', 'Medium'], ['4', 'Low']) },
  { id: 'label', label: 'Label', multi: true, options: o(['l1', 'customer'], ['l2', 'security']) },
  { id: 'type', label: 'Type', options: o(['t1', 'Bug'], ['t2', 'Story']) },
  { id: 'creator', label: 'Creator', options: o(['m-1', 'Ada Lovelace']) },
  { id: 'project', label: 'Project', options: o(['p1', 'Checkout']) },
  { id: 'cycle', label: 'Cycle', options: o(['c1', 'Cycle 3']) },
  { id: 'release', label: 'Release', options: o(['r1', 'Release 4.2']) },
  { id: 'blocked_by', label: 'Blocked by', kind: 'relation', options: [] },
];
const ctx = { meId: 'm-1', currentCycleId: 'c1', statuses: [{ id: 's1', category: 'unstarted' }, { id: 's2', category: 'started' }, { id: 's3', category: 'completed' }, { id: 's4', category: 'canceled' }, { id: 's5', category: 'started' }] };
const run = (t) => translate(t, vocab, ctx);
const get = (r, f) => r.leaves.find((l) => l.field === f);

describe('mock filter translator (F31 interface)', () => {
  it('maps me, priorities and statuses', () => {
    const r = run('urgent or high issues assigned to me that are not done');
    expect(r.kind).toBe('proposed');
    expect(get(r, 'assignee')).toEqual({ field: 'assignee', op: 'in', value: ['m-1'] });
    expect(get(r, 'priority').value.sort()).toEqual(['1', '2']);
    expect(get(r, 'status')).toEqual({ field: 'status', op: 'nin', value: ['s3', 's4'] });
    expect(r.explanation).toMatch(/^Issues where /);
  });
  it('is deterministic', () => { expect(run('open bugs labelled security')).toEqual(run('open bugs labelled security')); });
  it('resolves types, labels, projects, releases, cycles and relations', () => {
    const r = run('blocked bugs for project checkout with label customer in release 4.2 and the current cycle');
    expect(get(r, 'type').value).toEqual(['t1']);
    expect(get(r, 'label').value).toEqual(['l1']);
    expect(get(r, 'project').value).toEqual(['p1']);
    expect(get(r, 'release').value).toEqual(['r1']);
    expect(get(r, 'cycle').value).toEqual(['c1']);
    expect(get(r, 'blocked_by')).toEqual({ field: 'blocked_by', op: 'some', value: [] });
    expect(r.unresolved).toEqual([]);
  });
  it('leaves unknown names unresolved instead of guessing', () => {
    const r = run('tagged payments assigned to Zed in project nope');
    expect(r.kind).toBe('unresolved');
    expect(r.unresolved.map((u) => u.text).sort()).toEqual(['nope', 'payments', 'zed']);
    expect(r.leaves).toEqual([]);
  });
  it('keeps what it understood next to the unresolved parts (dates have no field)', () => {
    const r = run('assigned to me due next week');
    expect(r.kind).toBe('unresolved');
    expect(get(r, 'assignee').value).toEqual(['m-1']);
    expect(r.unresolved[0].text).toBe('due next week');
  });
  it('finds members by first name', () => {
    expect(get(run('assigned to grace'), 'assignee').value).toEqual(['m-2']);
    expect(get(run('created by me'), 'creator').value).toEqual(['m-1']);
    expect(get(run('unassigned'), 'assignee').value).toEqual(['']);
  });
  it('reports "no filter found" for a sentence without filter intent', () => {
    const r = run('tell me a joke');
    expect(r).toMatchObject({ kind: 'empty', leaves: [], unresolved: [], explanation: '' });
  });
  it('uses status names and categories', () => {
    expect(get(run('in review'), 'status').value).toEqual(['s2']);
    expect(get(run('done'), 'status').value).toEqual(['s3']);
    expect(get(run('in progress'), 'status').value.sort()).toEqual(['s2', 's5']);
  });
  it('counts and clips the 500 character limit in code points after NFC', () => {
    expect(MAX_CHARS).toBe(500);
    expect(codePoints('e\u0301')).toBe(1);
    expect(codePoints('😀'.repeat(10))).toBe(10);
    expect(codePoints(clip('x'.repeat(600)))).toBe(500);
    expect(codePoints(clip('😀'.repeat(501)))).toBe(500);
  });
});
