import { openDB } from 'idb';

const KEY = 'current';
const MAX_AGE = 30 * 864e5;
const db = () => openDB('draqen-drafts', 1, { upgrade(d) { d.createObjectStore('drafts'); } });

/** Local auto-saved draft (IndexedDB). Expires after 30 days; the server copy is simulated by the same store. */
export const drafts = {
  async load() {
    try { const d = await (await db()).get('drafts', KEY); return d && Date.now() - d.savedAt < MAX_AGE ? d : null; } catch { return null; }
  },
  async save(form) { try { await (await db()).put('drafts', { form: { ...form, files: [] }, savedAt: Date.now() }, KEY); } catch { /* ignore */ } },
  async clear() { try { await (await db()).delete('drafts', KEY); } catch { /* ignore */ } },
};
export const isBlank = (f) => !f.title.trim() && !f.description.replace(/<[^>]*>/g, '').trim() && !f.subs.length;
