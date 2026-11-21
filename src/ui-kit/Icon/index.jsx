import { PATHS } from './paths.js';

/**
 * @param {{name:string, size?:number, title?:string, className?:string}} props
 */
export function Icon({ name, size = 16, title, className }) {
  const d = PATHS[name] || PATHS.dot;
  return (
    <svg className={`dq-icon ${className || ''}`} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      {d.split('|').map((p, i) => <path key={i} d={p} />)}
    </svg>
  );
}
export { PATHS as ICON_NAMES };
