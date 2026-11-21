import { ToastProvider, useToast } from './index.jsx';
import { Button } from '../Button/index.jsx';

const Demo = () => {
  const { push } = useToast();
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button onClick={() => push({ title: 'Issue archived', undo: () => push({ title: 'Restored', kind: 'success' }) })}>With undo</Button>
      <Button onClick={() => push({ title: 'Could not save', kind: 'error' })}>Error</Button>
    </div>
  );
};
export const Basic = () => <ToastProvider><Demo /></ToastProvider>;
/** Hover or focus a toast to pause its auto-dismiss (WCAG 2.2.1); it resumes on leave. */
export const PausesOnHover = () => <ToastProvider><Demo /></ToastProvider>;
