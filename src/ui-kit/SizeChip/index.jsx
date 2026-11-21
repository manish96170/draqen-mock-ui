import './styles.css';

/** Linear-style size class from implementation lines (xs <= 10, s <= 50, m <= 250, l <= 1000, xl above: F29 RULE-15). */
export function sizeClass(impl) { return impl <= 10 ? 'XS' : impl <= 50 ? 'S' : impl <= 250 ? 'M' : impl <= 1000 ? 'L' : 'XL'; }
const lines = (s) => ({ impl: s.implAdd + s.implDel, total: s.add + s.del });

/** The `[*]` hover indicator: shown only when implementation lines differ from the total; the tooltip carries both numbers. */
export function StarMark({ size }) {
  const { impl, total } = lines(size);
  if (impl === total) return null;
  const tip = `${impl} implementation lines of ${total} total (tests, docs and generated files excluded)`;
  return <span className="dq-size__star" tabIndex={0} role="note" title={tip} aria-label={tip}>[*]</span>;
}

/** Size chip: class from implementation lines, `[*]` when they differ from the total. */
export function SizeChip({ size, compact }) {
  const { impl, total } = lines(size), cls = sizeClass(impl);
  return (
    <span className={`dq-size dq-size--${cls}`} title={`Size ${cls}: ${impl} implementation lines of ${total} total`}>
      <b aria-label={`Size ${cls}`}>{cls}</b>
      <span className="dq-size__n">{impl}{!compact && impl !== total && <> / {total}</>}</span><StarMark size={size} />
    </span>
  );
}

/** `+A -D [*] in N files` summary for the Files toolbar (additions and deletions are totals; `[*]` explains the implementation share). */
export function SizeCounts({ size, files }) {
  return <span className="dq-size dq-size--counts"><span className="dq-size__a">+{size.add}</span><span className="dq-size__d">−{size.del}</span><StarMark size={size} /><span>in {files} files</span></span>;
}
