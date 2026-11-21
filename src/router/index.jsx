import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

/** Hash router (~80 lines). Paths look like `/team/ENG/issues`; params via `:name`. */
const RouterContext = createContext({ path: '/', query: {}, navigate: () => {} });

const parse = () => {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#/, '') || '/';
  const [p, q = ''] = h.split('?');
  return { path: p || '/', query: Object.fromEntries(new URLSearchParams(q)) };
};

export function compilePattern(pattern) {
  const keys = [];
  const re = new RegExp(`^${pattern.replace(/\/:(\w+)/g, (_, k) => { keys.push(k); return '/([^/]+)'; })}/?$`);
  return { re, keys };
}

/** @returns {{params:Record<string,string>}|null} */
export function matchRoute(pattern, path) {
  const { re, keys } = compilePattern(pattern);
  const m = re.exec(path);
  return m ? { params: Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) } : null;
}

export function resolve(routes, path) {
  for (const r of routes) { const m = matchRoute(r.path, path); if (m) return { route: r, params: m.params }; }
  return null;
}

export function RouterProvider({ children }) {
  const [loc, setLoc] = useState(parse);
  useEffect(() => {
    const on = () => setLoc(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const navigate = useCallback((to, { replace } = {}) => {
    if (replace) history.replaceState(null, '', `#${to}`); else location.hash = to;
    setLoc(parse());
  }, []);
  const value = useMemo(() => ({ ...loc, navigate }), [loc, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export const useRouter = () => useContext(RouterContext);
export const useNavigate = () => useContext(RouterContext).navigate;

export function Link({ to, children, ...rest }) {
  const { navigate } = useRouter();
  return <a href={`#${to}`} onClick={(e) => { if (!e.metaKey && !e.ctrlKey && e.button === 0) { e.preventDefault(); navigate(to); } }} {...rest}>{children}</a>;
}

/** Render the first matching route's element. `routes`: [{path, render({params, query})}] */
export function Routes({ routes, fallback = null }) {
  const { path, query } = useRouter();
  const hit = resolve(routes, path);
  return hit ? hit.route.render({ params: hit.params, query, path }) : fallback;
}
