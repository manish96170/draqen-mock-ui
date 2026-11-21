import { MergeControl } from './index.jsx';

export const Allowed = () => <MergeControl canMerge strategy="squash" onMerge={() => {}} />;
export const NoPermission = () => <MergeControl canMerge={false} strategy="squash" onMerge={() => {}} />;
export const Blocked = () => <MergeControl canMerge strategy="rebase" blockers={['2 checks failing']} onMerge={() => {}} />;
export const Choose = () => <MergeControl canMerge strategy="choose" onMerge={() => {}} />;
export const Merged = () => <MergeControl canMerge strategy="squash" merged="squash" onMerge={() => {}} />;
export const NativeStack = () => <MergeControl canMerge strategy="squash" stackMessage="Merging this pull request also merges 2 below it." onMerge={() => {}} />;
export const OnlyRebaseAllowed = () => <MergeControl canMerge strategy="squash" allowed={['rebase']} onMerge={() => {}} />;
export const Queue = () => <MergeControl canMerge strategy="squash" queueOnly onQueue={() => {}} onMerge={() => {}} />;
export const Queued = () => <MergeControl canMerge strategy="squash" queue={{ state: 'queued', position: 2 }} onQueue={() => {}} onMerge={() => {}} />;
export const RemovedFromQueue = () => <MergeControl canMerge strategy="squash" queue={{ state: 'removed', reason: 'Checks failed on the merge group (unit)' }} onQueue={() => {}} onMerge={() => {}} />;
