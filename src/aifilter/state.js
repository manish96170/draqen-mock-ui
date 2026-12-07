/** States of the AI filter box (F31 section 10): idle, loading, proposed, unresolved, empty, error. Unavailable, over budget and offline are derived by `unavailableReason`. */
export const INITIAL = { status: 'idle', result: null, error: null };

export function reduce(s, a) {
  switch (a.type) {
    case 'start': return { status: 'loading', result: null, error: null };
    case 'cancel': return s.status === 'loading' ? INITIAL : s;
    case 'done': return s.status !== 'loading' ? s : { status: a.result.kind, result: a.result, error: null };
    case 'fail': return s.status !== 'loading' ? s : { status: 'error', result: null, error: a.error };
    case 'discard': return INITIAL;
    default: return s;
  }
}

/** Why the box cannot be used right now, or null. Hidden cases (no permission, plan, setting or provider) are decided by `aiFilterVisible`. */
export const unavailableReason = ({ offline, overBudget }) => (offline ? 'Needs a connection' : overBudget ? 'The AI filter is paused until the next period (token budget used)' : null);

/** The box exists only with ai.use, entitlement `ai`, the host setting and a configured provider (RULE-6: no provider means no box). */
export const aiFilterVisible = ({ canUse, entitled, host }) => !!canUse && !!entitled && host.aiFilterSetting !== false && host.aiProvider !== false;
