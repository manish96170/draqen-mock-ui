/** Identifier-list route (F07c RULE-8 to RULE-10): `#/issues/ENG-1,ENG-7,OPS-3`. Pure parsing and resolving; nothing here reveals which identifiers were left out. */
export const MAX_IDS = 100;

/** Splits typed or pasted text on commas and whitespace; empty parts are dropped. */
export const splitIds = (text) => String(text ?? '').split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);

const canon = (s) => (/^iss-\d+$/i.test(s) ? s.toLowerCase() : s.toUpperCase());

/**
 * Route segment to a plan: `single` (no comma, goes to the ordinary issue page), `tooMany` (more than 100 after removing duplicates) or the de-duplicated `ids` in input order.
 * Precedence rule: a segment containing a comma is always a list, even with one identifier ("ENG-1,").
 */
export function parseSegment(segment) {
  const raw = String(segment ?? '');
  const ids = [...new Set(splitIds(raw).map(canon))];
  if (!raw.includes(',') && ids.length === 1) return { single: ids[0], ids };
  if (ids.length > MAX_IDS) return { tooMany: true, count: ids.length, ids: [] };
  return { ids };
}

/** Route for typed text: one identifier opens the issue, several open the list. `null` when nothing was typed. */
export function routeFor(text) {
  const ids = [...new Set(splitIds(text).map(canon))];
  if (!ids.length) return null;
  if (ids.length > MAX_IDS) return { error: 'too_many', count: ids.length };
  return { to: ids.length === 1 ? `/issue/${encodeURIComponent(ids[0])}` : `/issues/${ids.map(encodeURIComponent).join(',')}` };
}

/**
 * Resolves identifiers to issues in input order. Unknown and unreadable (missing, archived) identifiers are silently left out and never counted;
 * two identifiers of the same issue (key and id) give one row.
 */
export function resolveIds(ids, issues) {
  const byKey = new Map(issues.map((i) => [i.key, i])), byId = new Map(issues.map((i) => [i.id, i]));
  const seen = new Set(), out = [];
  for (const x of ids) {
    const i = byKey.get(x) || byId.get(x);
    if (i && !i.archivedAt && !seen.has(i.id)) { seen.add(i.id); out.push(i); }
  }
  return out;
}
