/** The recommended review order (step id, title, one line). */
export const STEPS = [
  { id: 'plan', title: 'Product and plan', blurb: 'Start with the one-document plan, the review pack and the hand-off: what Draqen is and what you are asked to judge.' },
  { id: 'ux', title: 'UX mock', blurb: 'Click through the running mock as each persona, then read the component catalogue and the UI specs.' },
  { id: 'arch', title: 'Architecture diagrams', blurb: 'System context, AWS deployment, backend modules, sync, security layers, tenancy, portability and the ADRs behind them.' },
  { id: 'flows', title: 'Flows and jobs', blurb: 'Sixteen end-to-end flows and eleven scheduler diagrams: race conditions, failure paths, runaway jobs.' },
  { id: 'data', title: 'Data model and DB explorer', blurb: 'The offline database explorer, ER diagrams, table references, the six domain files and the merged permission and event catalogues.' },
  { id: 'browserdb', title: 'Browser database (local-first store)', blurb: 'The real per-user IndexedDB store of the sync engine: stores and keys, size model, quota and eviction, wipe and privacy. Not the server Postgres, not the mock demo store.' },
  { id: 'security', title: 'Security', blurb: 'Defence in depth, issue security levels, leakage paths, ban policy and code-access risks.' },
  { id: 'delivery', title: 'Delivery plan, costs and pricing', blurb: 'Feature docs, the generated build order and critical path, test and CI strategy, pricing and the cost model.' },
  { id: 'spikes', title: 'Spikes and risks', blurb: 'Eleven spike briefs and reports with their verdicts, and what is still unverified or pending real AWS.' },
  { id: 'decisions', title: 'Decisions pending', blurb: 'Owner answers already recorded, proposals waiting for your yes, and the open questions.' },
];
