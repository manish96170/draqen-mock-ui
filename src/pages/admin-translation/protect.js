const PH = /(\{\{[^}]+\}\}|\{[a-z_.]+\}|<[^>]+>|@\w+|\b[A-Z]{2,5}-\d+\b)/g;
const MOCK = { es: { the: 'el', is: 'es', fails: 'falla', for: 'para', and: 'y' }, fr: { the: 'le', is: 'est', fails: 'échoue', for: 'pour', and: 'et' } };

/** Mock pipeline: protect placeholders + keep terms, fake-translate, restore (replace terms swapped per language). */
export function runGlossary(text, glossary, lang) {
  const saved = [];
  const stash = (s, restore) => { saved.push(restore); return `⟦${saved.length - 1}⟧`; };
  let p = text.replace(PH, (m) => stash(m, m));
  for (const g of glossary) {
    const re = new RegExp(`\\b${g.term}\\b`, 'gi');
    p = p.replace(re, (m) => stash(m, g.mode === 'keep' ? m : g.lang[lang] || m));
  }
  const words = MOCK[lang];
  const translated = p.replace(/[a-z]+/gi, (w) => words[w.toLowerCase()] || w);
  const restored = translated.replace(/⟦(\d+)⟧/g, (_, i) => saved[Number(i)]);
  return { protectedText: p, translated, restored };
}
