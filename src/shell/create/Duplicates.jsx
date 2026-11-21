import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { sel } from '../../store/index.js';
import { useT } from '../../i18n/index.jsx';

const words = (s) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);

/** Debounced (300 ms) similar-open-issue hints under the title. Never blocks creation. */
export function Duplicates({ title, relates, onRelate, onOpen }) {
  const t = useT();
  const [q, setQ] = useState('');
  useEffect(() => { const id = setTimeout(() => setQ(title), 300); return () => clearTimeout(id); }, [title]);
  const issues = useSelector(sel.issues.selectAll);
  const hits = useMemo(() => {
    const w = new Set(words(q));
    if (q.trim().length < 3 || !w.size) return [];
    return issues.filter((i) => i.statusCategory !== 'completed' && i.statusCategory !== 'canceled')
      .map((i) => ({ i, n: words(i.title).filter((x) => w.has(x)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 5).map((x) => x.i);
  }, [q, issues]);
  if (!hits.length) return null;
  return (
    <Banner tone="info" title={t('create.similar')}>
      {hits.map((i) => (
        <MiniRow key={i.id} leading={<StatusIcon category={i.statusCategory} />} kicker={i.key} title={i.title} onClick={() => onOpen(i)}
          trailing={relates.includes(i.id) ? <span>{t('create.related')}</span> : <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); onRelate(i.id); }}>{t('create.same')}</Button>} />
      ))}
    </Banner>
  );
}
