import { Suspense, useEffect } from 'react';
import { PAGES, PageStub } from '../pages/index.js';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { EntitlementLock } from '../ui-kit/EntitlementLock/index.jsx';
import { ForbiddenScreen } from './SystemScreens.jsx';
import { Skeleton } from '../ui-kit/Skeleton/index.jsx';
import { useSelector } from 'react-redux';
import { SettingsShell } from '../pages/settings-shell/index.jsx';
import { personaById } from '../personas/index.js';
import { ALIASES } from '../pages/aliases.js';
import { useNavigate } from '../router/index.jsx';

const SETTINGS_AREAS = new Set(['Admin', 'Personal', 'Settings']);

/** Wraps a page with permission, entitlement and persona-kind guards. */
function Alias({ to, params }) {
  const nav = useNavigate();
  const dest = to.replace(/:(\w+)/g, (_, k) => params[k] ?? '');
  useEffect(() => { nav(dest, { replace: true }); }, [nav, dest]);
  return null;
}

function PageFrame({ page, params, query }) {
  const { can } = useCapabilities();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const status = useSelector((s) => s.ui.status);
  if (persona.kind !== 'staff' && page.kind !== 'customer' && page.id !== 'design-map' && !page.open) {
    return <ForbiddenScreen what={page.title} />;
  }
  if (!can(page.perm)) return <ForbiddenScreen what={page.title} />;
  if (!page.Component && ALIASES[page.id]) return <Alias to={ALIASES[page.id]} params={params} />;
  if (status !== 'ready') return <div style={{ padding: 24 }}><Skeleton lines={6} height={16} /></div>;
  const body = page.Component
    ? <Suspense fallback={<div style={{ padding: 24 }}><Skeleton lines={4} height={16} /></div>}><page.Component params={params} query={query} /></Suspense>
    : <PageStub page={page} />;
  const framed = <EntitlementLock feature={page.feature}>{body}</EntitlementLock>;
  return SETTINGS_AREAS.has(page.area) ? <SettingsShell>{framed}</SettingsShell> : framed;
}

export const ROUTES = PAGES.map((page) => ({ path: page.path, render: ({ params, query }) => <PageFrame key={page.id + JSON.stringify(params)} page={page} params={params} query={query} /> }));
