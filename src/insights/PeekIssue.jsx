import { useSelector } from 'react-redux';
import { PeekPanel } from '../ui-kit/PeekPanel/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { SafeHtml } from '../ui-kit/_core/SafeHtml.jsx';
import { IssueProperties } from '../ui-kit/IssueProperties/index.jsx';
import { useNavigate } from '../router/index.jsx';
import { IssueTimer } from '../timers/IssueTimer.jsx';
import { useIssueMenu } from '../actions/IssueActionsProvider.jsx';

/** Peek panel: summary + inline-editable properties for the focused issue; the header More button opens the issue menu. */
export function PeekIssue({ id, refs, onClose, onUpdate }) {
  const issue = useSelector((s) => s.issues.entities[id]);
  const nav = useNavigate();
  const { openMenu } = useIssueMenu();
  if (!issue) return null;
  const more = <IconButton size="sm" icon="more" label={`Actions for ${issue.key}`} aria-haspopup="menu" onClick={(e) => openMenu({ ids: [id], surface: 'peek', anchor: { rect: e.currentTarget.getBoundingClientRect() } })} />;
  return (
    <PeekPanel title={issue.key} onClose={onClose} onOpenFull={() => nav(`/issue/${issue.key}`)} actions={<><IssueTimer issue={issue} />{more}</>}>
      <div style={{ padding: 16, display: 'grid', gap: 16 }}>
        <h2 style={{ fontSize: 'var(--dq-f18)', fontWeight: 600 }}>{issue.title}</h2>
        <SafeHtml html={issue.description} />
        <IssueProperties issue={issue} statuses={refs.statuses} members={refs.members} labels={refs.labels} projects={refs.projects} cycles={refs.cycles} onChange={(p) => onUpdate(id, p)} />
      </div>
    </PeekPanel>
  );
}
