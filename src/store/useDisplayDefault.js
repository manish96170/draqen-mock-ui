import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { personalActions, settingsActions } from './index.js';
import { personaById } from '../personas/personas.js';
import { scopeOf, canSetDefault, snapshot, applyDefault, commitDefault } from './displayDefault.js';

const NONE = [];

/**
 * Display default of one team tab (F08b section 5): the effective display (default, then the user's own override), Reset to default and Set as default.
 * `loaded` is the version this page last read; the stale-version conflict is simulated with the review toolbar switch (a "second lead" writes first).
 */
export function useDisplayDefault(teamId, view) {
  const dispatch = useDispatch();
  const store = useStore();
  const scope = scopeOf(teamId, view);
  const persona = personaById(useSelector((s) => s.settings.persona));
  const offline = useSelector((s) => s.settings.offline);
  const def = useSelector((s) => s.personal.teamDefaults[scope]);
  const over = useSelector((s) => s.personal.displayOver[scope]) || NONE;
  const display = useSelector((s) => s.personal.display);
  const [loaded, setLoaded] = useState({ scope, v: def?.version ?? 0 });
  const [dialog, setDialog] = useState(false);
  useEffect(() => { if (loaded.scope !== scope) setLoaded({ scope, v: def?.version ?? 0 }); }, [scope]); // eslint-disable-line react-hooks/exhaustive-deps
  const expected = loaded.scope === scope ? loaded.v : def?.version ?? 0;
  const effective = useMemo(() => applyDefault(display, def?.display, over), [display, def, over]);
  const mark = (keys) => { if (keys.length) dispatch(personalActions.markOver({ scope, keys })); };
  const reload = () => setLoaded({ scope, v: store.getState().personal.teamDefaults[scope]?.version ?? 0 });
  const commit = (snap) => {
    const st = store.getState();
    if (st.settings.staleDefault) {
      const cur = st.personal.teamDefaults[scope];
      dispatch(personalActions.setTeamDefault({ scope, entry: { display: {}, prefs: {}, ...cur, version: (cur?.version ?? 0) + 1 } }));
      dispatch(settingsActions.set({ staleDefault: false }));
    }
    const r = commitDefault(store.getState().personal.teamDefaults[scope], snap, expected);
    if (r.status === 'ok') { dispatch(personalActions.setTeamDefault({ scope, entry: r.entry })); setLoaded({ scope, v: r.entry.version }); } else if (r.status === 'same') setLoaded({ scope, v: r.entry.version });
    return r;
  };
  return {
    scope, display: effective, def, over, mark, reload, commit, offline, dialog, setDialog,
    canSet: canSetDefault(persona, teamId), snapshot,
    reset: () => dispatch(personalActions.clearOver(scope)),
  };
}
