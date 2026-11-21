/** Markdown export and AI-reviewer prompt built from the manifest and the saved review state. Pure functions (tested). */
const abs = (url, origin) => (url.startsWith('/') ? `${origin}${url}` : url);
const cardsOf = (m) => m.steps.flatMap((s) => s.cards.map((c) => ({ ...c, step: s })));

export function buildNotesMarkdown(manifest, state, origin = '') {
  const cards = cardsOf(manifest);
  const done = cards.filter((c) => state[c.id]?.done);
  const out = [`# Draqen review notes`, '', `Reviewed ${done.length} of ${cards.length} artifacts.`, ''];
  for (const step of manifest.steps) {
    const rows = step.cards.filter((c) => state[c.id]?.done || state[c.id]?.note?.trim());
    if (!rows.length) continue;
    out.push(`## ${step.n}. ${step.title}`, '');
    for (const c of rows) {
      const s = state[c.id];
      out.push(`- [${s.done ? 'x' : ' '}] **${c.title}** (${c.status}${c.verdict ? `, ${c.verdict}` : ''}) ${abs(c.open.url, origin)}`);
      if (s.note?.trim()) out.push(...s.note.trim().split('\n').map((l) => `  > ${l}`));
    }
    out.push('');
  }
  const todo = cards.filter((c) => !state[c.id]?.done);
  out.push(`## Not yet reviewed (${todo.length})`, '', ...todo.map((c) => `- ${c.title}`), '');
  return out.join('\n');
}

export function buildReviewerPrompt(manifest, state, origin = '') {
  const lines = [
    'You are an independent reviewer of the Draqen design (an issue and project tracker: Linear speed, Jira workflow power, multi-company).',
    'Read the artifacts below in order, attack the questions, and reply with review-findings.md: a table with columns ID, severity (blocker/major/minor/nit), area, finding, evidence (file and section), recommendation, decision needed from owner (yes/no plus 2-3 options). Do not rewrite docs.',
    '',
  ];
  for (const step of manifest.steps) {
    lines.push(`## ${step.n}. ${step.title}`, '');
    for (const c of step.cards) {
      const note = state[c.id]?.note?.trim();
      lines.push(`### ${c.title}${state[c.id]?.done ? ' (already reviewed by the owner)' : ''}`, `Status: ${c.status}${c.verdict ? `, verdict ${c.verdict}` : ''}. ${c.purpose}`);
      lines.push('Files:', ...c.tiles.map((t) => `- ${abs(t.url, origin)}${t.hint ? ` (${t.hint})` : ''}`));
      lines.push('Questions:', ...c.questions.map((q, i) => `${i + 1}. ${q}`));
      if (note) lines.push(`Owner note: ${note}`);
      lines.push('');
    }
  }
  return lines.join('\n');
}

export function download(name, text, type = 'text/markdown') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
