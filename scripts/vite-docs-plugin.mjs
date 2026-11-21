// Serves the standalone database explorer and doc assets from ../docs on the same origin (dev, preview) and copies them into dist on build.
//   /hub/ -> /#/hub   /db/explorer/   /browser-db/ (browser-side local-first store explorer)   /db/<assets>   /files/<whitelisted data files>   /data-model|db/**/*.md -> SPA doc viewer
import fs from 'node:fs';
import path from 'node:path';

const DOCS = path.resolve('../docs');
const FILES = { 'pricing-model.csv': 'pricing-model.csv', 'work-units.csv': 'tools/work-units/work-units.csv', 'work-units.json': 'tools/work-units/work-units.json', 'permissions.merged.yaml': 'catalogs/permissions.merged.yaml', 'events.merged.yaml': 'catalogs/events.merged.yaml' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.csv': 'text/plain; charset=utf-8', '.yaml': 'text/plain; charset=utf-8' };
const ASSET_EXT = new Set(['.html', '.png', '.json', '.css', '.js', '.svg']);

/** Opens relative .md links of the explorer in the SPA doc viewer (new tab) instead of a raw markdown download. */
const BRIDGE = `<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');if(!/\\.md(#|$)/.test(h)||/^[a-z]+:/i.test(h))return;e.preventDefault();var p=new URL(h,location.href).pathname.replace(/^\\//,'').replace(/\\.md$/,'').split('/').join('--');window.open('/#/diagram/'+p,'_blank','noopener')},true)</script>`;
export const explorerHtml = () => fs.readFileSync(path.join(DOCS, 'db/explorer/index.html'), 'utf8').replace(/<\/body>/i, `${BRIDGE}</body>`);

export const browserDbHtml = () => fs.readFileSync(path.join(DOCS, 'browser-db/index.html'), 'utf8');

const inside = (base, p) => { const r = path.relative(base, p); return r && !r.startsWith('..') && !path.isAbsolute(r); };

function handler(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const url = new URL(req.url || '/', 'http://x');
  const p = decodeURIComponent(url.pathname);
  const send = (type, body, cache = 'no-cache') => { res.statusCode = 200; res.setHeader('Content-Type', type); res.setHeader('Cache-Control', cache); res.end(req.method === 'HEAD' ? undefined : body); };
  const go = (to, code = 302) => { res.statusCode = code; res.setHeader('Location', to); res.end(); };
  if (p === '/hub' || p === '/hub/' || p === '/hub/index.html') return go('/#/hub');
  if (p === '/db/explorer') return go('/db/explorer/', 301);
  if (p === '/db/explorer/' || p === '/db/explorer/index.html') return send(TYPES['.html'], explorerHtml());
  if (p === '/browser-db') return go('/browser-db/', 301);
  if (p === '/browser-db/' || p === '/browser-db/index.html') return send(TYPES['.html'], browserDbHtml());
  if (p.startsWith('/browser-db/screens/')) {
    const abs = path.join(DOCS, p);
    if (inside(path.join(DOCS, 'browser-db/screens'), abs) && path.extname(abs) === '.png' && fs.existsSync(abs)) return send(TYPES['.png'], fs.readFileSync(abs));
  }
  const mdDoc = p.match(/^\/((?:db\/(?:er|tables)|data-model)\/[^/]+|db\/[^/]+)\.md$/);
  if (mdDoc && fs.existsSync(path.join(DOCS, `${mdDoc[1]}.md`))) return go(`/#/diagram/${mdDoc[1].replaceAll('/', '--')}`);
  const file = p.match(/^\/files\/([^/]+)$/);
  if (file && FILES[file[1]]) return send(TYPES[path.extname(file[1])] || 'text/plain', fs.readFileSync(path.join(DOCS, FILES[file[1]])));
  if (p.startsWith('/db/')) {
    const abs = path.join(DOCS, p);
    if (inside(path.join(DOCS, 'db'), abs) && ASSET_EXT.has(path.extname(abs)) && fs.existsSync(abs) && fs.statSync(abs).isFile()) return send(TYPES[path.extname(abs)], fs.readFileSync(abs));
  }
  next();
}

function copyAssets(outDir) {
  const put = (rel, body) => { const to = path.join(outDir, rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, body); };
  put('db/explorer/index.html', explorerHtml());
  put('browser-db/index.html', browserDbHtml());
  const bdbScreens = path.join(DOCS, 'browser-db/screens');
  if (fs.existsSync(bdbScreens)) for (const f of fs.readdirSync(bdbScreens)) if (path.extname(f) === '.png') put(`browser-db/screens/${f}`, fs.readFileSync(path.join(bdbScreens, f)));
  const screens = path.join(DOCS, 'db/screens');
  if (fs.existsSync(screens)) for (const f of fs.readdirSync(screens)) if (ASSET_EXT.has(path.extname(f))) put(`db/screens/${f}`, fs.readFileSync(path.join(screens, f)));
  for (const [name, rel] of Object.entries(FILES)) put(`files/${name}`, fs.readFileSync(path.join(DOCS, rel)));
}

export const docsServer = () => ({
  name: 'draqen-docs-server',
  configureServer: (s) => { s.middlewares.use(handler); },
  configurePreviewServer: (s) => { s.middlewares.use(handler); },
  writeBundle: (opts) => { copyAssets(opts.dir || path.resolve('dist')); },
});
