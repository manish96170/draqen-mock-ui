import { useDispatch, useSelector } from 'react-redux';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { Tooltip } from '../ui-kit/Tooltip/index.jsx';
import { settingsActions } from '../store/index.js';
import { useT } from '../i18n/index.jsx';

/** Embedded <-> fullscreen toggle (G F). */
export function ModeToggle() {
  const t = useT();
  const dispatch = useDispatch();
  const mode = useSelector((s) => s.settings.mode);
  const full = mode === 'fullscreen';
  const label = t(full ? 'mode.embedded' : 'mode.fullscreen');
  return (
    <Tooltip label={label} shortcut="G F">
      <IconButton icon={full ? 'collapse' : 'expand'} label={label} onClick={() => dispatch(settingsActions.set({ mode: full ? 'embedded' : 'fullscreen' }))} />
    </Tooltip>
  );
}
