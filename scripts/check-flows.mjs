// Validates the KAN-95 flow data without Next.js (Node 22.18+/24 strips the TypeScript types).
// Usage: node scripts/check-flows.mjs [flow-id-prefix]
// Data files may only use `import type` (no runtime imports), so Node can load them directly.

import { validateFlows } from '../src/flows/validate.ts';

const FILES = {
  'parent-core': 'parentCoreFlows',
  'parent-commerce': 'parentCommerceFlows',
  vet: 'vetFlows',
  'seller-admin': 'sellerAdminFlows',
};

const flows = [];
for (const [file, name] of Object.entries(FILES)) {
  const mod = await import(`../src/flows/data/${file}.ts`);
  flows.push(...(mod[name] ?? []));
}

const only = process.argv[2];
const errors = validateFlows(flows).filter((e) => !only || e.startsWith(only));
const shown = flows.filter((f) => !only || f.id.startsWith(only));

for (const f of shown) {
  const count = (k) => f.nodes.filter((n) => n.kind === k).length;
  console.log(
    `${f.id.padEnd(24)} ${String(count('screen')).padStart(2)} screens · ${String(f.nodes.length).padStart(2)} nodes · ${String(f.edges.length).padStart(2)} edges · ${f.questions.length} questions`,
  );
}
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log(`\n${shown.length} flow(s) OK`);
