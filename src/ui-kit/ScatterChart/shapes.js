/** Marker shapes by segment index (shape plus colour, never colour alone) and dash patterns of the percentile markers. */
export const shapePath = (k, x, y, r = 3.2) => [
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
  `M${x - r} ${y - r}h${2 * r}v${2 * r}h${-2 * r}z`,
  `M${x} ${y - r - 0.6}L${x + r + 0.6} ${y + r}H${x - r - 0.6}z`,
  `M${x} ${y - r - 1}L${x + r + 1} ${y}L${x} ${y + r + 1}L${x - r - 1} ${y}z`,
  `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`,
  `M${x - r - 1} ${y}H${x + r + 1}M${x} ${y - r - 1}V${y + r + 1}`,
][k % 6];
export const SHAPE_NAMES = ['circle', 'square', 'triangle', 'diamond', 'cross', 'plus'];
export const DASH = { p25: '6 3', p50: '', p75: '1.5 3', p95: '8 3 2 3' };
export const PCT_LABEL = { p25: 'p25', p50: 'p50', p75: 'p75', p95: 'p95' };
