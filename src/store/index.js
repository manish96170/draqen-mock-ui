import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { entities } from './entitySlices.js';
import { settingsSlice, uiSlice, saveSettings } from './settingsSlice.js';
import { queryClient } from './queryClient.js';
import { personalSlice, personalActions, persistPersonal } from './personalSlice.js';
import { onPersistentReset } from './usePersistentState.js';
import { setSession } from '../mock-api/index.js';

const issueActions = entities.issues.slice.actions;
const sync = createListenerMiddleware();
sync.startListening({
  matcher: isAnyOf(issueActions.setAll, issueActions.upsertOne, issueActions.upsertMany, issueActions.removeOne),
  effect: (a) => {
    if (issueActions.setAll.match(a)) queryClient.init(a.payload);
    else if (issueActions.upsertOne.match(a)) queryClient.upsert([a.payload]);
    else if (issueActions.upsertMany.match(a)) queryClient.upsert(a.payload);
    else queryClient.remove([a.payload]);
  },
});
sync.startListening({
  actionCreator: settingsSlice.actions.set,
  effect: (_a, { getState }) => { const s = getState().settings; saveSettings(s); setSession({ personaId: s.persona, latency: s.latency, offline: s.offline }); },
});

sync.startListening({ predicate: (a) => a.type.startsWith('personal/') && a.type !== 'personal/reset', effect: (_a, { getState }) => persistPersonal(getState()) });

export function makeStore() {
  const store = configureStore({
    reducer: { ...Object.fromEntries(Object.entries(entities).map(([k, v]) => [k, v.slice.reducer])), settings: settingsSlice.reducer, ui: uiSlice.reducer, personal: personalSlice.reducer },
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }).prepend(sync.middleware),
  });
  onPersistentReset(() => store.dispatch(personalActions.reset()));
  const s = store.getState().settings;
  setSession({ personaId: s.persona, latency: s.latency, offline: s.offline });
  return store;
}
let instance;
/** Created on first use (after kv hydration): the settings slice reads its initial state from the kv store. */
export const getStore = () => (instance ||= makeStore());
export const settingsActions = settingsSlice.actions;
export const uiActions = uiSlice.actions;
export { personalActions };
export { entities };
export { sel } from './selectors.js';
