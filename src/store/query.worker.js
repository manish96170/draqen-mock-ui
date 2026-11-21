import { runQuery } from './queryEngine.js';

let issues = [];
let byId = new Map();
const index = () => { byId = new Map(issues.map((i, n) => [i.id, n])); };

self.onmessage = ({ data: m }) => {
  if (m.type === 'init') { issues = m.issues; index(); }
  else if (m.type === 'upsert') {
    for (const i of m.issues) { const n = byId.get(i.id); if (n === undefined) { byId.set(i.id, issues.length); issues.push(i); } else issues[n] = i; }
  } else if (m.type === 'remove') { const s = new Set(m.ids); issues = issues.filter((i) => !s.has(i.id)); index(); }
  else if (m.type === 'query') {
    const t0 = performance.now();
    const r = runQuery(issues, m.query, m.meta);
    self.postMessage({ reqId: m.reqId, ...r, ms: performance.now() - t0 });
  }
};
