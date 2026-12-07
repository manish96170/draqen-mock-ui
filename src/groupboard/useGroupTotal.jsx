import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GroupTotal } from '../ui-kit/GroupTotal/index.jsx';
import { personalActions } from '../store/index.js';
import { sel } from '../store/selectors.js';
import { configOf } from '../actions/teamConfig.js';
import { totalState, effectiveMode } from '../store/groupTotal.js';

/**
 * Group total toggle (F08b section 6) for the teams a list or board covers: the user's override lives in personal state (`display.groupTotal`),
 * the toggle is hidden when no team has estimates and disabled with a tooltip when the scale differs between teams.
 * `ctl` = {value, set} lets a page with its own display default own the value.
 * `render({ count, est, unest })` returns the header number.
 */
export function useGroupTotal(teamIds, ctl) {
  const dispatch = useDispatch();
  const teams = useSelector(sel.teams.selectAll);
  const own = useSelector((s) => s.personal.display.groupTotal) || 'count';
  const pref = ctl?.value || own;
  const key = [...new Set(teamIds)].sort().join(',');
  const st = useMemo(() => totalState(key.split(',').filter(Boolean).map((id) => configOf(teams.find((t) => t.id === id)).scale)), [key, teams]);
  const mode = effectiveMode(pref, st.state);
  const toggle = () => { const next = pref === 'estimate' ? 'count' : 'estimate'; if (ctl) ctl.set(next); else dispatch(personalActions.setDisplay({ groupTotal: next })); };
  const render = ({ count, est, unest }) => <GroupTotal count={count} est={est} unest={unest} mode={mode} state={st.state} reason={st.reason} onToggle={toggle} />;
  return { render, mode, state: st.state };
}
