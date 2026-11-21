import { lazy, Suspense } from 'react';
import { Skeleton } from '../Skeleton/index.jsx';
import './styles.css';

const Core = lazy(() => import('./Core.jsx').then((m) => ({ default: m.RichTextEditorCore })));
/** Start downloading the editor chunk (call on hover/focus of anything that will open an editor). */
export const preloadRichTextEditor = () => import('./Core.jsx');

/**
 * TipTap wrapper (lazy chunk: ProseMirror is ~100 KB gzip and stays out of first load): toolbar, slash menu (/), mentions (@), checklist, code, table.
 * Mod+Enter calls onSubmit. `value` is HTML (initial / reset by `resetKey`).
 * @param {{value?:string, onChange?:(html:string)=>void, onSubmit?:()=>void, placeholder?:string, mentions?:any[], internal?:boolean, minHeight?:number, label?:string, resetKey?:any, autoFocus?:boolean}} props
 */
export function RichTextEditor(props) {
  return (
    <Suspense fallback={<div className="dq-rte" aria-busy="true" style={{ minHeight: (props.minHeight ?? 96) + 40, padding: 12 }}><Skeleton lines={2} height={12} /></div>}>
      <Core {...props} />
    </Suspense>
  );
}
