import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { sel } from './selectors.js';
import { SEEDS } from '../data/seeds/index.js';
import { useSupport, useSupportTickets } from './support.js';

/** Health badge meta: tone + icon shape (shape differs so colour is never the only carrier). */
export const healthMeta = (score) => (score >= 70 ? { tone: 'success', icon: 'check', key: 'good' } : score >= 45 ? { tone: 'warning', icon: 'info', key: 'watch' } : { tone: 'danger', icon: 'warning', key: 'risk' });

/** Customers + extras (owner, ARR, health, contract...) + live ticket counts and SLA health. */
export function useCustomers() {
  const base = useSelector(sel.customers.selectAll);
  const members = useSelector(sel.members.selectAll);
  const tickets = useSupportTickets();
  const { customers: over } = useSupport();
  return useMemo(() => base.map((c) => {
    const x = { ...SEEDS.support.customerExtras[c.id], ...over[c.id] };
    const mine = tickets.filter((t) => t.customerId === c.id);
    const open = mine.filter((t) => t.status !== 'resolved');
    const worst = Math.min(...open.map((t) => t.resolution ?? 9999), 9999);
    return { ...c, ...x, owner: members.find((m) => m.id === x.ownerId), tickets: mine, openTickets: open.length,
      sla: !open.length ? 'ok' : worst < 0 ? 'breached' : worst < 90 ? 'warning' : 'ok' };
  }), [base, members, tickets, over]);
}

/** Customer-portal visibility: org-wide only for customer admins AND when the customer's visibility mode is `org`. */
export function usePortalTickets(persona) {
  const tickets = useSupportTickets();
  const customer = useCustomers().find((c) => c.id === persona.customerId);
  const org = persona.perms.includes('ticket.view_org') && customer?.settings.visibility !== 'own';
  const visible = (tk) => !!tk && tk.customerId === persona.customerId && (org || tk.requesterId === persona.contactId);
  return { org, customer, tickets: tickets.filter(visible), visible, all: tickets };
}
