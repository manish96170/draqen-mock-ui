import { Chip } from '../../ui-kit/Chip/index.jsx';
import { healthMeta } from '../../store/customers360.js';

export const HealthChip = ({ score, t }) => { const h = healthMeta(score); return <Chip tone={h.tone} icon={h.icon}>{score} · {t(`sup.health.${h.key}`)}</Chip>; };
export const money = (t, n) => new Intl.NumberFormat(t.lang, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
