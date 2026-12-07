export const WORKSPACE = { id: 'ws-1', name: 'Acme Robotics', key: 'ACME', accent: null, defaultLang: 'en', timezone: 'UTC' };

export const TEAMS = [
  { id: 't-eng', key: 'ENG', name: 'Engineering', color: '#5E6AD2', workflowId: 'wf-software' },
  { id: 't-dsn', key: 'DSN', name: 'Design', color: '#8E4EC6', workflowId: 'wf-simple' },
  { id: 't-sup', key: 'SUP', name: 'Support', color: '#30A46C', workflowId: 'wf-support' },
  { id: 't-ops', key: 'OPS', name: 'Operations', color: '#F76B15', workflowId: 'wf-software' },
];

const m = (n, name, role, teams) => ({ id: `m-${n}`, name, email: `${name.split(' ')[0].toLowerCase()}@acme.test`, role, teamIds: teams, type: 'staff' });
export const MEMBERS = [
  m(1, 'Ada Lovelace', 'Admin', ['t-eng', 't-dsn', 't-sup', 't-ops']),
  m(2, 'Linus Torvalds', 'Developer', ['t-eng']),
  m(3, 'Grace Hopper', 'Developer lead', ['t-eng', 't-ops']),
  m(4, 'Margaret Hamilton', 'QA', ['t-eng']),
  m(5, 'Katherine Johnson', 'PM', ['t-eng', 't-dsn']),
  m(6, 'Alan Turing', 'Developer', ['t-eng', 't-ops']),
  m(7, 'Sam Reyes', 'Support agent', ['t-sup']),
  m(8, 'Priya Nair', 'Support lead', ['t-sup']),
  m(9, 'Noor Khan', 'Viewer', ['t-eng', 't-dsn']),
  m(10, 'Hedy Lamarr', 'Designer', ['t-dsn']),
  m(11, 'Tim Berners', 'Developer', ['t-ops', 't-eng']),
  m(12, 'Ravi Patel', 'QA', ['t-eng', 't-ops']),
];

export const LABELS = [
  ['bug', '#E5484D'], ['feature', '#5E6AD2'], ['improvement', '#0DA5C2'], ['perf', '#F76B15'], ['ux', '#8E4EC6'],
  ['security', '#C62A2F'], ['docs', '#8A9099'], ['customer', '#30A46C'], ['tech-debt', '#D9960B'], ['mobile', '#0DA5C2'],
].map(([name, color], i) => ({ id: `lb-${i + 1}`, name, color }));

export const CUSTOMERS = [
  ['Globex', 'Enterprise'], ['Initech', 'Business'], ['Umbrella Corp', 'Enterprise'], ['Hooli', 'Business'], ['Stark Industries', 'Enterprise'],
  ['Wayne Enterprises', 'Business'], ['Soylent', 'Starter'], ['Wonka', 'Starter'], ['Cyberdyne', 'Enterprise'], ['Tyrell', 'Business'],
  ['Oscorp', 'Starter'], ['Pied Piper', 'Starter'],
].map(([name, tier], i) => ({
  id: `c-${i + 1}`, name, tier, domain: `${name.toLowerCase().replace(/\W/g, '')}.test`,
  contacts: [{ id: `ct-${i + 1}a`, name: `${name.split(' ')[0]} Admin`, role: 'admin' }, { id: `ct-${i + 1}b`, name: `${name.split(' ')[0]} User`, role: 'user' }],
}));
