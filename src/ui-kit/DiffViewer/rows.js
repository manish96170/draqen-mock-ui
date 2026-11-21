export const LINE_H = 20, HUNK_H = 28, COMPOSER_H = 150;
export const defaultSlotHeight = (t) => (t.resolved ? 52 : 100 + t.comments.length * 70 + 28);

/**
 * Flatten a file's hunks into positioned rows for windowing. `mode` unified | split. Thread slots follow the row whose NEW line matches thread.line.
 * Returns { rows:[{kind,top,h,...}], total }.
 */
export function buildRows(file, mode, { threads = [], composer = null, slotHeight = defaultSlotHeight, lineH = LINE_H } = {}) {
  const byLine = new Map();
  threads.forEach((t) => { if (!byLine.has(t.line)) byLine.set(t.line, []); byLine.get(t.line).push(t); });
  const rows = [];
  const after = (r) => {
    if (r?.n == null) return;
    (byLine.get(r.n) || []).forEach((thread) => rows.push({ kind: 'thread', thread, h: slotHeight(thread) }));
    if (composer === r.n) rows.push({ kind: 'composer', line: r.n, h: COMPOSER_H });
  };
  for (const h of file.hunks) {
    rows.push({ kind: 'hunk', header: h.header, h: HUNK_H });
    const rs = h.rows;
    for (let i = 0; i < rs.length;) {
      if (mode === 'unified') { rows.push({ kind: 'line', r: rs[i], h: lineH }); after(rs[i++]); continue; }
      if (rs[i].t === ' ') { rows.push({ kind: 'pair', l: rs[i], r: rs[i], h: lineH }); after(rs[i++]); continue; }
      const dels = [], adds = [];
      while (i < rs.length && rs[i].t === '-') dels.push(rs[i++]);
      while (i < rs.length && rs[i].t === '+') adds.push(rs[i++]);
      for (let k = 0; k < Math.max(dels.length, adds.length); k++) { rows.push({ kind: 'pair', l: dels[k] || null, r: adds[k] || null, h: lineH }); after(adds[k]); }
    }
  }
  let y = 0;
  for (const r of rows) { r.top = y; y += r.h; }
  return { rows, total: y };
}

/** Index of the first row that ends below `y` (binary search over row tops). */
export function firstRowAt(rows, y) {
  let lo = 0, hi = rows.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (rows[mid].top + rows[mid].h <= y) lo = mid + 1; else hi = mid; }
  return lo;
}
