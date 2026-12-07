/**
 * MOCK translator behind the interface of `POST /v1/filters/from-text` (F31 section 5): sentence in, `{leaves, unresolved, explanation, kind}` out.
 * It is a deterministic local rule set, not a model, and it never leaves the browser. A real call sends only field and option names (see DevNote).
 * `vocab` = the filter builder fields; `ctx` = { meId, statuses:[{id,name,category}], currentCycleId }.
 */
export const MAX_CHARS = 500;
export const WARN_AT = 450;
export const codePoints = (s) => [...String(s ?? '').normalize('NFC')].length;
export const clip = (s, max = MAX_CHARS) => [...String(s ?? '').normalize('NFC')].slice(0, max).join('');

const fold = (s) => String(s ?? '').normalize('NFC').toLocaleLowerCase();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const word = (p) => new RegExp(`(?<![\\p{L}\\p{N}])${p}(?![\\p{L}\\p{N}])`, 'u');
const PRIORITY_WORDS = [['no priority', '0'], ['urgent', '1'], ['high', '2'], ['medium', '3'], ['low', '4']];
const DATE_RULES = [/overdue/, /due (?:today|tomorrow|yesterday|(?:this|next|last) (?:week|month|quarter)|in \d+ days?)/, /(?:created|updated|opened) (?:today|yesterday|(?:this|last) (?:week|month)|in the last \d+ days?)/];

const NO_DATE = 'No date filter in the builder';

/** Run the rules over a sentence. Pure and deterministic: the same text and vocabulary always give the same result. */
export function translate(text, vocab, ctx = {}) {
  const field = (id) => vocab.find((f) => f.id === id);
  const opt = (id, v) => field(id)?.options.find((o) => o.id === v);
  const leaves = [], unresolved = [], notes = [];
  let t = ` ${fold(text).replace(/[,;:!?()"“”]|\.(?=\s|$)/g, ' ').replace(/\s+/g, ' ')} `;
  const take = (re) => { const m = re.exec(t); if (m) t = `${t.slice(0, m.index)} ${t.slice(m.index + m[0].length)}`; return m; };
  const push = (f, op, value, phrase) => { if (field(f) && value.length) { leaves.push({ field: f, op, value: [...new Set(value)] }); notes.push(`${field(f).label} ${op === 'nin' ? 'is not' : 'is'} ${value.map((v) => opt(f, v)?.label ?? v).join(', ')}`); } else if (!field(f)) unresolved.push({ text: phrase, reason: `No ${f} filter in the builder` }); };
  const rel = (f, phrase) => { if (field(f)) { leaves.push({ field: f, op: 'some', value: [] }); notes.push(`${field(f).label} has some`); } else unresolved.push({ text: phrase, reason: `No ${f} filter in the builder` }); };

  for (const re of DATE_RULES) { let m; while ((m = take(word(re.source)))) unresolved.push({ text: m[0].trim(), reason: NO_DATE }); }
  if (take(word('(?:created|reported|opened|filed) by me'))) push('creator', 'in', [ctx.meId], 'created by me');
  if (take(word('(?:assigned to (?:me|myself)|my (?:issues|tickets|work)|mine)'))) push('assignee', 'in', [ctx.meId], 'assigned to me');
  if (take(word('(?:unassigned|no assignee|without an assignee)'))) push('assignee', 'in', [''], 'unassigned');
  const who = take(word('assigned to ([\\p{L}\'-]+)(?: ([\\p{L}\'-]+))?'));
  if (who) {
    const people = field('assignee')?.options.filter((o) => o.id) || [];
    const hit = people.find((o) => fold(o.label) === `${who[1]} ${who[2]}`) || people.find((o) => fold(o.label).split(' ')[0] === who[1]);
    if (hit) push('assignee', 'in', [hit.id], who[0]); else unresolved.push({ text: who[1], reason: 'No member with that name' });
    if (hit && who[2] && fold(hit.label) !== `${who[1]} ${who[2]}`) t += ` ${who[2]} `;
  }
  const prio = PRIORITY_WORDS.filter(([w]) => take(word(esc(w) + '(?: priority)?'))).map(([, id]) => id);
  if (prio.length) push('priority', 'in', prio, 'priority');

  const sts = ctx.statuses || [];
  const cat = (...c) => sts.filter((s) => c.includes(s.category)).map((s) => s.id);
  const inIds = [];
  const notDone = take(word('(?:open|unresolved|not done|not completed|incomplete|unfinished)'));
  if (take(word('(?:done|completed|finished|closed|resolved)'))) inIds.push(...cat('completed'));
  if (take(word('(?:canceled|cancelled)'))) inIds.push(...cat('canceled'));
  if (take(word('(?:in progress|started|ongoing|active)'))) inIds.push(...cat('started'));
  if (take(word('backlog'))) inIds.push(...cat('backlog'));
  if (take(word('triage'))) inIds.push(...cat('triage'));
  for (const s of field('status')?.options || []) if (take(word(esc(fold(s.label))))) inIds.push(s.id);
  if (inIds.length) push('status', 'in', inIds, 'status');
  if (notDone) push('status', 'nin', cat('completed', 'canceled'), notDone[0].trim());

  const types = (field('type')?.options || []).filter((o) => take(word(`${esc(fold(o.label))}s?`)));
  if (types.length) push('type', 'in', types.map((o) => o.id), 'type');
  if (take(word('blocked'))) rel('blocked_by', 'blocked');
  if (take(word('blocking'))) rel('blocking', 'blocking');
  if (ctx.currentCycleId && take(word('(?:in )?(?:the |this )?current cycle|this cycle'))) push('cycle', 'in', [ctx.currentCycleId], 'current cycle');

  for (const f of ['project', 'cycle', 'release']) {
    const hit = (field(f)?.options || []).filter((o) => take(word(esc(fold(o.label)))));
    if (hit.length) push(f, 'in', hit.map((o) => o.id), f);
    const m = take(word(`${f} ([\\p{L}\\p{N}-]+)`));
    if (m) unresolved.push({ text: m[1], reason: `No ${f} with that name` });
  }
  const lbl = take(word('(?:labell?ed|labels?|tagged|tag)(?: with)? ([\\p{L}\\p{N}-]+)'));
  const labels = (field('label')?.options || []).filter((o) => fold(o.label).length > 2 && take(word(esc(fold(o.label)))));
  if (lbl && !labels.some((o) => fold(o.label) === lbl[1])) { const o = (field('label')?.options || []).find((x) => fold(x.label) === lbl[1]); if (o) labels.push(o); else unresolved.push({ text: lbl[1], reason: 'No label with that name' }); }
  if (labels.length) push('label', 'in', labels.map((o) => o.id), 'label');

  const seen = new Set();
  const uniq = unresolved.filter((u) => !seen.has(u.text) && seen.add(u.text));
  const kind = !leaves.length && !uniq.length ? 'empty' : uniq.length ? 'unresolved' : 'proposed';
  const unres = uniq.length ? ` Could not map: ${uniq.map((u) => u.text).join(', ')}.` : '';
  return { kind, leaves, unresolved: uniq, explanation: kind === 'empty' ? '' : `Issues where ${notes.join(' and ') || 'nothing could be mapped'}.${unres}` };
}
