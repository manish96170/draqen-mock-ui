import { ReviewSubmitBar } from './index.jsx';

export const Default = () => <ReviewSubmitBar onSubmit={() => {}} />;
export const OwnChange = () => <ReviewSubmitBar onSubmit={() => {}} isAuthor />;
export const ReadOnly = () => <ReviewSubmitBar onSubmit={() => {}} readOnly mine="approved" />;
