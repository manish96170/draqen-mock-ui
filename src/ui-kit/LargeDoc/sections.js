/** Splits big markdown into sections at `## ` headings (outside code fences); a section over `max` chars is split again at `### `. */
export const LARGE_DOC_CHARS = 80_000;
export const isLargeDoc = (source) => source.length > LARGE_DOC_CHARS;

const plain = (h) => h.replace(/^#+\s*/, '').replace(/[`*_]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();

function splitAt(text, level) {
  const mark = `${'#'.repeat(level)} `;
  const out = [{ title: '', lines: [] }];
  let fence = false;
  for (const line of text.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (!fence && line.startsWith(mark)) out.push({ title: plain(line), lines: [] });
    out.at(-1).lines.push(line);
  }
  return out.map((s) => ({ title: s.title, text: s.lines.join('\n') })).filter((s) => s.text.trim());
}

/** @returns {{id:number,title:string,text:string,chars:number}[]} */
export function splitSections(source, max = 120_000) {
  const top = splitAt(source, 2);
  const flat = top.flatMap((s) => {
    if (s.text.length <= max) return [s];
    const subs = splitAt(s.text, 3);
    return subs.length > 1 ? subs.map((x, i) => ({ title: i === 0 ? s.title : `${s.title} › ${x.title}`, text: x.text })) : [s];
  });
  return flat.map((s, i) => ({ id: i, title: s.title || (i === 0 ? 'Introduction' : `Part ${i + 1}`), text: s.text, chars: s.text.length }));
}
