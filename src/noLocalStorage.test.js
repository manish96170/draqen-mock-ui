import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/** MOCK-TODO 1 (F26 RULE-1): the mock must not use localStorage or sessionStorage; persistence goes through store/kv.js (IndexedDB). */
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname));
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, out); } else if (/\.(jsx?)$/.test(e.name) && !/\.test\.js$/.test(e.name)) out.push(p); } return out; };

describe('no Web Storage in src', () => {
  it('has no localStorage or sessionStorage call', () => {
    const hits = walk(ROOT).filter((f) => /\b(localStorage|sessionStorage)\s*[.[]/.test(fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
    expect(hits.map((f) => path.relative(ROOT, f))).toEqual([]);
  }, 30000);
  it('has no Alt+Arrow card move on the Board (use [ and ])', () => {
    expect(fs.readFileSync(path.join(ROOT, 'ui-kit/Board/index.jsx'), 'utf8')).not.toMatch(/e\.altKey\s*\|\|\s*\(e\.key !== 'ArrowLeft'/);
  });
});
