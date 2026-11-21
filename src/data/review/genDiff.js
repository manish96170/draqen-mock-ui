import { makeRng } from '../prng.js';
import { makeLine, FILE_POOL } from './lines.js';

const sha = (r) => Array.from({ length: 7 }, () => '0123456789abcdef'[r.int(0, 15)]).join('');

function genFile(r, path, category, target, commit) {
  const hunks = [];
  let o = r.int(1, 30), n = o, count = 0, add = 0, del = 0;
  while (count < target) {
    const h = { rows: [], o, n };
    const push = (t, s) => { h.rows.push({ t, o: t === '+' ? null : o, n: t === '-' ? null : n, s }); if (t !== '+') o++; if (t !== '-') n++; };
    const blocks = r.int(1, 3);
    for (let b = 0; b < blocks && count < target; b++) {
      for (let i = 0; i < 3; i++) push(' ', makeLine(r, category));
      const d = r.chance(0.6) ? r.int(0, 6) : 0, a = r.int(1, 14);
      for (let i = 0; i < d; i++) push('-', makeLine(r, category));
      for (let i = 0; i < a; i++) push('+', makeLine(r, category));
      del += d; add += a; count += d + a + 3;
    }
    for (let i = 0; i < 3; i++) push(' ', makeLine(r, category));
    const oc = h.rows.filter((x) => x.t !== '+').length, nc = h.rows.filter((x) => x.t !== '-').length;
    h.header = `@@ -${h.o},${oc} +${h.n},${nc} @@ ${r.pick(['export async function', 'function', 'class Ledger', 'describe('])} ${r.pick(['run', 'handle', 'build'])}`;
    hunks.push(h);
    const gap = r.int(4, 40); o += gap; n += gap;
  }
  const status = add > 0 && del === 0 && hunks.length === 1 && hunks[0].o < 4 && r.chance(0.35) ? 'added' : 'modified';
  return { path, category, status, additions: add, deletions: del, commit, hunks };
}

/** Generate a diff of roughly `lines` changed+context lines across `files` files (deterministic). */
export function genDiff({ seed, lines, files = 3, big }) {
  const r = makeRng(seed);
  const commits = Array.from({ length: Math.min(4, Math.max(1, Math.round(files / 2))) }, (_, i) => ({ sha: sha(r), title: ['Add stub for attempt flow', 'Cover retry paths', 'Fix review comments', 'Regenerate client'][i] }));
  const cats = ['implementation', 'tests', 'docs', 'generated'];
  const used = new Set();
  const out = [];
  for (let i = 0; i < files; i++) {
    const cat = i === 0 ? 'implementation' : r.weighted(cats, [4, 4, 1, big ? 2 : 0.5]);
    const pool = FILE_POOL[cat].filter((p) => !used.has(p));
    if (!pool.length) continue;
    const path = pool[r.int(0, pool.length - 1)];
    used.add(path);
    const share = big && i === 0 ? 0.6 : (1 - (big ? 0.6 : 0)) / Math.max(1, files - (big ? 1 : 0));
    out.push(genFile(r, path, cat, Math.max(8, Math.round(lines * share * 0.8)), Math.min(commits.length - 1, Math.floor(i * commits.length / files))));
  }
  return { files: out, commits };
}
