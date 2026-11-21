import { Banner } from '../../ui-kit/Banner/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';

/** What replaces the Files tab when code cannot be shown: repo not opted in, loading, or the viewer's provider account is not linked / needs renewal. Returns null when the diff may render. */
export function filesGate({ pr, repo, gate, diff }) {
  if (!repo?.codeAccess) return <Banner tone="warning" title="Code access is not enabled for this repository">Enable it for {pr.repo} under Repositories and code access, or open the pull request in the provider.</Banner>;
  if (gate.banner) return <Banner tone={gate.banner.tone} title={gate.banner.title} action={<Button size="sm" onClick={() => { window.location.hash = '#/preferences/code-reviews'; }}>Connected accounts</Button>}>{gate.banner.text}</Banner>;
  if (diff.loading) return <EmptyState icon="code" title="Loading diff…" />;
  return null;
}
