import { SearchResultRow, Highlight } from './index.jsx';

const Row = (p) => <div style={{ height: 52, width: 620 }}><SearchResultRow id="r" icon="list" title="Fix checkout flow on Safari" snippet="…users report the checkout flow fails after the redirect…" terms={['checkout']} meta="ENG-12" {...p} /></div>;
export const Issue = () => <Row />;
export const Active = () => <Row active />;
export const Project = () => <Row icon="folder" kind="project" title="Checkout revamp" snippet="" meta="Project" />;
export const NoMatchTerms = () => <Row terms={[]} />;
export const HighlightOnly = () => <p><Highlight text="Hello checkout world" terms={['checkout', 'world']} /></p>;
