import { cx } from '../_core/cx.js';
import { SafeHtml } from '../_core/SafeHtml.jsx';
import './styles.css';

/** Read-only rich-text rendering (article/doc body HTML from the editor). Optionally highlights inline-comment anchors. */
export function Prose({ html = '', className, label }) {
  return <SafeHtml html={html} className={cx('dq-prose', className)} aria-label={label} />;
}
