import { useT } from '../i18n/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { LazyMenu } from './LazyMenu.jsx';
import { useHostConfig, helpMenuItems, helpLinks } from './hostConfig.js';

/** Top bar help button: opens the shortcut dialog directly, or a menu when the host configured help links. */
export function HelpMenu({ onShortcuts }) {
  const t = useT();
  const [host] = useHostConfig();
  if (!helpLinks(host).length) return <IconButton icon="help" label={t('nav.help')} onClick={onShortcuts} />;
  return <LazyMenu label={t('nav.help')} placement="bottom-end" items={helpMenuItems({ t, host, onShortcuts })} trigger={(props) => <IconButton icon="help" label={t('nav.help')} {...props} />} />;
}
