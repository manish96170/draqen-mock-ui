import { personaById } from '../personas/index.js';
import { ApiError } from './errors.js';

/** Mutable "who is calling" state set by the app from Redux settings. */
export const session = { personaId: 'admin', latency: 30, failNext: false, offline: false };
export const setSession = (p) => Object.assign(session, p);

export const delay = () => new Promise((r) => setTimeout(r, Math.floor(Math.random() * (session.latency + 1))));

export function guard(perm) {
  const p = personaById(session.personaId);
  if (!p.perms.includes(perm)) throw new ApiError('forbidden', `Missing permission ${perm}`, { perm, persona: p.id });
  return p;
}

export async function call(fn) {
  await delay();
  if (session.failNext) { session.failNext = false; throw new ApiError('internal', 'Simulated server error'); }
  return fn();
}
