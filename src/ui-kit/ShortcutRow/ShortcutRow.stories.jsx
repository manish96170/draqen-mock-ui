import { ShortcutRow } from './index.jsx';

export const Default = () => <ShortcutRow label="Create issue" keys="c" defaultKeys="c" onChange={() => {}} onReset={() => {}} />;
export const Changed = () => <ShortcutRow label="Create issue" keys="n" defaultKeys="c" onChange={() => {}} onReset={() => {}} />;
export const Conflict = () => <ShortcutRow label="Create issue" keys="g i" defaultKeys="c" conflict="Already used by Go to Inbox" onChange={() => {}} onReset={() => {}} />;
