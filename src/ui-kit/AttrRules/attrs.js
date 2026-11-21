/** `.gitattributes` review categories (F29 RULE-22..25): parse a rule set, then categorise a path. */
export const CATEGORY_DEFS = [
  { id: 'implementation', attr: 'review-implementation', label: 'Implementation', icon: 'code' },
  { id: 'test', attr: 'review-test', label: 'Tests', icon: 'check' },
  { id: 'documentation', attr: 'review-documentation', alias: 'linguist-documentation', label: 'Documentation', icon: 'book' },
  { id: 'generated', attr: 'review-generated', alias: 'linguist-generated', label: 'Generated', icon: 'bolt' },
  { id: 'agent_guidance', attr: 'review-agent-guidance', label: 'Agent guidance', icon: 'sparkle' },
  { id: 'localization', attr: 'review-localization', label: 'Localization', icon: 'flag' },
  { id: 'assets', attr: 'review-assets', label: 'Assets', icon: 'paperclip' },
];
/** Precedence when several apply (D-F29-5); implementation is the fallback. */
const ORDER = ['generated', 'agent_guidance', 'test', 'documentation', 'localization', 'assets'];
const BY_ATTR = Object.fromEntries(CATEGORY_DEFS.flatMap((c) => [[c.attr, c.id], ...(c.alias ? [[c.alias, c.id]] : [])]));


/** Glob (*, **, ?, [..], leading /, trailing /) to RegExp. A pattern without a slash matches at any depth. */
export function globRe(pat) {
  let p = pat, dir = false;
  if (p.endsWith('/')) { dir = true; p = p.slice(0, -1); }
  const anchored = p.startsWith('/') || p.includes('/');
  p = p.replace(/^\//, '');
  let re = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '*') { if (p[i + 1] === '*') { i++; if (p[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*'; } else re += '[^/]*'; }
    else if (c === '?') re += '[^/]';
    else if (c === '[' && p.indexOf(']', i + 1) > 0) { const j = p.indexOf(']', i + 1); re += p.slice(i, j + 1); i = j; }
    else re += c.replace(/[.+^${}()|\\[\]]/g, '\\$&');
  }
  return new RegExp(`${anchored ? '^' : '^(?:.*/)?'}${re}${dir ? '/.*$' : '$'}`);
}

/** `pattern attr [attr...]` per line; `attr`, `attr=true`, `-attr`, `attr=false`; unknown attributes are ignored and counted. */
export function parseAttrs(text) {
  const rules = [], errors = [];
  let ignored = 0;
  String(text || '').split('\n').slice(0, 5000).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const [pattern, ...toks] = line.split(/\s+/);
    if (!toks.length) { errors.push({ line: i + 1, message: `"${pattern}" has no attributes` }); return; }
    const attrs = {};
    for (const t of toks) {
      const m = t.match(/^(-?)([\w-]+)(?:=(true|false))?$/);
      if (!m) { errors.push({ line: i + 1, message: `Cannot read "${t}"` }); continue; }
      const id = BY_ATTR[m[2]];
      if (!id) { ignored++; continue; }
      attrs[m[2]] = m[1] ? false : m[3] !== 'false';
    }
    try { rules.push({ pattern, re: globRe(pattern), attrs, line: i + 1 }); } catch { errors.push({ line: i + 1, message: `Bad pattern "${pattern}"` }); }
  });
  return { rules, errors, ignored };
}

const HEUR = {
  generated: ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'go.sum', 'Cargo.lock', 'poetry.lock', 'Gemfile.lock', '*.min.js', '*.min.css', '*.pb.go', '*.generated.*', 'dist/**', '**/__generated__/**', '*.snap'],
  agent_guidance: ['AGENTS.md', 'CLAUDE.md', '.cursor/**', '.github/copilot-instructions.md'],
  test: ['**/*_test.*', '**/*.test.*', '**/*.spec.*', '**/__tests__/**', 'test/**', 'tests/**', 'e2e/**'],
  documentation: ['*.md', '*.mdx', '*.rst', 'docs/**'],
  localization: ['**/locales/**', '**/i18n/**', '*.po', '*.xlf'],
  assets: ['*.png', '*.jpg', '*.jpeg', '*.gif', '*.svg', '*.webp', '*.ico', '*.woff', '*.woff2', '*.ttf', '*.mp4'],
};
const HEUR_RE = Object.fromEntries(Object.entries(HEUR).map(([k, v]) => [k, v.map(globRe)]));

/** Category of a path: admin rules (later lines win), then built-in heuristics, else implementation. */
export function categorize(path, parsed) {
  const state = {};
  for (const r of parsed?.rules || []) if (r.re.test(path)) Object.assign(state, r.attrs);
  const on = new Set(), off = new Set();
  for (const [attr, v] of Object.entries(state)) (v ? on : off).add(BY_ATTR[attr]);
  if (on.has('implementation')) return 'implementation';
  const hit = ORDER.find((c) => on.has(c));
  if (hit) return hit;
  return ORDER.find((c) => !off.has(c) && HEUR_RE[c].some((re) => re.test(path))) || 'implementation';
}
