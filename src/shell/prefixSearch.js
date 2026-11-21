/** Prefix search sources for the command menu (`i `, `p `, `u `, `t `, `l `, `f `, `d `). */
export const PREFIXES = { i: 'issues', p: 'projects', u: 'people', t: 'teams', l: 'labels', f: 'favorites', d: 'dashboards' };

export function parseQuery(q) {
  const m = /^([ipultfd])\s(.*)$/i.exec(q);
  return m ? { prefix: PREFIXES[m[1].toLowerCase()], text: m[2].trim() } : { prefix: null, text: q.trim() };
}

const has = (s, t) => !t || s.toLowerCase().includes(t.toLowerCase());

/** @returns {{id:string,label:string,hint?:string,to:string}[]} */
export function searchEntities(prefix, text, d) {
  const lim = (a) => a.slice(0, 12);
  switch (prefix) {
    case 'issues': return lim(d.issues.filter((i) => has(`${i.key} ${i.title}`, text)).map((i) => ({ id: i.id, label: `${i.key}  ${i.title}`, to: `/issue/${i.key}` })));
    case 'projects': return lim(d.projects.filter((p) => has(p.name, text)).map((p) => ({ id: p.id, label: p.name, hint: p.health, to: `/project/${p.id}` })));
    case 'people': return lim(d.members.filter((m) => has(m.name, text)).map((m) => ({ id: m.id, label: m.name, hint: m.role, to: '/admin/members' })));
    case 'teams': return lim(d.teams.filter((t) => has(t.name, text)).map((t) => ({ id: t.id, label: t.name, hint: t.key, to: `/team/${t.key}/issues` })));
    case 'labels': return lim(d.labels.filter((l) => has(l.name, text)).map((l) => ({ id: l.id, label: l.name, to: `/search?label=${l.id}` })));
    case 'dashboards': return lim(d.dashboards.filter((x) => has(x.name, text)).map((x) => ({ id: x.id, label: x.name, to: `/dashboard/${x.id}` })));
    case 'favorites': return lim(d.favorites.filter((f) => has(f.label, text)));
    default: return [];
  }
}
