/** Starting rule set of a repository (mock `.gitattributes`). Kept apart so the app shell can import it without the parser. */
export const DEFAULT_RULES = `# Draqen review categories. Read from the base commit, never from the PR head.
src/gen/** linguist-generated
**/*.snap review-generated
AGENTS.md review-agent-guidance
docs/** linguist-documentation
tests/** review-test
src/i18n/** review-localization
public/** review-assets
`;
