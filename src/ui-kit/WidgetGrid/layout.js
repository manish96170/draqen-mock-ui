export const COLS = 12;
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Place `active` first, then pack the rest upward without overlap. */
export function compact(items, activeId) {
  const sorted = items.toSorted((a, b) => (a.id === activeId ? -1 : b.id === activeId ? 1 : a.y - b.y || a.x - b.x));
  const placed = [];
  for (const it of sorted) {
    const w = Math.min(COLS, it.w); const x = Math.max(0, Math.min(COLS - w, it.x));
    let y = it.id === activeId ? Math.max(0, it.y) : 0;
    const cur = { ...it, w, x, y };
    while (placed.some((p) => hit(p, cur))) cur.y += 1;
    placed.push(cur);
  }
  return items.map((i) => placed.find((p) => p.id === i.id));
}
