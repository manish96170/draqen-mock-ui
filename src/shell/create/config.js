/** Mock of GET /v1/teams/{id}/create-config?type= : which fields show, which are required on create, per issue type. */
const BASE = { acceptance: false, resolution: false, required: ['title'], customer: false };
export const TYPE_CONFIG = {
  'ty-task': BASE,
  'ty-story': { ...BASE, acceptance: true, required: ['title', 'acceptance'] },
  'ty-epic': { ...BASE, acceptance: true },
  'ty-bug': { ...BASE, required: ['title', 'priority'] },
  'ty-incident': { ...BASE, resolution: true, required: ['title', 'priority'] },
  'ty-request': { ...BASE, resolution: true, customer: true, required: ['title', 'customerId'] },
  'ty-change': BASE,
  'ty-spike': BASE,
};
export const configFor = (typeId, team) => ({ ...(TYPE_CONFIG[typeId] || BASE), customer: (TYPE_CONFIG[typeId] || BASE).customer || team?.key === 'SUP' });

export const TEMPLATES = [
  { id: 'tpl-bug', name: 'Bug report', typeId: 'ty-bug', title: 'Bug: ', description: '<p><strong>Steps to reproduce</strong></p><p><strong>Expected</strong></p><p><strong>Actual</strong></p>', priority: 2 },
  { id: 'tpl-story', name: 'User story', typeId: 'ty-story', title: 'As a … I want …', description: '<p>As a …, I want …, so that …</p>', acceptance: '<ul><li>Given … when … then …</li></ul>' },
  { id: 'tpl-esc', name: 'Customer escalation', typeId: 'ty-request', title: 'Escalation: ', description: '<p>Customer impact:</p>', priority: 1 },
];

export const EMPTY_FORM = { epicId: '', asSubIssue: false, parentKey: '', teamId: '', typeId: '', title: '', description: '', acceptance: '', resolution: '', statusId: '', priority: 0, assigneeId: null, labelIds: [], projectId: '', cycleId: '', dueDate: '', estimate: '', customerId: '', requester: '', visibleToCustomer: true, files: [], subs: [], relates: [] };
export const KEEP_ON_MORE = ['teamId', 'typeId', 'projectId', 'labelIds', 'assigneeId'];
