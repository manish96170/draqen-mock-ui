export const SESSIONS = [
  { id: 's1', device: 'Chrome on macOS', where: 'Berlin, DE', seen: 'Now', current: true },
  { id: 's2', device: 'Safari on iPhone', where: 'Berlin, DE', seen: '2 hours ago' },
  { id: 's3', device: 'Firefox on Windows', where: 'London, UK', seen: '3 days ago' },
];
export const newKey = (name) => { const raw = Math.random().toString(36).slice(2, 14); return { id: `k-${raw}`, name, token: `dq_pat_${raw}`, masked: `dq_pat_••••${raw.slice(-4)}` }; };
