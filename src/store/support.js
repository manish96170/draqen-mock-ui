import { useMemo, useSyncExternalStore } from 'react';
import { useSelector } from 'react-redux';
import { sel } from './selectors.js';
import { SEEDS } from '../data/seeds/index.js';
import { loadPersisted, savePersisted, onPersistentReset, maxIdSuffix } from './usePersistentState.js';

const S = SEEDS.support;
const NOW = Date.UTC(2026, 10, 16, 9, 0, 0);
const seed = () => ({ tk: {}, msgs: {}, customers: {}, canned: S.cannedResponses, macros: S.macros, requests: S.requests, merges: {} });
let state = loadPersisted('support', seed);
const subs = new Set();
const set = (next) => { state = { ...state, ...next }; savePersisted('support', state); subs.forEach((f) => f()); };
onPersistentReset(() => { state = seed(); subs.forEach((f) => f()); });
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const sub = (key, id, p) => set({ [key]: { ...state[key], [id]: { ...state[key][id], ...p } } });
const upsert = (key, row) => set({ [key]: state[key].some((x) => x.id === row.id) ? state[key].map((x) => (x.id === row.id ? { ...x, ...row } : x)) : [...state[key], row] });
let seq = maxIdSuffix(state, 1000);

export const supportActions = {
  patchTicket: (id, p) => sub('tk', id, p),
  claim: (id, memberId) => sub('tk', id, { assigneeId: memberId }),
  addMessage: (id, m) => set({ msgs: { ...state.msgs, [id]: [...(state.msgs[id] || []), { id: `lm-${++seq}`, at: new Date(NOW + seq * 1000).toISOString(), ...m }] } }),
  patchCustomer: (id, p) => sub('customers', id, p),
  saveCanned: (row) => upsert('canned', { id: `cr-${++seq}`, uses: 0, ...row }),
  removeCanned: (id) => set({ canned: state.canned.filter((x) => x.id !== id) }),
  saveMacro: (row) => upsert('macros', { id: `mc-${++seq}`, uses: 0, ...row }),
  removeMacro: (id) => set({ macros: state.macros.filter((x) => x.id !== id) }),
  addRequest: (r) => set({ requests: [{ id: `rq-${++seq}`, createdAt: new Date(NOW).toISOString(), ...r }, ...state.requests] }),
  merge(sourceId, targetId, by) {
    const prev = state.tk[sourceId];
    supportActions.patchTicket(sourceId, { mergedInto: targetId, status: 'resolved' });
    supportActions.addMessage(targetId, { kind: 'system', body: `Merged ${sourceId} into this ticket (duplicate)`, author: { id: by } });
    return () => set({ tk: { ...state.tk, [sourceId]: prev } });
  },
  runMacro(ticketId, macro, me) {
    const reply = state.canned.find((c) => c.id === macro.replyId);
    if (reply) supportActions.addMessage(ticketId, { kind: 'agent', author: { id: me.id, name: me.name }, body: `<p>${reply.body}</p>` });
    supportActions.patchTicket(ticketId, { status: macro.status, ...(macro.assigneeId ? { assigneeId: macro.assigneeId } : {}) });
    upsert('macros', { id: macro.id, uses: macro.uses + 1 });
  },
};

export const useSupport = () => useSyncExternalStore(subscribe, () => state);

/** Seeded conversation for a ticket + messages added this session. */
export function conversationOf(tk, contact, agent, extra = []) {
  const at = (h) => new Date(NOW - h * 3600000).toISOString();
  const c = { id: contact.id, name: contact.name };
  const a = { id: agent?.id || 'm-7', name: agent?.name || 'Support' };
  const out = [{ id: `${tk.id}-1`, kind: 'customer', author: c, channel: tk.channel, at: at(30), body: `<p>${tk.subject}</p><p>This started yesterday and blocks our team. Can you take a look?</p>` }];
  if (tk.status !== 'new') out.push({ id: `${tk.id}-s`, kind: 'system', at: at(29), body: `Assigned to ${a.name}` },
    { id: `${tk.id}-2`, kind: 'agent', author: a, at: at(28), body: '<p>Thanks for the report. I am checking this now and will come back shortly.</p>' },
    { id: `${tk.id}-n`, kind: 'internal', author: a, at: at(27), body: '<p>Looks related to the cache layer; logged against the open engineering issue.</p>' });
  if (tk.status === 'open' || tk.status === 'resolved') out.push({ id: `${tk.id}-3`, kind: 'customer', author: c, channel: tk.channel, at: at(6), body: '<p>Any update? We are still seeing the same behaviour.</p>' });
  if (tk.status === 'pending') out.push({ id: `${tk.id}-4`, kind: 'agent', author: a, at: at(5), body: '<p>Could you send the console logs? I will keep this open until then.</p>' });
  if (tk.status === 'resolved') out.push({ id: `${tk.id}-5`, kind: 'system', at: at(2), body: 'Status changed to Resolved' });
  return [...out, ...extra];
}

/** Redux tickets + session overlay, enriched with queue fields. */
export function useSupportTickets() {
  const base = useSelector(sel.tickets.selectAll);
  const { tk } = useSupport();
  return useMemo(() => { const seen = {}; return base.map((t, i) => {
    const m = { ...t, ...tk[t.id] };
    const k = (seen[t.customerId] = (seen[t.customerId] ?? -1) + 1);
    const left = m.sla?.minutesLeft ?? null;
    return { ...m, requesterId: `ct-${m.customerId.slice(2)}${k % 2 ? 'b' : 'a'}`, paused: m.status === 'pending',
      firstResponse: m.status === 'new' ? left : null, resolution: m.status === 'resolved' ? null : left, lastReplyAt: new Date(NOW - ((i * 7) % 50 + 1) * 3600000).toISOString() };
  }).filter((t) => !t.mergedInto); }, [base, tk]);
}
export const VIEWS = ['unassigned', 'mine', 'breaching', 'waiting', 'all'];
export const inView = (t, view, me) => ({
  all: () => true, unassigned: () => !t.assigneeId && t.status !== 'resolved', mine: () => t.assigneeId === me && t.status !== 'resolved',
  breaching: () => t.resolution != null && t.resolution < 90 && t.status !== 'pending', waiting: () => t.status === 'pending',
})[view]();
