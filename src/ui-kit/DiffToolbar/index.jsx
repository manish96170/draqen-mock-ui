import { Button } from '../Button/index.jsx';
import { Switch } from '../Switch/index.jsx';
import { Kbd } from '../Kbd/index.jsx';
import { CommitFilter } from '../CommitFilter/index.jsx';
import { SizeCounts } from '../SizeChip/index.jsx';
import './styles.css';

/**
 * Files-tab toolbar (F29 9.1): unified / split (`Mod+B`), structural highlighting, hide test / generated / reviewed, commit filter and the `+A -D [*] in N files` counts.
 * @param {{mode:string, onMode:(m:string)=>void, splitDisabled?:boolean, structural:boolean, onStructural:(v:boolean)=>void, hide:Record<string,boolean>, onHide:(k:string,v:boolean)=>void, commits:any[], commit:any, onCommit:(c:any)=>void, size:any, files:number}} props
 */
export function DiffToolbar({ mode, onMode, splitDisabled, structural, onStructural, hide, onHide, commits, commit, onCommit, size, files }) {
  return (
    <div className="dq-dtb" role="toolbar" aria-label="Diff options">
      <span className="dq-dtb__grp" role="group" aria-label="Diff layout">
        <Button size="sm" aria-pressed={mode === 'unified'} variant={mode === 'unified' ? 'secondary' : 'ghost'} onClick={() => onMode('unified')}>{mode === 'unified' ? '✓ ' : ''}Unified</Button>
        <Button size="sm" aria-pressed={mode === 'split'} disabled={splitDisabled} variant={mode === 'split' ? 'secondary' : 'ghost'} onClick={() => onMode('split')}>{mode === 'split' ? '✓ ' : ''}Split</Button>
        <Kbd>Mod+B</Kbd>
      </span>
      <Switch label="Structural highlighting" checked={structural} onChange={onStructural} />
      {['test', 'generated', 'reviewed'].map((k) => <Switch key={k} label={`Hide ${k}`} checked={!!hide[k]} onChange={(v) => onHide(k, v)} />)}
      <CommitFilter commits={commits} value={commit} onChange={onCommit} />
      <SizeCounts size={size} files={files} />
    </div>
  );
}
