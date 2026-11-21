import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useKnowledge, kbActions } from '../../store/knowledge.js';
import { LANG_NAME } from '../../store/kbMeta.js';

export function TranslationsTab({ a, onOpen }) {
  const { articles } = useKnowledge();
  const toast = useToast();
  const group = articles.filter((x) => x.group === a.group);
  const missing = Object.keys(LANG_NAME).filter((l) => !group.some((x) => x.lang === l));
  const machine = (lang) => {
    const id = kbActions.create({ ...a, id: undefined, lang, title: `[${lang}] ${a.title}`, status: 'draft', group: a.group, views: 0, helpful: 0, notHelpful: 0, deflected: 0 });
    toast.push({ title: `Machine draft created (${LANG_NAME[lang]}), needs human review` });
    onOpen(id);
  };
  return (
    <SectionCard title="Translation group" description="One article per language, linked. Fallback language: English.">
      <div role="tablist" aria-label="Language switcher" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {group.map((x) => <Chip key={x.id} tone={x.id === a.id ? 'accent' : 'neutral'} icon={x.id === a.id ? 'check' : 'flag'} onClick={() => onOpen(x.id)}>{LANG_NAME[x.lang]} · {x.status}</Chip>)}
      </div>
      {missing.length > 0 && <div style={{ marginTop: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
        {missing.map((l) => <Button key={l} icon="sparkle" onClick={() => machine(l)}>Machine translate to {LANG_NAME[l]}</Button>)}</div>}
      <Banner tone="info">Machine drafts use the glossary (Admin, Translations) and always start as draft until a human reviews them.</Banner>
    </SectionCard>
  );
}
