import { useSelector } from 'react-redux';
import { PeekPanel } from '../../ui-kit/PeekPanel/index.jsx';
import { SafeHtml } from '../../ui-kit/_core/SafeHtml.jsx';
import { IssueProperties } from '../../ui-kit/IssueProperties/index.jsx';
import { useNavigate } from '../../router/index.jsx';

/** Peek panel: summary + inline-editable properties for the focused issue. */
export function PeekIssue({ id, refs, onClose, onUpdate }) {
  const issue = useSelector((s) => s.issues.entities[id]);
  const nav = useNavigate();
  if (!issue) return null;
  return (
    <PeekPanel title={issue.key} onClose={onClose} onOpenFull={() => nav(`/issue/${issue.key}`)}>
      <div style={{ padding: 16, display: 'grid', gap: 16 }}>
        <h2 style={{ fontSize: 'var(--dq-f18)', fontWeight: 600 }}>{issue.title}</h2>
        <SafeHtml html={issue.description} />
        <IssueProperties issue={issue} statuses={refs.statuses} members={refs.members} labels={refs.labels} projects={refs.projects} cycles={refs.cycles} onChange={(p) => onUpdate(id, p)} />
      </div>
    </PeekPanel>
  );
}
