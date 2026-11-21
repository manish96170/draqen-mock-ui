import { useRouter, resolve } from '../router/index.jsx';
import { PAGES } from '../pages/index.js';

/** Breadcrumb trail from the matched page (area > title > param). */
export function useCrumbs() {
  const { path } = useRouter();
  const hit = resolve(PAGES, path);
  if (!hit) return [{ label: 'Draqen' }];
  const { route, params } = hit;
  const trail = [{ label: route.area, href: '#/' }];
  if (params.team) trail.push({ label: params.team });
  trail.push({ label: params.key || route.title });
  return trail;
}
