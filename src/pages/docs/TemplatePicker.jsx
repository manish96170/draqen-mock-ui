import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { useKnowledge } from '../../store/knowledge.js';

export function TemplatePicker({ open, onClose, onPick }) {
  const { docTemplates } = useKnowledge();
  return (
    <Dialog open={open} onClose={onClose} title="New document" description="Start blank or from a template." footer={<Button onClick={onClose}>Cancel</Button>}>
      <ul style={{ listStyle: 'none', display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr' }} aria-label="Templates">
        <li><Button block icon="plus" onClick={() => onPick(null)}>Blank</Button></li>
        {docTemplates.map((t) => <li key={t.id}><Button block onClick={() => onPick(t)}><Icon name={t.icon} /> {t.title}</Button></li>)}
      </ul>
    </Dialog>
  );
}
