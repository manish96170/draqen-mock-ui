export const LAYERS = [{ id: 'workspace', label: 'Workspace default' }, { id: 'team', label: 'Team' }, { id: 'type', label: 'Issue type' }, { id: 'teamtype', label: 'Team + type' }];

/** Layer keys that apply, from broadest to narrowest, for a scope selection. */
export const chain = (layer, team, type) => {
  const all = [['workspace', 'ws'], ['team', `team:${team}`], ['type', `type:${type}`], ['teamtype', `tt:${team}:${type}`]];
  return all.slice(0, LAYERS.findIndex((l) => l.id === layer) + 1);
};

/** Effective value + source of one field cell for the selected layer. */
export function effective(cfg, base, fieldId, prop, keys) {
  let value = base[prop];
  let from = 'Product default';
  keys.forEach(([name, k]) => { const o = cfg[k]?.[fieldId]; if (o && prop in o) { value = o[prop]; from = name; } });
  const here = keys.at(-1)[1];
  const own = cfg[here]?.[fieldId] && prop in cfg[here][fieldId];
  return { value, source: own ? 'overridden' : 'inherited', from };
}
