import fs from 'node:fs';
import path from 'node:path';
import { DOCS, read, exists, listDir } from './docs.mjs';
import { Q } from './questions.mjs';

const VERDICT = /^(GO-WITH-FALLBACK|GO-WITH-CHANGES|NO-GO|GO|PASS|PENDING|NOT RUN)/i;

/** One card per row of the go/no-go table in docs/spikes/README.md (verdict chip from its Result column). */
export function spikeCards() {
  const text = read('spikes/README.md');
  const box = {};
  for (const m of text.matchAll(/^\| \[(S\d+)-[^\]]+\]\([^)]*\) \| ([^|]+) \| ([^|]+) \|/gm)) box[m[1]] = { name: m[2].trim(), time: m[3].trim() };
  const briefs = listDir('spikes').filter((f) => /\/S\d+-/.test(f));
  const rows = [...text.matchAll(/^\| (\d+b?) \| (S\d+b?) ([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|$/gm)];
  return rows.map((m) => {
    const sid = m[2], result = m[7].trim();
    const raw = (result.match(/\*\*([^*]+)\*\*/)?.[1] || result).trim();
    const verdict = (raw.match(VERDICT)?.[1] || 'PENDING').toUpperCase().replace(/\s+/g, ' ');
    const open = /pending|not run/i.test(verdict);
    const needsReal = /real[- ]aws|real[- ]browser|Firefox|WebKit|Neon parity|PENDING/i.test(result) && !open && !/^(S3|S5)$/.test(sid);
    const status = open ? 'pending' : needsReal ? 'unverified' : 'draft';
    const report = path.basename(m[8].replace(/`/g, '').trim().split(' ')[0]);
    const brief = briefs.find((b) => b.split('/').pop().startsWith(`${sid}-`));
    const items = [];
    if (brief) items.push({ rel: brief, hint: 'brief' });
    const rrel = `spikes/reports/${report}`;
    if (/\.md$/.test(report) && exists(rrel)) items.push({ rel: rrel, hint: 'report' });
    const b = box[sid] || {};
    return {
      id: `spike-${sid.toLowerCase()}`, step: 'spikes', title: `${sid} ${(b.name || m[3].trim()).replace(/\s+/g, ' ')}`,
      purpose: m[5].trim().replace(/\s+/g, ' ').slice(0, 170), why: raw.replace(/^[A-Z-]+[^:]*:\s*/, '').slice(0, 220) || `Verdict: ${verdict}.`,
      q: Q.spike, items, status, verdict, statusNote: `Time box ${b.time || 'n/a'}`,
    };
  });
}

export const spikeReportCount = () => (fs.existsSync(path.join(DOCS, 'spikes/reports')) ? fs.readdirSync(path.join(DOCS, 'spikes/reports')).filter((f) => f.endsWith('.md')).length : 0);
