/** Plausible source lines for generated diffs (deterministic via the rng passed in). */
const NAMES = ['beginNetepayAttempt', 'reconcileLedger', 'resolveTenant', 'applyDiscount', 'syncInventory', 'refreshToken', 'buildInvoice', 'retryWebhook', 'parseCsvRow', 'mapStatus', 'loadCheckout', 'emitAudit'];
const SVC = ['payments', 'ledger', 'tenants', 'queue', 'cache', 'audit', 'billing'];
const TYPES = ['Attempt', 'Invoice', 'Tenant', 'Session', 'LedgerEntry', 'Order', 'Webhook'];
const MSG = ['attempt not found', 'tenant mismatch', 'ledger is locked', 'invalid amount', 'retry limit reached', 'unsupported currency'];
const WORDS = ['stub', 'idempotency', 'timeout', 'fallback', 'rounding', 'checkout', 'retry', 'backoff', 'currency', 'mock'];

const impl = (r, v, ind) => [
  () => `${ind}const ${v} = await ctx.${r.pick(SVC)}.${r.pick(NAMES)}(${r.pick(['id', 'input', 'attempt', 'opts'])});`,
  () => `${ind}if (!${v}) throw new Error('${r.pick(MSG)}');`,
  () => `${ind}// ${r.pick(WORDS)}: ${r.pick(WORDS)} ${r.pick(WORDS)} when ${r.pick(WORDS)} is ${r.int(2, 90)}ms`,
  () => `${ind}return { ...${v}, amount: Math.round(${v}.amount * ${r.int(1, 9)}.${r.int(0, 99)}), ok: true };`,
  () => `${ind}for (const item of ${v}.items ?? []) { total += item.qty * ${r.int(2, 800)}; }`,
  () => `${ind}logger.info(\`${r.pick(NAMES)} \${${v}.id} took \${Date.now() - start}ms\`);`,
  () => `${ind}export const ${r.pick(NAMES).toUpperCase()}_LIMIT = ${r.int(3, 5000)};`,
  () => `${ind}await ctx.${r.pick(SVC)}.${r.pick(NAMES)}({ id: ${v}.id, retries: ${r.int(0, 9)} });`,
];
const test = (r, v) => [
  () => `  it('${r.pick(WORDS)} ${r.pick(WORDS)} when ${r.pick(MSG)}', async () => {`,
  () => `    const ${v} = await ${r.pick(NAMES)}(fakeCtx(), { id: '${r.pick(WORDS)}-${r.int(1, 99)}' });`,
  () => `    expect(${v}.${r.pick(['ok', 'amount', 'status'])}).toBe(${r.pick(['true', r.int(1, 500), "'paid'"])});`,
  () => `    expect(stub.${r.pick(NAMES)}).toHaveBeenCalledTimes(${r.int(1, 4)});`,
  () => '  });',
];
const docs = (r) => [() => `## ${r.pick(WORDS)} ${r.pick(WORDS)}`, () => `- ${r.pick(WORDS)} is retried up to ${r.int(2, 9)} times with ${r.pick(WORDS)}.`, () => `Set \`${r.pick(NAMES).toUpperCase()}_TIMEOUT\` to ${r.int(5, 120)} seconds.`];
const gen = (r, v) => [() => `  ${r.pick(NAMES)}(req: ${r.pick(TYPES)}Request): Promise<${r.pick(TYPES)}Response>;`, () => `  readonly ${v}${r.int(1, 99)}: ${r.pick(['string', 'number', 'boolean'])};`, () => `export interface ${r.pick(TYPES)}${r.int(1, 99)} { id: string; ${v}: number }`];

export function makeLine(r, category) {
  const v = r.pick(['attempt', 'result', 'entry', 'tenant', 'order']);
  const pool = category === 'tests' ? test(r, v) : category === 'docs' ? docs(r) : category === 'generated' ? gen(r, v) : impl(r, v, r.pick(['  ', '    ', '  ', '      ']));
  return r.pick(pool)();
}
export const FILE_POOL = {
  implementation: ['src/checkout/netepay/beginAttempt.ts', 'src/ledger/reconcile.ts', 'src/tenants/resolve.ts', 'src/billing/invoice.ts', 'src/queue/retry.ts', 'src/cache/layer.ts', 'src/audit/emit.ts', 'src/inventory/sync.ts'],
  tests: ['src/checkout/netepay/beginAttempt.test.ts', 'src/ledger/reconcile.test.ts', 'src/billing/invoice.test.ts', 'tests/e2e/checkout.spec.ts'],
  docs: ['docs/checkout.md', 'README.md', 'docs/ledger.md'],
  generated: ['src/gen/openapi.generated.ts', 'src/gen/schema.generated.ts'],
};
