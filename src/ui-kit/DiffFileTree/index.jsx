import { useMemo } from 'react';
import { TreeView } from '../TreeView/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { Icon } from '../Icon/index.jsx';
import { Select } from '../Select/index.jsx';
import { CATEGORY_DEFS } from '../AttrRules/attrs.js';
import './styles.css';

export const CATEGORIES = CATEGORY_DEFS.map((c) => c.id);
const DEF = Object.fromEntries(CATEGORY_DEFS.map((c) => [c.id, c]));
const DIM = new Set(['test', 'generated']);
const GROUPS = [{ id: 'type', label: 'Group by file type' }, { id: 'dir', label: 'Group by directory' }];

/** Filter the files shown: hide whole categories (`hide.test`, `hide.generated`, ...) and/or reviewed files (`hide.reviewed`). */
export const visibleFiles = (files, hide, viewed) => files.filter((f) => !hide[f.category] && !(hide.reviewed && viewed.has(f.path)));

const leaf = (f, parentId, viewed, threads) => ({
  id: f.path, parentId, icon: DEF[f.category]?.icon,
  title: <span className={`dq-dft__f${DIM.has(f.category) ? ' is-dim' : ''}`}><span className="dq-dft__n">{f.path.split('/').at(-1)}</span>
    {viewed.has(f.path) && <Icon name="eye" size={12} title="Reviewed" />}{threads[f.path] > 0 && <span className="dq-dft__thr" title={`${threads[f.path]} unresolved threads`}>● {threads[f.path]}</span>}
    <span className="dq-dft__add">+{f.additions}</span><span className="dq-dft__del">−{f.deletions}</span></span>,
});

/** Tree nodes: grouped by review category (`groupBy="type"`, test and generated start collapsed) or by directory. */
export function treeNodes(files, viewed, groupBy = 'dir', threads = {}) {
  if (groupBy === 'type') {
    const cats = CATEGORIES.filter((c) => files.some((f) => f.category === c));
    return cats.flatMap((c) => [{ id: `cat:${c}`, title: `${DEF[c].label} (${files.filter((f) => f.category === c).length})`, parentId: null, icon: DEF[c].icon }, ...files.filter((f) => f.category === c).map((f) => leaf(f, `cat:${c}`, viewed, threads))]);
  }
  const nodes = new Map();
  for (const f of files) {
    const parts = f.path.split('/');
    parts.slice(0, -1).forEach((p, i) => { const id = parts.slice(0, i + 1).join('/') + '/'; if (!nodes.has(id)) nodes.set(id, { id, title: p, parentId: i ? parts.slice(0, i).join('/') + '/' : null, icon: 'folder' }); });
    nodes.set(f.path, leaf(f, parts.length > 1 ? parts.slice(0, -1).join('/') + '/' : null, viewed, threads));
  }
  return [...nodes.values()];
}

/**
 * File tree of a diff: group by review category (implementation, test, documentation, generated, agent guidance, localization, assets) or directory;
 * counts, viewed marks, unresolved-thread counts, category chips that hide/show a category.
 * @param {{files:any[], selected?:string, onSelect:(path:string)=>void, viewed:Set<string>, hide:Record<string,boolean>, onHide:(key:string, v:boolean)=>void, groupBy?:'type'|'dir', onGroupBy?:(g:string)=>void, threads?:Record<string,number>}} props
 */
export function DiffFileTree({ files, selected, onSelect, viewed, hide, onHide, groupBy = 'type', onGroupBy, threads = {} }) {
  const shown = useMemo(() => visibleFiles(files, hide, viewed), [files, hide, viewed]);
  const nodes = useMemo(() => treeNodes(shown, viewed, groupBy, threads), [shown, viewed, groupBy, threads]);
  const present = CATEGORIES.filter((c) => files.some((f) => f.category === c));
  return (
    <div className="dq-dft">
      {onGroupBy && <Select aria-label="Group files" value={groupBy} options={GROUPS} onChange={onGroupBy} />}
      <div className="dq-dft__cats" role="group" aria-label="Show or hide a file type">
        {present.map((c) => <Chip key={c} icon={DEF[c].icon} tone={hide[c] ? 'neutral' : 'accent'} aria-pressed={!hide[c]} onClick={() => onHide(c, !hide[c])}>{DEF[c].label} {files.filter((f) => f.category === c).length}{hide[c] ? ' (hidden)' : ''}</Chip>)}
      </div>
      <p className="dq-dft__sum">{shown.length} of {files.length} files · {viewed.size} reviewed</p>
      {nodes.length ? <TreeView key={`${groupBy}:${nodes.length}`} label="Changed files" readOnly nodes={nodes} selectedId={selected} collapsed={groupBy === 'type' ? ['cat:test', 'cat:generated'] : []} onSelect={(id) => !id.endsWith('/') && !id.startsWith('cat:') && onSelect(id)} /> : <p className="dq-dft__sum">All files are hidden by the filters.</p>}
    </div>
  );
}
