import { openDB } from 'idb';
import { generateSeed, SEED_VERSION } from './seed/index.js';

const DB = 'draqen-mock';
const COLLECTIONS = ['workspace', 'teams', 'members', 'labels', 'customers', 'issueTypes', 'workflows', 'statuses', 'projects', 'cycles', 'issues', 'comments',
  'attachments', 'worklogs', 'tickets', 'kbArticles', 'docs', 'notifications', 'audit', 'rules', 'webhooks', 'dashboards'];
export { COLLECTIONS };

let dbp = null;
const db = () => (dbp ||= openDB(DB, 1, {
  upgrade(d) { for (const c of COLLECTIONS) d.createObjectStore(c, { keyPath: 'id' }); d.createObjectStore('meta'); },
}));

/** In-memory mirror of IndexedDB: read from memory, write-through to IDB. */
export const mem = {};

async function writeAll(data) {
  const d = await db();
  const tx = d.transaction([...COLLECTIONS, 'meta'], 'readwrite');
  for (const c of COLLECTIONS) { const s = tx.objectStore(c); await s.clear(); for (const row of data[c] || []) s.put(row); }
  tx.objectStore('meta').put({ seedVersion: SEED_VERSION, issueCount: data.issues.length }, 'seed');
  await tx.done;
}

/** Load (or regenerate) the dataset; `scale` is the desired issue count. */
export async function loadStore(scale = 300, { reset = false } = {}) {
  let meta = null;
  try { meta = await (await db()).get('meta', 'seed'); } catch { /* IDB unavailable: memory only */ }
  let data;
  if (!reset && meta && meta.seedVersion === SEED_VERSION && meta.issueCount === scale) {
    const d = await db(); data = {};
    for (const c of COLLECTIONS) data[c] = await d.getAll(c);
  } else {
    data = generateSeed({ issueCount: scale });
    try { await writeAll(data); } catch { /* ignore */ }
  }
  for (const c of COLLECTIONS) mem[c] = data[c];
  return mem;
}

export async function persist(collection, row) {
  try { await (await db()).put(collection, row); } catch { /* ignore */ }
}
export async function remove(collection, id) {
  try { await (await db()).delete(collection, id); } catch { /* ignore */ }
}
