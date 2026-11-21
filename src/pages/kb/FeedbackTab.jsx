import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { SeoPreview } from '../../ui-kit/SiteFrame/index.jsx';
import { kbActions } from '../../store/knowledge.js';

export function FeedbackTab({ a }) {
  const total = a.helpful + a.notHelpful;
  const pct = total ? Math.round((a.helpful / total) * 100) : 0;
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 560 }}>
      <SectionCard title="Feedback" description={`${total} votes`}>
        <ProgressBar value={pct} label={`${pct}% found this helpful`} />
        <p>{a.helpful} helpful · {a.notHelpful} not helpful ({pct}%)</p>
      </SectionCard>
      <SectionCard title="Usage"><p>{a.views} views · {a.deflected} tickets deflected</p></SectionCard>
    </div>
  );
}

export function SeoTab({ a, readOnly }) {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 600 }}>
      <FormField label="SEO title" hint="Up to 60 characters"><Input value={a.seoTitle} readOnly={readOnly} onChange={(e) => kbActions.update(a.id, { seoTitle: e.target.value })} /></FormField>
      <FormField label="Meta description" hint="Up to 160 characters"><Textarea value={a.seoDescription} readOnly={readOnly} onChange={(e) => kbActions.update(a.id, { seoDescription: e.target.value })} /></FormField>
      <SeoPreview title={a.seoTitle || `${a.title} | Acme Help`} url={`help.acme.test › ${a.slug}`} description={a.seoDescription || a.summary} />
    </div>
  );
}
