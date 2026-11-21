const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');

/** Value token -> option id (matches slug, id, or first word). */
function matchOption(f, tok) {
  const t = slug(tok);
  return f.options.find((o) => slug(o.label) === t || o.id.toLowerCase() === t) || f.options.find((o) => slug(o.label).startsWith(t) && t.length > 1);
}

/**
 * Parse `status:todo,doing -label:bug assignee:ada` into filter leaves + errors with character ranges.
 * @param {string} text
 * @param {{id:string,label:string,options:{id:string,label:string}[]}[]} fields
 * @returns {{leaves:any[], errors:{start:number,end:number,message:string}[]}}
 */
export function parseQuery(text, fields) {
  const leaves = []; const errors = [];
  for (const m of text.matchAll(/\S+/g)) {
    const raw = m[0]; const start = m.index; const end = start + raw.length;
    const neg = raw.startsWith('-'); const body = neg ? raw.slice(1) : raw;
    const c = body.indexOf(':');
    if (c < 1) { errors.push({ start, end, message: `Expected field:value, got "${raw}"` }); continue; }
    const f = fields.find((x) => slug(x.label) === body.slice(0, c).toLowerCase() || x.id === body.slice(0, c).toLowerCase());
    if (!f) { errors.push({ start, end, message: `Unknown field "${body.slice(0, c)}". Try ${fields.slice(0, 4).map((x) => slug(x.label)).join(', ')}` }); continue; }
    const vals = body.slice(c + 1).split(',').filter(Boolean);
    if (!vals.length) { errors.push({ start, end, message: `Missing value for ${f.label}` }); continue; }
    const ids = [];
    for (const v of vals) {
      const o = matchOption(f, v);
      if (o) ids.push(o.id); else errors.push({ start, end, message: `"${v}" is not a ${f.label.toLowerCase()}` });
    }
    if (ids.length) leaves.push({ id: `${f.id}-${leaves.length}`, field: f.id, op: neg ? 'nin' : 'in', value: ids });
  }
  return { leaves, errors };
}

/** Filter leaves -> query text (inverse of parseQuery). */
export function printQuery(leaves, fields) {
  return leaves.map((l) => {
    const f = fields.find((x) => x.id === l.field);
    if (!f) return '';
    return `${l.op === 'nin' ? '-' : ''}${slug(f.label)}:${l.value.map((v) => slug(f.options.find((o) => o.id === v)?.label || v)).join(',')}`;
  }).filter(Boolean).join(' ');
}

/** Suggestions for the token under the caret. */
export function suggest(text, caret, fields) {
  const before = text.slice(0, caret); const tok = before.match(/\S*$/)[0]; const start = caret - tok.length;
  const body = tok.replace(/^-/, ''); const c = body.indexOf(':');
  if (c < 0) return { start, items: fields.filter((f) => slug(f.label).startsWith(body.toLowerCase())).map((f) => ({ id: f.id, label: `${slug(f.label)}:`, hint: f.label })) , prefix: tok.startsWith('-') ? '-' : '' };
  const f = fields.find((x) => slug(x.label) === body.slice(0, c).toLowerCase());
  const last = body.slice(c + 1).split(',').pop().toLowerCase();
  const keep = start + tok.length - last.length;
  return { start: keep, items: (f?.options || []).filter((o) => slug(o.label).startsWith(last)).slice(0, 8).map((o) => ({ id: o.id, label: slug(o.label), hint: o.label })), prefix: '' };
}
