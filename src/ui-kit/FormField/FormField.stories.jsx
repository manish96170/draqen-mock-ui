import { FormField } from './index.jsx';
import { Input } from '../Input/index.jsx';

export const States = () => (
  <div style={{ display: 'grid', gap: 16, width: 300 }}>
    <FormField label="Title" hint="Short and specific"><Input /></FormField>
    <FormField label="Key" error="Key already exists" required><Input defaultValue="ENG" /></FormField>
  </div>
);
/** A new error is announced once through the shared polite live region (the message itself is not role=alert). */
export const AnnouncedError = () => <div style={{ width: 300 }}><FormField label="Name" error="Name is required" required><Input /></FormField></div>;
