/** Which grouping values a layout and scope accept (F08b section 3: `parent` only with the board, `team` only when the scope spans several teams; both first level only). */
export const FIRST_LEVEL_ONLY = ['parent', 'team'];
export const validGroup = (by, { layout, multiTeam } = {}) => (by === 'parent' ? layout === 'board' : by === 'team' ? !!multiTeam : true);
/** The grouping to use: an invalid saved value falls back to `fallback` instead of failing (the server rejects it, the mock repairs it). */
export const effectiveGroup = (by, ctx, fallback = 'none') => (validGroup(by, ctx) ? by : fallback);
/** Sub-grouping never accepts the first-level-only values. */
export const subGroupings = (list) => list.filter(([id]) => !FIRST_LEVEL_ONLY.includes(id));
export const distinctTeams = (issues) => new Set(issues.map((i) => i.teamId)).size;
export const spansTeams = (issues) => distinctTeams(issues) > 1;
