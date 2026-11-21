import { SettingRow } from './index.jsx';
import { Switch } from '../Switch/index.jsx';

export const Inherited = () => <SettingRow label="Cycles" from="Workspace"><Switch checked label="On" /></SettingRow>;
export const Overridden = () => <SettingRow label="Cycles" source="overridden" onReset={() => {}}><Switch checked label="On" /></SettingRow>;
export const Locked = () => <SettingRow label="Cycles" source="locked" from="Plan"><Switch checked disabled label="On" /></SettingRow>;
