import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { useKnowledge, kbActions } from '../../store/knowledge.js';
import { AUDIENCES, TIERS } from '../../store/kbMeta.js';

export function ArticleSidebar({ a, readOnly }) {
  const { categories } = useKnowledge();
  const members = useSelector(sel.members.selectAll);
  const set = (p) => kbActions.update(a.id, p);
  const owner = members.find((m) => m.id === a.ownerId);
  return (
    <div>
      <PropertyRow label="Audience" readOnly={readOnly}>
        <Select aria-label="Audience" value={a.audience} disabled={readOnly} onChange={(v) => set({ audience: v })} options={AUDIENCES.map((x) => ({ id: x, label: x }))} />
      </PropertyRow>
      {a.audience === 'customers' && (
        <PropertyRow label="Customer tiers" readOnly={readOnly}>
          <div role="group" aria-label="Customer tiers" style={{ display: "grid" }}>{TIERS.map((tier) => (
            <Checkbox key={tier} label={tier} disabled={readOnly} checked={a.tiers.includes(tier)} onChange={(c) => set({ tiers: c ? [...a.tiers, tier] : a.tiers.filter((x) => x !== tier) })} />))}
            <small>{a.tiers.length ? '' : 'All tiers'}</small></div>
        </PropertyRow>)}
      <PropertyRow label="Category" readOnly={readOnly}>
        <Select aria-label="Category" value={a.category} disabled={readOnly} onChange={(v) => set({ category: v })} options={categories.map((c) => ({ id: c.id, label: c.title }))} />
      </PropertyRow>
      <PropertyRow label="Slug"><Input aria-label="Slug" value={a.slug} readOnly={readOnly} onChange={(e) => set({ slug: e.target.value })} /></PropertyRow>
      <PropertyRow label="Tags"><Input aria-label="Tags" value={a.tags.join(', ')} readOnly={readOnly} onChange={(e) => set({ tags: e.target.value.split(/,\s*/).filter(Boolean) })} /></PropertyRow>
      <PropertyRow label="Owner"><span><Avatar name={owner?.name} size={18} /> {owner?.name}</span></PropertyRow>
      <PropertyRow label="Review due"><Input type="date" aria-label="Review due" value={(a.reviewDue || '').slice(0, 10)} readOnly={readOnly} onChange={(e) => set({ reviewDue: e.target.value })} /></PropertyRow>
      <PropertyRow label="Publish at">
        <Input type="date" aria-label="Scheduled publish" value={(a.scheduledAt || '').slice(0, 10)} readOnly={readOnly}
          onChange={(e) => set(e.target.value ? { scheduledAt: e.target.value, status: 'scheduled' } : { scheduledAt: null, status: 'draft' })} />
      </PropertyRow>
    </div>
  );
}
