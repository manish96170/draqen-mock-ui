import { Chip } from '../Chip/index.jsx';

const MAP = {
  inherited: { tone: 'neutral', icon: 'chevronDown', text: 'Inherited' },
  overridden: { tone: 'accent', icon: 'pin', text: 'Overridden' },
  locked: { tone: 'warning', icon: 'lock', text: 'Locked' },
};
/** Setting-source badge (X1 inheritance): inherited / overridden / locked. */
export function SourceBadge({ source = 'inherited', from, text }) {
  const m = MAP[source];
  return <Chip tone={m.tone} icon={m.icon} title={from ? `From ${from}` : undefined}>{text || m.text}{from ? ` · ${from}` : ''}</Chip>;
}
