import { useT } from '../i18n/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { Dialog } from '../ui-kit/Dialog/index.jsx';
import { OTHER_WORKSPACES } from './hostConfig.js';

/** `O W` dialog: the current workspace plus the others the host lists. Loaded when first opened. */
export default function WorkspaceSwitcher({ name, onClose, onPick }) {
  const t = useT();
  return (
    <Dialog open onClose={onClose} title={t('wsmenu.switch')} size="sm">
      <ul className="dq-sb__wslist">
        {[{ id: 'ws-1', name }, ...OTHER_WORKSPACES].map((w, i) => (
          <li key={w.id}><Button variant="ghost" block aria-current={i === 0 ? 'true' : undefined} onClick={() => onPick(w, i === 0)}>{w.name}</Button></li>
        ))}
      </ul>
    </Dialog>
  );
}
