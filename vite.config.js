import { resolve } from 'node:path';
import { defineConfig, searchForWorkspaceRoot } from 'vite';
import react from '@vitejs/plugin-react';
import { docsServer } from './scripts/vite-docs-plugin.mjs';

/** Serve the embedded Ladle build (public/catalog) at /catalog/ instead of the SPA fallback; dev and preview. */
const catalogIndex = () => {
  const mw = (req, _res, next) => { if (/^\/catalog\/?(\?.*)?$/.test(req.url || '')) req.url = '/catalog/index.html'; next(); };
  return { name: 'catalog-index', configureServer: (s) => { s.middlewares.use(mw); }, configurePreviewServer: (s) => { s.middlewares.use(mw); } };
};

/** Baseline response headers for dev and preview. A real CSP is deployment config (see MODERN-WEB-AUDIT.md "Security headers"); report-only CSP is not set here because Vite HMR and Ladle need inline scripts and would log console violations. */
const headers = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };

export default defineConfig({
  plugins: [react(), catalogIndex(), docsServer()],
  worker: { format: 'es' },
  // The ~130 lazy page chunks each carried a JS dependency list in the first-load `pages` chunk (about 9 KB gzip). Keep only the CSS of a lazy chunk in that list; the browser fetches the JS imports natively.
  build: { modulePreload: { resolveDependencies: (_file, deps, { hostType }) => (hostType === 'js' ? deps.filter((d) => d.endsWith('.css')) : deps) } },
  // ../docs, ../*.md and this app's own *.md are read in place (single source of truth) by src/docsrc/sources.js
  server: { headers, fs: { allow: [searchForWorkspaceRoot(process.cwd()), resolve('..')] } },
  preview: { headers },
  test: { environment: 'node', include: ['src/**/*.test.js'] },
});
