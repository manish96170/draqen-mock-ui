import { RichTextEditor } from './index.jsx';

const mentions = [{ id: 'm1', label: 'Ada Lovelace' }, { id: 'm2', label: 'Grace Hopper' }];
export const Default = () => <div style={{ width: 560 }}><RichTextEditor mentions={mentions} /></div>;
export const InternalNote = () => <div style={{ width: 560 }}><RichTextEditor internal mentions={mentions} value="<p>Only agents see this.</p>" /></div>;
