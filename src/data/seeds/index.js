/** Glob-registered seed files: src/data/seeds/<area>.js each `export default {...}`. Read with `SEEDS.<area>`. */
const mods = import.meta.glob('./*.js', { eager: true });
export const SEEDS = Object.fromEntries(Object.entries(mods)
  .filter(([f]) => f !== './index.js')
  .map(([f, m]) => [f.slice(2, -3).replace(/-(\w)/g, (_, c) => c.toUpperCase()), m.default]));
