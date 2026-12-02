import { useDispatch, useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { personalActions, uiActions } from '../../store/index.js';

/** Drafts (spec issue-list-surfaces 1.3): the user's unfinished issues, newest first, with Resume and Delete. Drafts never count as issues. */
export default function DraftsPage() {
  const dispatch = useDispatch();
  const toast = useToast();
  const drafts = useSelector((s) => s.personal.drafts).toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const resume = (d) => { dispatch(uiActions.patch({ createOpen: true, createTemplates: false, createPrefill: { teamKey: d.teamKey, title: d.title } })); dispatch(personalActions.removeDraft(d.id)); };
  const del = (d) => { dispatch(personalActions.removeDraft(d.id)); toast.push({ title: 'Draft deleted', undo: () => dispatch(personalActions.addDraft(d)) }); };
  const columns = [
    { id: 'title', header: 'Title', render: (d) => d.title || 'Untitled' }, { id: 'team', header: 'Team', render: (d) => d.teamKey },
    { id: 'updated', header: 'Updated', render: (d) => d.updatedAt.slice(0, 10) },
    { id: 'act', header: 'Actions', align: 'end', render: (d) => <><Button size="sm" onClick={() => resume(d)}>Resume</Button> <Button size="sm" variant="ghost" onClick={() => del(d)}>Delete</Button></> },
  ];
  return (
    <ListPage title="Drafts" subtitle={<span className="dq-tabular">{drafts.length}</span>}>
      {drafts.length ? <SimpleTable label="Drafts" columns={columns} rows={drafts} /> : <EmptyState icon="inbox" title="No drafts" description="Unfinished issues you close with Esc are kept here for 7 days." />}
    </ListPage>
  );
}
