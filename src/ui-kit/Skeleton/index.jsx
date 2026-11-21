import './styles.css';

/** Loading placeholder (shimmer disabled under reduced motion). */
export function Skeleton({ width = '100%', height = 12, circle, lines = 1 }) {
  return (
    <span className="dq-skel-wrap" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="dq-skel" style={{ width: lines > 1 && i === lines - 1 ? '60%' : width, height, borderRadius: circle ? '50%' : undefined }} />
      ))}
    </span>
  );
}
