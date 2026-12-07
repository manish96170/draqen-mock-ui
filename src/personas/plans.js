export const PLANS = ['Free', 'Pro', 'Plus', 'Enterprise'];

const ADD = {
  Free: ['issues', 'boards'],
  Pro: ['cycles', 'roadmap', 'dashboards', 'webhooks', 'knowledge_base', 'collab_editing', 'reviews', 'time_tracking'],
  Plus: ['kb_public_site', 'kb_translations', 'customers', 'sla', 'automation', 'custom_workflows', 'import', 'reviews_full', 'view_insights', 'ai'],
  Enterprise: ['sso', 'audit', 'retention', 'blueprints', 'instance_console'],
};
export const featuresOf = (plan) => PLANS.slice(0, PLANS.indexOf(plan) + 1).flatMap((p) => ADD[p]);
export const entitled = (plan, feature) => !feature || featuresOf(plan).includes(feature);
/** Lowest plan that includes `feature`. */
export const planFor = (feature) => PLANS.find((p) => ADD[p].includes(feature)) || 'Enterprise';
