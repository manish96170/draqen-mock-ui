import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { entities } from './entitySlices.js';
import { settingsSlice, uiSlice, saveSettings } from './settingsSlice.js';
import { queryClient } from './queryClient.js';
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

export function makeStore() {
  const store = configureStore({
    reducer: { ...Object.fromEntries(Object.entries(entities).map(([k, v]) => [k, v.slice.reducer])), settings: settingsSlice.reducer, ui: uiSlice.reducer },
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }).prepend(sync.middleware),
  });
  const s = store.getState().settings;
  setSession({ personaId: s.persona, latency: s.latency, offline: s.offline });
  return store;
}
export const store = makeStore();
export const settingsActions = settingsSlice.actions;
export const uiActions = uiSlice.actions;
export { entities };
export { sel } from './selectors.js';
