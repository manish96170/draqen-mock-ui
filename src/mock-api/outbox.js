import { openDB } from 'idb';

const dbp = () => openDB('draqen-outbox', 1, { upgrade(d) { d.createObjectStore('ops', { keyPath: 'id' }); } });
let mem = [];

/** Offline write queue persisted in its own IndexedDB database (survives reload). */
export const outbox = {
  async add(op) {
    const row = { status: 'queued', createdAt: Date.now(), ...op, id: `op-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}` };
    mem = [...mem, row];
    try { await (await dbp()).put('ops', row); } catch { /* memory only */ }
    return row;
  },
  async load() {
    try { mem = (await (await dbp()).getAll('ops')).sort((a, b) => a.createdAt - b.createdAt); } catch { /* ignore */ }
    return mem;
  },
  list: () => mem,
  async put(row) { mem = mem.map((r) => (r.id === row.id ? row : r)); try { await (await dbp()).put('ops', row); } catch { /* ignore */ } },
  async remove(id) { mem = mem.filter((r) => r.id !== id); try { await (await dbp()).delete('ops', id); } catch { /* ignore */ } },
};
