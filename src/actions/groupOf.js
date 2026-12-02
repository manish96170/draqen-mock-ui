/** Siblings of a row inside its group (rows between two group headers) and whether it is first or last. */
export function groupOf(rows, id) {
  const at = rows.findIndex((r) => r.k === 'i' && r.id === id);
  if (at < 0) return { ids: [id], first: true, last: true };
  let a = at, b = at;
  while (a > 0 && rows[a - 1].k === 'i') a--;
  while (b < rows.length - 1 && rows[b + 1].k === 'i') b++;
  const ids = rows.slice(a, b + 1).map((r) => r.id);
  return { ids, first: at === a, last: at === b };
}
