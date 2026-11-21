import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';

/** One entity slice per collection (createEntityAdapter). */
export function makeEntitySlice(name, adapter = createEntityAdapter()) {
  const slice = createSlice({
    name, initialState: adapter.getInitialState(),
    reducers: { setAll: adapter.setAll, upsertOne: adapter.upsertOne, upsertMany: adapter.upsertMany, removeOne: adapter.removeOne },
  });
  return { slice, adapter, selectors: adapter.getSelectors((s) => s[name]) };
}

export const COLLECTION_NAMES = ['workspace', 'teams', 'members', 'labels', 'customers', 'issueTypes', 'workflows', 'statuses', 'projects', 'cycles', 'issues', 'comments',
  'attachments', 'worklogs', 'tickets', 'kbArticles', 'docs', 'notifications', 'audit', 'rules', 'webhooks', 'dashboards'];

export const entities = Object.fromEntries(COLLECTION_NAMES.map((n) => [n, makeEntitySlice(n)]));
