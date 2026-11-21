import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { AttrRules, DEFAULT_RULES } from '../../ui-kit/AttrRules/index.jsx';

/** Edit a repository's review category rules (the mock `.gitattributes`). Saved rules re-categorise the Files tab of every pull request in the repository. */
export function RulesDialog({ repo, onClose, onSave }) {
  const [text, setText] = useState(repo.attrs);
  return (
    <Dialog open onClose={onClose} title={`Review category rules: ${repo.name}`} size="lg" description="Read from the base branch, so a pull request cannot relabel its own files."
      footer={<><Button variant="ghost" onClick={() => setText(DEFAULT_RULES)}>Reset to default</Button><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={() => onSave(text)}>Save rules</Button></>}>
      <AttrRules value={text} onChange={setText} />
    </Dialog>
  );
}
