import { useMemo, useState } from 'react';
import { RichTextEditor } from '../../ui-kit/RichTextEditor/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

/** Release notes generator: group resolved issues by type or label, edit, then publish to a shareable page (optionally Slack / email). */
export function NotesGenerator({ rel, fixed, types, labels, onSave, onPublish }) {
  const toast = useToast();
  const [by, setBy] = useState('type');
  const [slack, setSlack] = useState(false);
  const [email, setEmail] = useState(false);
  const html = useMemo(() => {
    const done = fixed.filter((i) => i.statusCategory === 'completed');
    const groups = {};
    for (const i of done) {
      const key = by === 'type' ? types.find((x) => x.id === i.typeId)?.name || 'Other' : labels.find((l) => l.id === i.labelIds[0])?.name || 'Other';
      (groups[key] ||= []).push(i);
    }
    return `<h2>${esc(rel.name)}</h2>${Object.entries(groups).map(([g, l]) => `<h3>${esc(g)}</h3><ul>${l.map((i) => `<li>${esc(i.key)} ${esc(i.title)}</li>`).join('')}</ul>`).join('') || '<p>No resolved issues yet.</p>'}`;
  }, [fixed, by, types, labels, rel.name]);
  const link = `https://draqen.example.test/releases/${rel.name}`;
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Stack gap="3" wrap>
        <Select aria-label="Group by" value={by} onChange={setBy} options={[{ id: 'type', label: 'Group by type' }, { id: 'label', label: 'Group by label' }]} />
        <PermissionGate perm="planning.edit"><Button icon="sparkle" onClick={() => onSave(html)}>Generate notes</Button></PermissionGate>
        {rel.published && <Chip tone="success" icon="check">Published</Chip>}
      </Stack>
      <RichTextEditor key={`${rel.id}-${rel.notes.length}`} value={rel.notes || html} minHeight={160} label="Release notes" onChange={onSave} />
      <Stack gap="6" wrap><Switch label="Post to Slack" checked={slack} onChange={setSlack} /><Switch label="Email customers" checked={email} onChange={setEmail} /></Stack>
      <PermissionGate perm="planning.edit">
        <Stack gap="3"><Button variant="primary" icon="send" onClick={() => { onPublish({ slack, email }); toast.push({ title: `Published${slack ? ' and posted to Slack' : ''}${email ? ', emailing customers' : ''}` }); }}>{rel.published ? 'Republish' : 'Publish'}</Button>
          {rel.published && <Button icon="link" onClick={() => { navigator.clipboard?.writeText(link); toast.push({ title: 'Link copied' }); }}>Copy shareable link</Button>}</Stack>
      </PermissionGate>
    </Stack>
  );
}
