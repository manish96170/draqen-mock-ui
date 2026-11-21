import { TriageRow } from './index.jsx';

const Row = (p) => <div style={{ height: 52, width: 620 }}><TriageRow id="t" title="Checkout fails on Safari" requester="jo@acme.test" customer="Acme" age="2d" {...p} /></div>;
export const Email = () => <Row source="email" />;
export const Slack = () => <Row source="slack" sla={{ state: 'warning', label: '45m' }} />;
export const Breached = () => <Row source="customer" sla={{ state: 'breached', label: '-2h' }} />;
export const Git = () => <Row source="git" active />;
export const Form = () => <Row source="form" selected />;
export const Api = () => <Row source="api" />;
export const Manual = () => <Row source="manual" />;
