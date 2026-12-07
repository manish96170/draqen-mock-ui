import { useSelector } from 'react-redux';
import { PeekIssue } from './PeekIssue.jsx';
import { GatePromptDialog } from '../ui-kit/GatePromptDialog/index.jsx';
import { useRefs } from '../store/useRefs.js';
import { useIssueActions } from '../store/useIssueActions.js';

/** Issue peek for list hosts that have no peek of their own (project pages): the same panel as the team page, refs of the issue's team. */
export function ProjectPeek({ id, onClose }) {
  const teamId = useSelector((s) => s.issues.entities[id]?.teamId);
  const refs = useRefs(teamId);
  const { update, gate } = useIssueActions();
  return <><PeekIssue id={id} refs={refs} onClose={onClose} onUpdate={update} /><GatePromptDialog {...gate} /></>;
}
