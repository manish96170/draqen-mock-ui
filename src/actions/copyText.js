/** Text for the Copy submenu (spec 4.6). Pure; the clipboard write lives in clipboard.js. */
export const issueUrl = (issue, base = '') => `${base}#/issue/${issue.key}`;
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
/** Small HTML to Markdown for descriptions and comments (paragraphs, lists, bold, italic, code, links). */
export function htmlToMarkdown(html = '') {
  return decode(String(html).replace(/<\/p>\s*<p>/g, '\n\n').replace(/<br\s*\/?>/g, '\n').replace(/<li[^>]*>/g, '- ').replace(/<\/li>/g, '\n').replace(/<(strong|b)>(.*?)<\/\1>/g, '**$2**')
    .replace(/<(em|i)>(.*?)<\/\1>/g, '_$2_').replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/<a [^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, '[$2]($1)').replace(/<[^>]+>/g, '')).replace(/\n{3,}/g, '\n\n').trim();
}
export const slug = (t, n = 48) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, n).replace(/-+$/, '');
/** `<first-name>/<key>-<title-slug>` (F20 pure function, works offline). */
export const branchName = (issue, member) => `${slug((member?.name || 'user').split(' ')[0], 20) || 'user'}/${issue.key.toLowerCase()}-${slug(issue.title)}`;
export const titleLink = (issue, url) => ({ text: `[${issue.key} ${issue.title}](${url})`, html: `<a href="${url}">${issue.key} ${issue.title.replace(/</g, '&lt;')}</a>` });

const line = (k, v) => (v == null || v === '' ? null : `- ${k}: ${v}`);
/** Issue as Markdown: heading, URL, a short property list and the description. `names` = {status, assignee, project, cycle, labels[]}. */
export function issueMarkdown(issue, url, names = {}) {
  const props = [line('Status', names.status), line('Priority', ['No priority', 'Urgent', 'High', 'Medium', 'Low'][issue.priority]), line('Assignee', names.assignee), line('Labels', (names.labels || []).join(', ')),
    line('Project', names.project), line('Cycle', names.cycle), line('Estimate', issue.estimate), line('Due', issue.dueDate)].filter(Boolean);
  return [`# ${issue.key} ${issue.title}`, url, '', ...props, '', htmlToMarkdown(issue.description)].join('\n').trim();
}
/** Everything: the above plus acceptance criteria, resolution, sub-issues, relations and comments (internal ones only when allowed), oldest first. */
export function everythingMarkdown(issue, url, names, { comments = [], subIssues = [], relations = [], who = (id) => id, canInternal = false } = {}) {
  const out = [issueMarkdown(issue, url, names)];
  if (issue.acceptanceCriteria) out.push('## Acceptance criteria', htmlToMarkdown(issue.acceptanceCriteria));
  if (issue.resolution) out.push('## Resolution', issue.resolution);
  if (subIssues.length) out.push('## Sub-issues', ...subIssues.map((s) => `- ${s.key} ${s.title} (${s.status})`));
  if (relations.length) out.push('## Relations', ...relations.map((r) => `- ${r.label} ${r.key}`));
  const cm = comments.filter((c) => canInternal || !c.internal).toSorted((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (cm.length) out.push('## Comments', ...cm.map((c) => `**${who(c.authorId)}** (${c.createdAt.slice(0, 10)})${c.internal ? ' [internal]' : ''}\n${htmlToMarkdown(c.body)}`));
  return out.join('\n\n');
}
