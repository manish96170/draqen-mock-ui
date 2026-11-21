import { DraftPublishBar } from './index.jsx';

export const Dirty = () => <DraftPublishBar dirty changes={3} onDiscard={() => {}} onPublish={() => {}} onReview={() => {}} />;
export const Busy = () => <DraftPublishBar dirty changes={1} busy onDiscard={() => {}} onPublish={() => {}} />;
