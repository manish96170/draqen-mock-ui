import { genDiff } from './genDiff.js';
import { guideFor } from './guide.js';
import { EXTRA_FILES } from './extraFiles.js';

const CAT = { tests: 'test', docs: 'documentation' };
const WITH_EXTRAS = new Set(['pr-1', 'pr-2', 'pr-3']);

const cache = new Map();
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const WHO = ['m-3', 'm-2', 'm-4', 'm-6'];
const BODY = ['Should this be guarded against a missing attempt id?', 'Nit: name this after what it returns.', 'Can we cover the retry path with a test?', 'This reads well. Please keep the comment.'];

function threadsFor(pr, files) {
  const out = [];
  files.filter((f) => f.category === 'implementation').slice(0, 2).forEach((f, i) => {
    const rows = f.hunks.flatMap((h) => h.rows).filter((r) => r.t === '+');
    const row = rows[(hash(pr.id) + i * 7) % rows.length];
    if (!row) return;
    const authorId = pr.reviewers[i % Math.max(1, pr.reviewers.length)]?.id || WHO[i];
    out.push({ id: `${pr.id}-t${i}`, path: f.path, line: row.n, resolved: i === 1 && pr.state === 'merged', comments: [
      { id: `${pr.id}-c${i}a`, authorId, body: BODY[(hash(pr.id) + i) % 4], at: pr.updatedAt, reactions: { '👍': [pr.authorId] } },
      ...(i === 0 ? [{ id: `${pr.id}-c${i}b`, authorId: pr.authorId, agent: pr.agent ? pr.agent.name : null, onBehalfOf: pr.agent?.onBehalfOf || null, model: pr.agent?.model || null, body: 'Good catch, I added a guard and a test.', at: pr.updatedAt, reactions: {} }] : []),
    ] });
  });
  return out;
}

/** { files, commits, threads, guide } for one PR; generated once per session. */
export function seedDiff(pr) {
  if (!pr) return { files: [], commits: [], threads: [], guide: [] };
  if (!cache.has(pr.id)) {
    const d = genDiff({ seed: hash(pr.id), ...pr.diff });
    d.files = [...d.files.map((f) => ({ ...f, category: CAT[f.category] || f.category })), ...(WITH_EXTRAS.has(pr.id) ? EXTRA_FILES : [])];
    cache.set(pr.id, { ...d, threads: pr.reviewers.length ? threadsFor(pr, d.files) : [], guide: guideFor(d.files) });
  }
  return cache.get(pr.id);
}
