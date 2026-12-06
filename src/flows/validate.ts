import type { Block, Flow, FlowNode } from './types';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Every hotspot target in a block tree (including sheets and columns). */
export function hotspotTargets(blocks: Block[]): string[] {
  const out: string[] = [];
  const add = (v: unknown) => {
    if (typeof v === 'string' && v) out.push(v);
  };
  for (const b of blocks) {
    const r = b as Record<string, unknown>;
    add(r.to);
    add(r.backTo);
    add(r.actionTo);
    add(r.rowTo);
    if (b.t === 'buttons') b.items.forEach((i) => add(i.to));
    if (b.t === 'sheet') out.push(...hotspotTargets(b.blocks));
    if (b.t === 'columns') b.cols.forEach((c) => out.push(...hotspotTargets(c)));
  }
  return out;
}

/** Returns human-readable problems; empty when every flow is consistent. */
export function validateFlows(flows: Flow[]): string[] {
  const errors: string[] = [];
  const flowIds = new Set<string>();

  for (const f of flows) {
    const where = (msg: string) => errors.push(`${f.id}: ${msg}`);
    if (flowIds.has(f.id)) where('duplicate flow id');
    flowIds.add(f.id);

    const nodes = new Map<string, FlowNode>();
    for (const n of f.nodes) {
      if (nodes.has(n.id)) where(`duplicate node id "${n.id}"`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n.id)) where(`node id "${n.id}" is not kebab-case`);
      nodes.set(n.id, n);
    }
    if (!nodes.has(f.start)) where(`start "${f.start}" is not a node`);

    const out = new Map<string, string[]>();
    for (const e of f.edges) {
      if (!nodes.has(e.from)) where(`edge from unknown node "${e.from}"`);
      if (!nodes.has(e.to)) where(`edge to unknown node "${e.to}"`);
      out.set(e.from, [...(out.get(e.from) ?? []), e.to]);
    }

    for (const n of f.nodes) {
      const targets = out.get(n.id) ?? [];
      if (n.kind !== 'end' && targets.length === 0) where(`"${n.id}" has no outgoing edge`);
      if (n.kind === 'end' && targets.length > 0) where(`end node "${n.id}" has outgoing edges`);
      if (n.kind === 'decision') {
        const decisionEdges = f.edges.filter((e) => e.from === n.id);
        if (decisionEdges.length < 2) where(`decision "${n.id}" needs 2+ outgoing edges`);
        if (decisionEdges.some((e) => !e.label)) where(`every edge leaving decision "${n.id}" needs a label`);
      }
      if (n.kind === 'screen') {
        for (const t of hotspotTargets(n.blocks)) {
          if (!nodes.has(t)) where(`screen "${n.id}" has a hotspot to unknown node "${t}"`);
          else if (!targets.includes(t)) where(`screen "${n.id}" has a hotspot to "${t}" but no edge ${n.id} → ${t}`);
        }
      }
    }

    // Reachability from start.
    const seen = new Set<string>();
    const stack = [f.start];
    while (stack.length) {
      const id = stack.pop()!;
      if (seen.has(id)) continue;
      seen.add(id);
      stack.push(...(out.get(id) ?? []));
    }
    for (const n of f.nodes) if (!seen.has(n.id)) where(`"${n.id}" is not reachable from start`);

    if (!f.questions.length) where('no open questions logged');
    for (const q of f.questions) {
      if (!/^KAN-\d+$/.test(q.ticket)) where(`question ticket "${q.ticket}" is not a KAN key`);
      if (q.decision) {
        const m = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/.exec(q.decision.date);
        const day = m && new Date(Date.UTC(Number(m[4]), MONTHS.indexOf(m[3]), Number(m[2]))).getUTCDay();
        if (!m || WEEKDAYS[day!] !== m[1]) where(`decision date "${q.decision.date}" must look like "Sun 6 Dec 2026" with the right weekday`);
        if (!q.decision.answer.trim()) where(`decision on "${q.question.slice(0, 40)}…" has no answer`);
      }
    }
  }

  // Handoffs must point at real flows.
  for (const f of flows)
    for (const n of f.nodes)
      if (n.kind === 'handoff' && !flowIds.has(n.flow)) errors.push(`${f.id}: handoff "${n.id}" points at unknown flow "${n.flow}"`);

  return errors;
}
