import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

/** Port of docs/tools/naming-check.py (glossary "Names: Linear first"): retired user-facing names must not appear in src. */
const RETIRED = [
  [/Account and security/, 'Security & access', 'ui'], [/Roles and permissions/, 'Permissions', 'ui'], [/OAuth apps/, 'Applications', 'ui'],
  [/Plan and usage/, 'Usage & limits', 'ui'], [/Plan, usage and limits/, 'Usage & limits', 'ui'], [/Plan, usage and billing/, 'Usage & limits, Billing', 'ui'],
  [/Plan and billing/, 'Billing', 'ui'], [/Security policy/, 'Workspace security', 'ui'], [/(?<!Issue )(?<!issue )Security levels/, 'Issue security levels', 'ui'],
  [/Admin > Security\b/, 'Admin > Workspace security', 'ui'], [/Settings > Security\b/, 'Settings > Workspace security', 'ui'],
  [/Customers and organisations/, 'Customer requests', 'ui'], [/Labels, components, versions/, 'Labels, components, releases', 'ui'], [/Saved views/, 'Views', 'ui'],
  [/Workspace settings/, 'Workspace', 'ui'], [/General and terminology/, 'Workspace', 'ui'], [/Code and reviews/, 'Code & reviews', 'ui'], [/AI and agents/, 'AI & agents', 'ui'],
  [/Install app/, 'Download apps', 'ui'], [/Download desktop app/, 'Download apps', 'ui'], [/Asks \(intake\)/, 'Asks', 'ui'], [/Releases \(versions\)/, 'Releases', 'ui'],
  [/Members and roles/, 'Members and permissions', 'ui'], [/Project templates? \((configuration|Jira)/, 'Blueprint', 'ui'], [/SLA policies/, 'SLAs', 'ui'], [/Import wizard/, 'Import & export', 'ui'],
  [/\bSprints?\b/, 'Cycle(s)', 'jira'], [/\bWatchers?\b/, 'Subscriber(s)', 'jira'], [/\b(Fix|Affects) versions?\b/, 'Fix release, Affects release', 'jira'],
];
/** Importer screens and importer sample data may use the Jira vocabulary (the "jira" group only). */
const IMPORTER = [/^src\/pages\/admin-import\//, /^src\/pages\/admin-sync\//, /^src\/data\/seeds\/admin-data\.js$/];
const SKIP = [/^src\/hub\/manifest\.json$/, /^src\/naming\.test\.js$/, /node_modules/, /\.test\.js$/];

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, out); } else if (/\.(jsx?|css|json)$/.test(e.name)) out.push(p);
  }
  return out;
}
export function scan(files = walk(path.join(ROOT, 'src'))) {
  const hits = [];
  for (const f of files) {
    const rel = path.relative(ROOT, f).split(path.sep).join('/');
    if (SKIP.some((r) => r.test(rel))) continue;
    fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      for (const [re, use, group] of RETIRED) {
        if (group === 'jira' && IMPORTER.some((r) => r.test(rel))) continue;
        const m = re.exec(line);
        if (m) hits.push(`${rel}:${i + 1}: "${m[0]}" -> use "${use}"`);
      }
    });
  }
  return hits;
}

describe('naming check (Names: Linear first)', () => {
  it('no retired user-facing name in src', () => expect(scan()).toEqual([]), 30000);
  it('the check catches a retired name', () => {
    const tmp = path.join(os.tmpdir(), 'naming-fixture.js');
    fs.writeFileSync(tmp, "const t = 'Plan and billing';\n");
    try { expect(scan([tmp]).length).toBe(1); } finally { fs.unlinkSync(tmp); }
  });
  it('the Jira words are allowed on importer screens only', () => {
    expect(RETIRED.filter((r) => r[2] === 'jira').length).toBe(3);
    expect(IMPORTER.some((r) => r.test('src/pages/admin-import/page.jsx'))).toBe(true);
  });
});
