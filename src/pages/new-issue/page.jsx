import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Skeleton } from '../../ui-kit/Skeleton/index.jsx';
import { uiActions } from '../../store/index.js';
import { useNavigate } from '../../router/index.jsx';

const KEYS = { title: 'title', description: 'description', assignee: 'assigneeId', team: 'teamKey' };

/** Create-by-URL: #/new?title=&team=&description=&assignee=&labels= opens the global modal prefilled over the team list. */
export default function NewIssue({ query }) {
  const dispatch = useDispatch();
  const nav = useNavigate();
  useEffect(() => {
    const prefill = Object.fromEntries(Object.entries(KEYS).filter(([q]) => query[q]).map(([q, k]) => [k, query[q]]));
    if (prefill.description) prefill.description = `<p>${prefill.description}</p>`;
    dispatch(uiActions.patch({ createOpen: true, createPrefill: prefill, createTemplates: false }));
    nav(`/team/${query.team || 'ENG'}/issues`, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <Skeleton lines={3} height={16} />;
}
