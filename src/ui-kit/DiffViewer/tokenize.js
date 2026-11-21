const KW = new Set('import export from const let var function return if else for while await async new throw class extends interface type readonly try catch finally of in default null true false undefined describe it expect'.split(' '));
const RE = /(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|(#{1,3} .*$)/g;

/** Tiny syntax tokenizer (no dependencies): [{c:'com'|'str'|'num'|'fn'|'kw'|'head'|'', s}]. Good enough for TS/JS/Markdown previews. */
export function tokenize(line) {
  const out = [];
  let at = 0;
  for (const m of line.matchAll(RE)) {
    if (m.index > at) out.push({ c: '', s: line.slice(at, m.index) });
    const c = m[1] ? 'com' : m[2] ? 'str' : m[3] ? 'num' : m[4] ? (KW.has(m[4]) ? 'kw' : 'fn') : m[5] ? (KW.has(m[5]) ? 'kw' : '') : 'head';
    out.push({ c, s: m[0] });
    at = m.index + m[0].length;
  }
  if (at < line.length) out.push({ c: '', s: line.slice(at) });
  return out;
}
