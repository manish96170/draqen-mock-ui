import { cx } from '../_core/cx.js';
import './styles.css';

const hue = (s = '') => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const initials = (n = '') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();

/** Avatar with hashed fallback colour (OKLCH L .50 C .13). */
export function Avatar({ name = '', id, size = 20, src, className }) {
  const bg = `oklch(0.5 0.13 ${hue(id || name)})`;
  return (
    <span className={cx('dq-avatar', className)} role="img" aria-label={name || 'Unassigned'}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45), background: name ? bg : 'var(--dq-bg-active)' }}>
      {src ? <img src={src} alt="" /> : name ? initials(name) : ''}
    </span>
  );
}

/** Overlapping avatars with +N overflow. */
export function AvatarStack({ people = [], max = 3, size = 20 }) {
  const shown = people.slice(0, max);
  return (
    <span className="dq-avatarstack" role="group" aria-label={people.map((p) => p.name).join(', ')}>
      {shown.map((p) => <Avatar key={p.id} {...p} size={size} />)}
      {people.length > max && <span className="dq-avatar dq-avatar--more" style={{ width: size, height: size }}>+{people.length - max}</span>}
    </span>
  );
}
