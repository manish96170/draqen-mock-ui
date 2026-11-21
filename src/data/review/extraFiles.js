/** Small hand-written files appended to the first three PRs so every review category has an example (agent guidance, localization, assets). */
const mk = (path, status, rows, category, commit = 0) => {
  const hunk = rows.length ? [{ header: `@@ -1,${rows.filter((r) => r[0] !== '+').length} +1,${rows.filter((r) => r[0] !== '-').length} @@`, rows: rows.map(([t, s], i) => ({ t, o: t === '+' ? null : i + 1, n: t === '-' ? null : i + 1, s })) }] : [];
  return { path, category, status, additions: rows.filter((r) => r[0] === '+').length, deletions: rows.filter((r) => r[0] === '-').length, commit, hunks: hunk };
};
export const EXTRA_FILES = [
  mk('AGENTS.md', 'modified', [[' ', '# Agent guidance'], [' ', ''], ['-', '- Run `npm test` before committing.'], ['+', '- Run `npm run check` and `npm test` before committing.'], ['+', '- Never edit files under src/gen/ by hand.'], [' ', '- Keep files under 150 lines.']], 'agent_guidance'),
  mk('src/i18n/locales/fr.json', 'modified', [[' ', '{'], ['-', '  "checkout.retry": "Réessayer"'], ['+', '  "checkout.retry": "Réessayer le paiement",'], ['+', '  "checkout.declined": "Paiement refusé"'], [' ', '}']], 'localization'),
  { ...mk('public/images/checkout-hero.svg', 'added', [], 'assets'), binary: true, sizeBytes: 4310, additions: 0, deletions: 0 },
];
