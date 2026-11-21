import { CodeBlock } from './index.jsx';

export const Plain = () => <CodeBlock code={'X-RateLimit-Requests-Limit: 5000\nX-RateLimit-Requests-Remaining: 4871'} label="Response headers" />;
export const WithCopy = () => <CodeBlock code="https://api.draqen.test/v1/webhooks/in/rule_1" label="URL" onCopy={() => {}} />;
