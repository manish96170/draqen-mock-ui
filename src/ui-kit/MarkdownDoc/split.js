/** Split markdown into html chunks and mermaid sources, preserving order. `marked` is injected (lazy loaded by the caller). */
export function splitMarkdown(marked, source) {
  const tokens = marked.lexer(source);
  const parts = [];
  let run = [];
  let n = 0;
  const flush = () => {
    if (!run.length) return;
    run.links = tokens.links;
    parts.push({ html: marked.parser(run) });
    run = [];
  };
  for (const tok of tokens) {
    if (tok.type === 'code' && /^mermaid\b/.test(tok.lang || '')) { flush(); parts.push({ mermaid: tok.text, n: ++n }); } else run.push(tok);
  }
  flush();
  return parts;
}
