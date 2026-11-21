import { Prose } from './index.jsx';

const html = '<h2>Heading</h2><p>Body with <code>code</code>, a <a href="#">link</a> and <mark>an inline-commented phrase</mark>.</p><ul><li>One</li><li>Two</li></ul>';
export const Default = () => <Prose html={html} />;
export const Empty = () => <Prose html="" label="Empty body" />;
/** Untrusted markup is sanitised: the script, handler and javascript: link below render as inert text/links. */
const hostile = '<p>Safe text</p><script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">bad link</a><div onclick="alert(4)">click me</div>';
export const Sanitised = () => <Prose html={hostile} label="Sanitised body" />;
