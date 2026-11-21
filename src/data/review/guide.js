const WHY = [
  'The stub replaces the live gateway call so the checkout mock can assert the attempt lifecycle without network access.',
  'Retry handling moved here so every caller shares one back-off policy; the old per-caller loops are removed.',
  'Amounts are now rounded once, at the boundary, which fixes the one-cent drift reported by customers.',
  'Tenant resolution runs before the cache lookup; previously a cached entry could leak across tenants.',
];
/** Mock AI guide: one section per implementation file explaining why it changed. */
export function guideFor(files) {
  const impl = files.filter((f) => f.category === 'implementation');
  const sections = impl.map((f, i) => ({ id: `g${i}`, title: `Why ${f.path.split('/').pop()} changed`, files: [f.path], body: WHY[i % WHY.length], confidence: ['High', 'Medium'][i % 2] }));
  const rest = files.filter((f) => f.category !== 'implementation');
  if (rest.length) sections.push({ id: 'g-rest', title: 'Supporting changes', files: rest.map((f) => f.path), body: 'Tests cover the new stub and retry paths. Generated and documentation files follow the implementation and need no manual review.', confidence: 'High' });
  return sections;
}
