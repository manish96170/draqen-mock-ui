import { Chip } from '../Chip/index.jsx';
import { Button } from '../Button/index.jsx';
import { Checkbox } from '../Checkbox/index.jsx';
import { CATEGORY_DEFS } from '../AttrRules/attrs.js';

/** File header: path, status, +/- counts, split/unified toggle, reviewed checkbox. */
export function DiffFileHeader({ file, mode, onMode, viewed, onViewed }) {
  return (
    <div className="dq-dv__head">
      <span className="dq-dv__path">{file.path}</span>
      <Chip tone={file.status === 'added' ? 'success' : 'neutral'}>{file.status}</Chip><Chip>{CATEGORY_DEFS.find((c) => c.id === file.category)?.label || file.category}</Chip>
      <span className="dq-dv__cnt"><span className="dq-dv__plusn">+{file.additions}</span> <span className="dq-dv__minusn">−{file.deletions}</span></span>
      {onMode && <span className="dq-dv__modes" role="group" aria-label="Diff layout">
        <Button size="sm" aria-pressed={mode === 'unified'} variant={mode === 'unified' ? 'primary' : 'secondary'} onClick={() => onMode('unified')}>Unified</Button>
        <Button size="sm" aria-pressed={mode === 'split'} variant={mode === 'split' ? 'primary' : 'secondary'} onClick={() => onMode('split')}>Split</Button>
      </span>}
      {onViewed && <Checkbox checked={viewed} onChange={onViewed} label="Reviewed" />}
    </div>
  );
}
