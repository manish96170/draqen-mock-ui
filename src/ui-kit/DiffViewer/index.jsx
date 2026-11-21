import { useMemo } from 'react';
import { cx } from '../_core/cx.js';
import { DiffView } from '../DiffView/index.jsx';
import { buildRows, LINE_H } from './rows.js';
import { markFile } from './structural.js';
import { useWindow } from './useWindow.js';
import { DiffLine } from './DiffLine.jsx';
import { DiffFileHeader } from './DiffFileHeader.jsx';
import './styles.css';
import './themes.css';


/**
 * Code diff for one file (extends the string-level `DiffView`): file header, hunks, unified/split, thread slots after the commented line,
 * a windowed row list that keeps 5k-line diffs at a few dozen DOM rows, and J/K to move between files (`onNavigate(+1|-1)`).
 * `renderThread(thread)` / `renderComposer(line)` fill the slots; `threadHeight(thread)` must match the slot content height.
 * @param {{file:any, mode?:'unified'|'split', onMode?:(m:string)=>void, threads?:any[], renderThread?:(t:any)=>any, composer?:number|null, renderComposer?:(line:number)=>any, onComment?:(line:number)=>void, viewed?:boolean, onViewed?:(v:boolean)=>void, onNavigate?:(d:number)=>void, theme?:string, diagonal?:boolean, height?:number|string, threadHeight?:(t:any)=>number, structural?:boolean, fontSize?:number, lineHeight?:number, themeBg?:boolean, hideHeader?:boolean}} props
 */
function FileDiff({ file, mode = 'unified', onMode, threads, renderThread, composer, renderComposer, onComment, viewed, onViewed, onNavigate, theme, diagonal, height = '70vh', threadHeight, structural, fontSize = 12, lineHeight, themeBg, hideHeader }) {
  const lineH = lineHeight ? Math.max(12, Math.round(fontSize * lineHeight / 100)) : LINE_H;
  const marks = useMemo(() => (structural ? markFile(file) : null), [file, structural]);
  const { rows, total } = useMemo(() => buildRows(file, mode, { threads, composer, slotHeight: threadHeight, lineH }), [file, mode, threads, composer, threadHeight, lineH]);
  const { box, win, onScroll } = useWindow(rows);
  const width = useMemo(() => 140 + 7.4 * file.hunks.reduce((m, h) => h.rows.reduce((a, r) => Math.max(a, r.s.length), m), 0) * (mode === 'split' ? 2 : 1), [file, mode]);
  const key = (e) => {
    if (e.target.closest('textarea,input,select,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'j' || e.key === 'k') { e.preventDefault(); onNavigate?.(e.key === 'j' ? 1 : -1); }
  };
  return (
    <section className={cx('dq-dv', diagonal && 'dq-dv--diag', themeBg && 'dq-dv--bg')} data-code-theme={theme} aria-label={`Diff of ${file.path}`} onKeyDown={key} style={{ '--dq-dv-fs': `${fontSize}px`, '--dq-dv-lh': `${lineH}px` }}>
      {!hideHeader && <DiffFileHeader file={file} mode={mode} onMode={onMode} viewed={viewed} onViewed={onViewed} />}
      <div className="dq-dv__scroll" ref={box} onScroll={onScroll} tabIndex={0} role="group" aria-label={`${file.path}, ${rows.length} rows`} style={{ height }}>
        <div className="dq-dv__inner" style={{ height: total, minWidth: width }}>
          {rows.slice(win[0], win[1]).map((row, i) => (
            <div key={win[0] + i} className={`dq-dv__row dq-dv__row--${row.kind}`} style={{ top: row.top, height: row.h }}>
              {row.kind === 'hunk' ? <span className="dq-dv__hunk">{row.header}</span> : row.kind === 'thread' ? renderThread?.(row.thread) : row.kind === 'composer' ? renderComposer?.(row.line) : <DiffLine row={row} onComment={onComment} marks={marks} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Without `file` this falls back to the string-level DiffView (`before` / `after`), so existing callers can move over unchanged. */
export function DiffViewer({ before, after, ...props }) {
  return props.file ? <FileDiff {...props} /> : <DiffView before={before} after={after} />;
}
