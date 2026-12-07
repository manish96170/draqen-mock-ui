import { useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { CommentThread } from '../../ui-kit/CommentThread/index.jsx';
import { IssueProperties } from '../../ui-kit/IssueProperties/index.jsx';
import { GatePromptDialog } from '../../ui-kit/GatePromptDialog/index.jsx';
import { RichTextEditor } from '../../ui-kit/RichTextEditor/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { selectIssueKeyMap } from '../../store/selectors.js';
import { useRefs } from '../../store/useRefs.js';
import { useIssueActions } from '../../store/useIssueActions.js';
import { personaById } from '../../personas/index.js';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useIssueMenu } from '../../actions/IssueActionsProvider.jsx';
import { useIssueKeys } from '../../actions/useIssueKeys.js';
import { useIssueCommands } from '../../actions/useIssueCommands.js';
import { useT } from '../../i18n/index.jsx';
import { useComments } from './useComments.js';
import { SubIssues } from './SubIssues.jsx';
import { AttachmentsTab } from './ExtraTabs.jsx';
import { WorklogTab } from './WorklogTab.jsx';
import { PrLinks } from '../../gitlinks/PrLinks.jsx';
import { IssueTimer } from '../../timers/IssueTimer.jsx';
import { Hierarchy } from './Hierarchy.jsx';
import { usePrsForIssue } from '../../store/useReviews.js';

export default function IssueDetailPage({ params, query = {} }) {
  const t = useT();
  const nav = useNavigate();
  const { can } = useCapabilities();
  const root = useRef(null);
  const id = useSelector((s) => selectIssueKeyMap(s).get(params.key));
  const issue = useSelector((s) => s.issues.entities[id]);
  const refs = useRefs(issue?.teamId);
  const persona = personaById(useSelector((s) => s.settings.persona));
  const { comments, add } = useComments(id);
  const { update, gate } = useIssueActions();
  const prCount = usePrsForIssue(issue?.key).length;
  const [tab, setTab] = useState(query.tab === 'work' ? 'work' : 'activity');
  const [side, setSide] = useState(true);
  const [desc, setDesc] = useState(null);
  const names = useMemo(() => Object.fromEntries(refs.allMembers.map((m) => [m.id, m.name])), [refs.allMembers]);
  useKeyScope('issue');
  const { openMenu } = useIssueMenu();
  useIssueKeys({ getRow: () => id, surface: 'detail', extra: { afterDelete: () => nav('/my-issues') } });
  useIssueCommands(id ? [id] : []);
  const click = (sel) => root.current?.querySelector(sel)?.click();
  useAction('issue.status', () => click('[aria-label^="Status:"]'));
  useAction('issue.priority', () => click('[aria-label^="Priority:"]'));
  useAction('issue.assign', () => click('[aria-label^="Assignee:"]'));
  useAction('issue.assignMe', () => update(id, { assigneeId: persona.memberId }));
  useAction('issue.toggleDetails', () => setSide((v) => !v));
  if (!issue) return <EmptyState icon="warning" title={`${params.key} not found`} description="It may have been deleted." />;
  const team = refs.teams.find((x) => x.id === issue.teamId);
  const ro = !can('issue.update');
  const counts = { subs: issue.subCount };
  return (
    <div ref={root}>
      <DetailPage crumbs={<Breadcrumbs items={[{ label: team.name, href: `#/team/${team.key}/issues` }, { label: issue.key }]} />}
        title={<Input variant="title" aria-label="Title" defaultValue={issue.title} key={issue.id} readOnly={ro}
          onBlur={(e) => e.target.value.trim() && e.target.value !== issue.title && update(id, { title: e.target.value.trim() })} />}
        actions={<><IssueTimer issue={issue} /><IconButton icon="panel" label="Toggle details (Mod+I)" active={side} onClick={() => setSide(!side)} />
          <IconButton icon="more" label="Issue options" aria-haspopup="menu" onClick={(e) => openMenu({ ids: [id], surface: 'detail', anchor: { rect: e.currentTarget.getBoundingClientRect() } })} /></>}
        meta={<>{issue.resolution && <Chip tone="success" icon="check">Resolved</Chip>}<span>Created {issue.createdAt.slice(0, 10)}</span></>}
        tabs={<Tabs label="Issue sections" value={tab} onChange={setTab} tabs={[{ id: 'activity', label: t('issue.activity'), count: comments.length }, { id: 'subs', label: t('issue.subissues'), count: counts.subs },
          { id: 'prs', label: 'Pull requests', count: prCount || undefined }, { id: 'files', label: 'Attachments' }, { id: 'work', label: 'Worklog' }]} />}
        sidebarOpen={side} sidebar={<IssueProperties issue={issue} statuses={refs.statuses} members={refs.members} labels={refs.labels} projects={refs.projects} cycles={refs.cycles}
          readOnly={ro} onChange={(p) => update(id, p)} terms={{ status: t('issue.status'), priority: t('issue.priority'), label: t('issue.labels'), project: t('issue.project'), cycle: t('issue.cycle') }} />}>
        <Hierarchy issue={issue} team={team} readOnly={ro} update={update} />
        <div style={{ display: 'grid', gap: 12, marginBottom: 24, marginTop: 12 }}>
          <RichTextEditor value={issue.description} minHeight={64} label="Description" onChange={(h) => setDesc(h)} />
          {desc != null && !ro && <div><Button variant="primary" size="sm" onClick={() => update(id, { description: desc }).then(() => setDesc(null))}>{t('common.save')}</Button></div>}
        </div>
        <TabPanel id="activity" value={tab}>
          <CommentThread comments={comments} canInternal={can('comment.internal')} onSubmit={add} mentions={refs.allMembers.map((m) => ({ id: m.id, label: m.name }))}
            customerFacing={!!issue.customerId || team.key === 'SUP'} labels={{ internal: t('comment.internal'), external: t('comment.external'), submit: t('comment.submit'), hint: t('comment.internal.hint') }} />
        </TabPanel>
        <TabPanel id="subs" value={tab}><SubIssues parentId={issue.id} statuses={refs.allStatuses} /></TabPanel>
        <TabPanel id="prs" value={tab}><PrLinks issueKey={issue.key} /></TabPanel>
        <TabPanel id="files" value={tab}><AttachmentsTab issueId={issue.id} /></TabPanel>
        <TabPanel id="work" value={tab}><WorklogTab issueId={issue.id} names={names} focusId={query.worklog} /></TabPanel>
      </DetailPage>
      <GatePromptDialog {...gate} />
    </div>
  );
}
