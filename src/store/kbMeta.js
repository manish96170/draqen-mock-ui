/** Shared KB labels/helpers (pages cannot import each other). */
export const STATUS_TONE = { draft: 'neutral', review: 'warning', published: 'success', scheduled: 'accent' };
export const STATUS_ICON = { draft: 'dot', review: 'eye', published: 'check', scheduled: 'clock' };
export const STATUSES = ['draft', 'review', 'published', 'scheduled'];
export const AUDIENCES = ['public', 'customers', 'internal'];
export const AUDIENCE_ICON = { public: 'link', customers: 'users', internal: 'lock' };
export const LANG_NAME = { en: 'English', es: 'Español', fr: 'Français' };
export const TIERS = ['Starter', 'Business', 'Enterprise'];

/** HTML -> plain lines so DiffView can compare rich text. */
export const htmlLines = (h = '') => h.replace(/<\/(p|li|h\d|pre)>|<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/\n+$/, '').trim();

/** Case-insensitive search over title/tags/summary/body, titles ranked first. */
export const searchArticles = (list, q) => {
  const s = q.trim().toLowerCase();
  if (!s) return list;
  const score = (a) => (a.title.toLowerCase().includes(s) ? 3 : 0) + (a.tags.some((t) => t.includes(s)) ? 2 : 0) + (a.summary.toLowerCase().includes(s) || htmlLines(a.body).toLowerCase().includes(s) ? 1 : 0);
  return list.map((a) => [a, score(a)]).filter(([, n]) => n).sort((x, y) => y[1] - x[1]).map(([a]) => a);
};
