/** Lazy raw loaders for the design docs (single source of truth: nothing is copied). Needs server.fs.allow (vite.config.js). */
export const RAW = import.meta.glob([
  '../../../docs/**/*.md',
  '!../../../docs/catalogs/addenda/**',
  '../../../{HANDOFF,NEXT-SESSION-PROMPT,GOLDFISH-REVIEW-PROMPT,README}.md',
  '../../{README,REVIEW,MODERN-WEB-AUDIT,COMPONENTS}.md',
], { query: '?raw', import: 'default' });

/** Doc path used in ids and links: docs/ files keep their path, `repo/X.md` is draqen/X.md, `mock/X.md` is this app's own markdown. */
const toRel = (key) => key.replace(/^\.\.\/\.\.\/\.\.\/docs\//, '').replace(/^\.\.\/\.\.\/\.\.\//, 'repo/').replace(/^\.\.\/\.\.\//, 'mock/');
const BY_REL = Object.fromEntries(Object.keys(RAW).map((k) => [toRel(k), k]));

export const relPaths = () => Object.keys(BY_REL);
export const loadRaw = (rel) => RAW[BY_REL[rel]]?.();
