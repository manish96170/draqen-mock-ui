import { useState } from 'react';
import { DiffViewer } from '../../ui-kit/DiffViewer/index.jsx';
import { DiffFileTree } from '../../ui-kit/DiffFileTree/index.jsx';
import { DiffToolbar } from '../../ui-kit/DiffToolbar/index.jsx';
import { CommitBanner } from '../../ui-kit/CommitFilter/index.jsx';
import { ReviewThread, ReviewComposer } from '../../ui-kit/ReviewThread/index.jsx';
import { SplitPane } from '../../ui-kit/SplitPane/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useReviewThreads, useViewedFiles } from '../../store/useReviewDiff.js';
import { useCodeTheme } from '../../store/useCodeTheme.js';
import { useFilesState } from './useFilesState.js';
import { filesGate } from './filesGate.jsx';

const unresolved = (threads) => threads.reduce((m, t) => (t.resolved ? m : { ...m, [t.path]: (m[t.path] || 0) + 1 }), {});

export function FilesTab({ pr, rv, diff, people, repo, initialFile, gate }) {
  const [viewed, toggle] = useViewedFiles(pr.id);
  const T = useReviewThreads(pr.id, diff.threads, rv.me);
  const f = useFilesState(diff.files, viewed, initialFile, repo?.attrs);
  const [composer, setComposer] = useState(null);
  const code = useCodeTheme();
  const file = f.file;
  useKeyScope('review-diff');
  useAction('diff.nextFile', () => f.step(1));
  useAction('diff.prevFile', () => f.step(-1));
  useAction('diff.toggleSplit', () => f.setMode(f.mode === 'split' ? 'unified' : 'split'));
  useAction('diff.markViewed', () => file && toggle(file.path, !viewed.has(file.path)));
  const blocked = filesGate({ pr, repo, gate, diff });
  if (blocked) return blocked;
  const commentable = rv.can.write && gate.linked && (!f.commit || pr.provider === 'github');
  const thread = (t) => <ReviewThread thread={t} people={people} meId={rv.me} readOnly={!rv.can.write} onReply={T.reply} onReact={T.react} onResolve={T.resolve} />;
  return (
    <SplitPane sideWidth={270} sideLabel="Files" side={<DiffFileTree files={f.all} selected={file?.path} onSelect={f.setSel} viewed={viewed} hide={f.hide} onHide={f.setHide} groupBy={f.groupBy} onGroupBy={f.setGroupBy} threads={unresolved(T.threads)} />}>
      <Stack dir="col" gap="3" align="stretch">
        <DiffToolbar mode={f.mode} onMode={f.setMode} structural={f.structural} onStructural={f.setStructural} hide={f.hide} onHide={f.setHide} commits={diff.commits} commit={f.commit} onCommit={f.setCommit} size={pr.size} files={diff.files.length} />
        <CommitBanner value={f.commit} commits={diff.commits} onClear={() => f.setCommit(null)} note={pr.provider === 'github' ? 'Comments attach to the commit.' : `Commenting is off in commit mode on ${pr.provider}.`} />
        {file?.binary ? <EmptyState icon="paperclip" title="Binary file" description={`${file.path} (${(file.sizeBytes / 1024).toFixed(1)} KB). Open it in the provider to see it.`} />
          : file ? <DiffViewer file={file} mode={f.mode} theme={code.theme} diagonal={code.diagonal} fontSize={code.fontSize} lineHeight={code.lineHeight} themeBg={code.themeBg} structural={f.structural}
            viewed={viewed.has(file.path)} onViewed={(v) => toggle(file.path, v)} onNavigate={f.step} threads={T.threads.filter((t) => t.path === file.path)} renderThread={thread}
            onComment={commentable ? setComposer : undefined} composer={composer}
            renderComposer={(line) => <ReviewComposer line={line} onCancel={() => setComposer(null)} onSubmit={(l, body) => { T.add(file.path, l, body); setComposer(null); }} />} />
            : <EmptyState icon="code" title="No files to show" description="The filters hide every file." />}
      </Stack>
    </SplitPane>
  );
}
