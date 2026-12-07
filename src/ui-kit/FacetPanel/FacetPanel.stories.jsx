import { FacetPanel } from './index.jsx';

const facets = [['label', 'Labels'], ['priority', 'Priority']];
const results = [
  { facet: 'label', values: [{ key: 'l1', label: 'bug', count: 12 }, { key: 'l2', label: 'ux', count: 4 }], other: { key: 'other', label: 'Other', count: 2 }, none: { key: 'none', label: 'No value', count: 3 } },
  { facet: 'priority', values: [{ key: '2', label: 'High', count: 9 }], other: null, none: null },
];
export default { title: 'FacetPanel', component: FacetPanel };
export const Default = () => <FacetPanel facets={facets} results={results} onSee={() => {}} />;
export const Loading = () => <FacetPanel facets={facets} results={[]} loading onSee={() => {}} />;
export const Error = () => <FacetPanel facets={facets} results={[]} error="Could not refresh" onRetry={() => {}} onSee={() => {}} />;
export const Empty = () => <FacetPanel facets={facets} results={[{ facet: 'label', values: [], other: null, none: null }]} onSee={() => {}} />;
