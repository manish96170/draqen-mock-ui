import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { ActionMenu } from '../ui-kit/ActionMenu/index.jsx';
import { useReviews, providerUrl } from '../store/useReviews.js';
import { menuFor } from './registry/index.js';
import { makeHandlers } from './handlers.js';

/** The open issue menu: rebuilt from the store on every change so checkmarks and labels stay current while a multi-select submenu is open. */
export default function MenuHost({ menu, rt, onClose, more }) {
  useSelector((s) => s.issues.entities); useSelector((s) => s.personal); useSelector((s) => s.labels.ids);
  const { prs } = useReviews();
  const h = useMemo(() => makeHandlers(rt, menu.ids), [rt, menu.ids]);
  const first = rt.getState().issues.entities[menu.ids[0]];
  const pr = first && prs.find((p) => p.issueKey === first.key && p.state === 'open');
  const surface = menu.ids.length > 1 ? 'bulk' : menu.surface === 'bulk' ? 'row' : menu.surface;
  const c = rt.buildCtx(menu.ids, surface, { ...menu.opts, moreCycles: !!more.cycles, prUrl: pr ? providerUrl(pr) : '' });
  const full = menuFor(menu.sub && surface === 'detail' ? 'row' : surface, c, h);
  const picked = menu.sub ? full.find((i) => i.id === menu.sub) : null;
  const items = picked?.sub ? picked.sub : { placeholder: surface === 'bulk' ? 'Type a command or search...' : 'Type to filter...', items: full, filter: 'always', pill: menu.ids.length > 1 ? `${menu.ids.length} issues` : undefined };
  const label = picked ? picked.label : menu.ids.length > 1 ? `${menu.ids.length} issues actions` : 'Issue actions';
  return <ActionMenu open anchor={menu.anchor} spec={items} label={label} onClose={onClose} />;
}
