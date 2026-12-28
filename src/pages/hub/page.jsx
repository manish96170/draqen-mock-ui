import { useMemo, useState } from 'react';
import { HubPage } from '../../templates/index.js';
import { HubSection } from '../../ui-kit/HubSection/index.jsx';
import { ReviewStepper } from '../../ui-kit/ReviewStepper/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { UnitStatus } from './UnitStatus.jsx';
import manifest from '../../hub/manifest.json';
import { useReview } from './useReview.js';
import { buildNotesMarkdown, buildReviewerPrompt, download } from './exportNotes.js';
import { CardView } from './HubCards.jsx';
import { HeroBlock } from './HeroBlock.jsx';
import { DocsHealth } from './DocsHealth.jsx';

export default function HubPageRoute() {
  const cards = useMemo(() => manifest.steps.flatMap((s) => s.cards), []);
  const review = useReview(cards);
  const [copied, setCopied] = useState('');
  const origin = location.origin;
  const progress = (s) => ({ done: s.cards.filter((c) => review.get(c.id).done).length, total: s.cards.length });
  const jump = (id) => document.getElementById(`hub-${id}`)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const prompt = async () => { await navigator.clipboard?.writeText(buildReviewerPrompt(manifest, review.state, origin)); setCopied('Prompt copied to the clipboard.'); };
  const reset = () => { if (confirm('Clear every Reviewed checkbox and note?')) review.clear(); };
  return (
    <HubPage
      hero={<HeroBlock manifest={manifest} review={review} onExport={() => download('draqen-review-notes.md', buildNotesMarkdown(manifest, review.state, origin))} onPrompt={prompt} onReset={reset} />}
      stepper={<><h2 className="dq-sr-only">Recommended review order</h2><ReviewStepper label="Recommended review order" onSelect={jump} steps={manifest.steps.map((s) => ({ id: s.id, n: s.n, title: s.title, blurb: s.blurb, ...progress(s) }))} /></>}>
      <div aria-live="polite">{copied && <Banner tone="success" onDismiss={() => setCopied('')}>{copied}</Banner>}</div>
      {manifest.steps.map((s) => (
        <HubSection key={s.id} id={s.id} n={s.n} title={s.title} blurb={s.blurb} {...progress(s)}>
          {s.cards.map((c) => <CardView key={c.id} card={c} manifest={manifest} review={review} />)}
        </HubSection>
      ))}
      {manifest.unitStatus && <HubSection id="unit-status" n="u" title="Unit status" blurb="Build progress per unit, read from the docs status files."><UnitStatus data={manifest.unitStatus} /></HubSection>}
      <HubSection id="health" n="i" title="Docs health" blurb="Latest generator results, read from the reports. Display only.">
        <DocsHealth health={manifest.health} />
      </HubSection>
    </HubPage>
  );
}
