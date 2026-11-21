import { lazy } from 'react';
import { INVENTORY } from './inventory.js';
import { PageStub } from './PageStub.jsx';

/** Auto-discovered pages: src/pages/<id>/page.jsx (default export). */
const loaders = import.meta.glob('./*/page.jsx');
const lazyCache = {};
export const PAGES = INVENTORY.map((p) => {
  const loader = loaders[`./${p.id}/page.jsx`];
  const Component = loader ? (lazyCache[p.id] ||= lazy(loader)) : null;
  return { ...p, status: loader ? (p.reference ? 'reference' : 'built') : 'stub', Component, usedComponents: p.uses };
});

export const pageById = (id) => PAGES.find((p) => p.id === id);
export { PageStub };
