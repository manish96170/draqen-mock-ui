const TOK = /\w+|\s+|[^\w\s]/g;
const toks = (s) => s.match(TOK) || [];

/** Token-level LCS: [changedA[], changedB[]] booleans. */
function lcsMask(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ca = Array(n).fill(true), cb = Array(m).fill(true);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (a[i] === b[j]) { ca[i] = cb[j] = false; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  return [ca, cb];
}
const ranges = (t, mask) => { const out = []; let at = 0; t.forEach((x, i) => { if (mask[i] && x.trim()) out.push([at, at + x.length]); at += x.length; }); return out; };

/**
 * Structural highlighting (client side, word-level fallback of F29 9.4): for each removed/added line pair, the character ranges that actually changed.
 * Returns Map(row object -> [[start,end]...]). Lines over 400 characters are skipped.
 */
export function markFile(file) {
  const marks = new Map();
  for (const h of file.hunks) {
    const rs = h.rows;
    for (let i = 0; i < rs.length;) {
      if (rs[i].t !== '-') { i++; continue; }
      const dels = [], adds = [];
      while (i < rs.length && rs[i].t === '-') dels.push(rs[i++]);
      while (i < rs.length && rs[i].t === '+') adds.push(rs[i++]);
      for (let k = 0; k < Math.min(dels.length, adds.length); k++) {
        const a = dels[k].s, b = adds[k].s;
        if (a === b || a.length > 400 || b.length > 400) continue;
        const ta = toks(a), tb = toks(b);
        const [ma, mb] = lcsMask(ta, tb);
        marks.set(dels[k], ranges(ta, ma)); marks.set(adds[k], ranges(tb, mb));
      }
    }
  }
  return marks;
}

/** Cut syntax tokens at the changed ranges: [{c, s, chg}]. */
export function splitTokens(tokens, rs) {
  const out = [];
  let at = 0;
  for (const t of tokens) {
    const end = at + t.s.length;
    const cuts = [...new Set([at, end, ...rs.flat().filter((p) => p > at && p < end)])].sort((x, y) => x - y);
    for (let i = 0; i < cuts.length - 1; i++) out.push({ c: t.c, s: t.s.slice(cuts[i] - at, cuts[i + 1] - at), chg: rs.some(([x, y]) => cuts[i] >= x && cuts[i + 1] <= y) });
    at = end;
  }
  return out;
}
