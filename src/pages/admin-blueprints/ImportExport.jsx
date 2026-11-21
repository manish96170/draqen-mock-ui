import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';

const PARTS = ['Issue types', 'Workflows', 'Field configs', 'Terminology', 'Rules'];
const SAMPLE = JSON.stringify({ schema: 1, name: 'Partner pack', checksum: null, signature: null, parts: { workflows: 2, rules: 3, integrations: 'credentials' } }, null, 2);

export function ImportExport({ mode, onClose }) {
  const [text, setText] = useState(SAMPLE);
  const [sel, setSel] = useState(Object.fromEntries(PARTS.map((p) => [p, true])));
  if (!mode) return <Dialog open={false} onClose={onClose} title="" />;
  const parsed = (() => { try { return JSON.parse(text); } catch { return null; } })();
  const isImport = mode === 'import';
  return (
    <Dialog open onClose={onClose} title={isImport ? 'Import blueprint' : mode === 'save' ? 'Save configuration as blueprint' : `Export ${mode.name}`} size="lg"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={isImport && !parsed} onClick={onClose}>{isImport ? 'Import' : 'Export file'}</Button></>}>
      <Banner tone="info">Blueprints contain configuration only: never secrets, users, issues, customer data or webhook URLs.</Banner>
      {isImport ? (
        <>
          <Textarea aria-label="Blueprint JSON" rows={8} value={text} onChange={(e) => setText(e.target.value)} />
          {parsed && !parsed.signature && <Banner tone="warning" title="Unsigned package">No valid signature or checksum. Review the preview; unknown or forbidden items (integration credentials) are skipped.</Banner>}
          {!parsed && <Banner tone="danger">Not valid JSON.</Banner>}
        </>
      ) : (
        <EntitlementLock feature="blueprints">{PARTS.map((p) => <Checkbox key={p} label={p} checked={sel[p]} onChange={(v) => setSel({ ...sel, [p]: v })} />)}</EntitlementLock>
      )}
    </Dialog>
  );
}
