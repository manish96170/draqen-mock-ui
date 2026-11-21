import fs from 'node:fs';
import path from 'node:path';
import { read, DOCS, MOCK, listDir } from './docs.mjs';

const table = (text, label) => text.match(new RegExp(`^\\| ${label}[^|]*\\| ([^|]+) \\|`, 'm'))?.[1].trim() ?? '';
const n = (s) => parseFloat(String(s).replace(/,/g, '')) || 0;

export async function statsAndHealth({ spikeReports }) {
  const { INVENTORY } = await import(path.join(MOCK, 'src/pages/inventory.js'));
  const { PERSONAS } = await import(path.join(MOCK, 'src/personas/personas.js'));
  const kit = fs.readdirSync(path.join(MOCK, 'src/ui-kit'), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('_') && fs.existsSync(path.join(MOCK, 'src/ui-kit', d.name, 'index.jsx'))).length;
  const ext = read('db/EXTRACT-REPORT.md'), merge = read('catalogs/MERGE-REPORT.md'), bo = read('19-build-order.md');
  const wu = JSON.parse(fs.readFileSync(path.join(DOCS, 'tools/work-units/work-units.json'), 'utf8'));
  const total = bo.match(/\*\*([\d.]+) session-days\*\* over \*\*(\d+) units\*\*/);
  const features = listDir('features').filter((f) => /\/(F\d\d-|S1-)/.test(f) && !/mock-coverage/.test(f)).length;
  const stats = {
    routes: INVENTORY.length, personas: PERSONAS.length, components: kit,
    diagramsArch: listDir('diagrams').filter((f) => /\/A\d+/.test(f)).length, diagramsFlows: listDir('diagrams/flows').filter((f) => /FL\d+/.test(f)).length, diagramsJobs: listDir('diagrams/jobs').filter((f) => !/README/.test(f)).length,
    featureDocs: features, adrs: listDir('adr').filter((f) => !/addendum/.test(f)).length, spikeBriefs: listDir('spikes').filter((f) => /\/S\d+-/.test(f)).length, spikeReports,
    tables: n(table(ext, 'Tables parsed')), columns: n(table(ext, 'Columns')), atoms: n(table(merge, 'Permission atoms \\(merged\\)')), events: n(table(merge, 'Events \\(merged\\)')), entitlements: n(table(merge, 'Plan entitlement keys')),
    workUnits: total ? Number(total[2]) : wu.units.length, sessionDays: total ? Number(total[1]) : 0, criticalPathUnits: wu.critical_path.length, criticalPathDays: wu.critical_path_days,
  };
  stats.diagrams = stats.diagramsArch + stats.diagramsFlows + stats.diagramsJobs;
  const cnt = (label) => n(table(merge, label));
  const row = (id, label, value, ok, source, note) => ({ id, label, value: String(value), tone: ok ? 'success' : 'warning', source, note });
  const health = {
    items: [
      row('merge-atoms', 'Open atom conflicts', cnt('Open atom/entitlement conflicts'), cnt('Open atom/entitlement conflicts') === 0, 'catalogs/MERGE-REPORT.md', 'catalogs/tools/merge.py'),
      row('merge-events', 'Open event conflicts', cnt('Open event conflicts'), cnt('Open event conflicts') === 0, 'catalogs/MERGE-REPORT.md', 'catalogs/tools/merge.py'),
      row('merge-valid', 'Catalogue validation errors', table(merge, 'Validation errors'), /^0, 0$/.test(table(merge, 'Validation errors')), 'catalogs/MERGE-REPORT.md', 'atoms, events'),
      row('merge-unresolved', 'Unresolved catalogue items', cnt('Unresolved items total'), cnt('Unresolved items total') === 0, 'catalogs/MERGE-REPORT.md', 'merge.py'),
      row('merge-style', 'Event style warnings', cnt('Style warnings'), cnt('Style warnings') === 0, 'catalogs/MERGE-REPORT.md', 'verb tense'),
      row('wu-problems', 'Work-unit parse problems', wu.problems.length, wu.problems.length === 0, 'tools/work-units/work-units.json', 'tools/work-units/build.py'),
      row('wu-conflicts', 'Work-unit file conflicts', wu.file_conflicts.length, wu.file_conflicts.length === 0, 'tools/work-units/work-units.json', 'parallel units editing one file'),
      row('wu-sync', 'Build order matches JSON', `${stats.workUnits} / ${wu.units.length} units`, stats.workUnits === wu.units.length, '19-build-order.md', 'header total vs generated JSON'),
      row('db-extract', 'Tables extracted', stats.tables, stats.tables > 0, 'db/EXTRACT-REPORT.md', `generated ${ext.match(/^Generated (\S+)/m)?.[1] || 'n/a'}`),
    ],
    commands: [
      { label: 'Rebuild the permission and event catalogues', cmd: 'python3 catalogs/tools/merge.py', cwd: 'draqen/docs' },
      { label: 'Rebuild the build order and work units', cmd: 'python3 tools/work-units/build.py', cwd: 'draqen/docs' },
      { label: 'Rebuild the database explorer, ER and tables', cmd: 'bash db/build.sh', cwd: 'draqen/docs' },
      { label: 'Refresh this hub manifest', cmd: 'npm run hub:sync', cwd: 'draqen/draqen-mock-ui' },
    ],
  };
  const personas = [['admin', 'Everything: Admin menu, matrices, rules'], ['developer', 'No Admin items; /admin/roles shows 403'], ['support_agent', 'Support queue and ticket workspace'], ['customer_user', 'Customer portal shell only'], ['superadmin', 'Instance console, licences, ban preview']]
    .map(([id, hint]) => ({ id, title: PERSONAS.find((p) => p.id === id).label, hint, url: `/?persona=${id}#/` }));
  const plans = [['Free', 'Pro features show a lock'], ['Pro', 'Cycles, roadmap, dashboards'], ['Plus', 'Customers, SLA, automation'], ['Enterprise', 'Audit, retention, blueprints, SSO']].map(([id, hint]) => ({ id, title: `${id} plan`, hint, url: `/?plan=${id}#/` }));
  return { stats, health, personas, plans };
}

/** Steps of the ten-minute demo in mock/REVIEW.md. */
export function tourSteps() {
  const sec = read('mock/REVIEW.md').split(/^## Ten-minute demo$/m)[1]?.split(/^## /m)[0] || '';
  const clean = (s) => s.replace(/`/g, '').replace(/\*\*/g, '').replace(/an "Available on ([^"]+)" lock/g, 'a plan lock ($1)');
  return [...sec.matchAll(/^(\d+)\. \*\*(\d+:\d+) ([^*]+?)\.?\*\* (.+)$/gm)].map((m) => ({ n: Number(m[1]), time: m[2], title: clean(m[3]), text: clean(m[4]) }));
}
