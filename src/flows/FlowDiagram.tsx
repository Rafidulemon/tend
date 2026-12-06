import * as dagre from '@dagrejs/dagre';
import type { Edge, Flow, FlowNode } from './types';
import d from './diagram.module.css';

/** Node box sizes by kind (px). Titles wrap to fit. */
const SIZE: Record<FlowNode['kind'], [number, number]> = {
  screen: [178, 60],
  decision: [168, 84],
  system: [170, 56],
  external: [170, 56],
  handoff: [178, 58],
  end: [158, 46],
};

const CHAR = 6.5; // ≈ px per character at 12.5px

function wrap(text: string, width: number, maxLines = 3): string[] {
  const max = Math.max(8, Math.floor(width / CHAR));
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].slice(0, max - 1)}…`;
    return kept;
  }
  return lines;
}

function pathThrough(points: { x: number; y: number }[]): string {
  if (points.length < 2) return '';
  let s = `M${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i].x + points[i + 1].x) / 2;
    const my = (points[i].y + points[i + 1].y) / 2;
    s += ` Q${points[i].x},${points[i].y} ${mx},${my}`;
  }
  const last = points[points.length - 1];
  s += ` L${last.x},${last.y}`;
  return s;
}

const KIND_TAG: Partial<Record<FlowNode['kind'], string>> = { system: 'SYSTEM', external: 'THIRD PARTY', handoff: 'HAND-OFF' };

export function FlowDiagram({ flow, flowTitles }: { flow: Flow; flowTitles: Record<string, string> }) {
  const g = new dagre.graphlib.Graph({ multigraph: true });
  g.setGraph({ rankdir: 'TB', nodesep: 34, ranksep: 46, edgesep: 18, marginx: 24, marginy: 20 });
  g.setDefaultEdgeLabel(() => ({}));
  for (const n of flow.nodes) {
    const [width, height] = SIZE[n.kind];
    g.setNode(n.id, { width, height });
  }
  flow.edges.forEach((e, i) => {
    g.setEdge(e.from, e.to, { label: e.label ?? '', width: e.label ? Math.min(150, e.label.length * 6 + 14) : 0, height: e.label ? 20 : 0, labelpos: 'c' }, `e${i}`);
  });
  dagre.layout(g);

  const { width = 600, height = 300 } = g.graph();
  const screenNo = new Map(flow.nodes.filter((n) => n.kind === 'screen').map((n, i) => [n.id, i + 1]));
  const edgeList = g.edges().map((ref) => {
    const i = Number(ref.name?.slice(1));
    return { e: flow.edges[i] as Edge, points: g.edge(ref).points as { x: number; y: number }[], label: g.edge(ref) as { x?: number; y?: number } };
  });

  return (
    <div className={d.wrap}>
      <div className={d.scroller} tabIndex={0} aria-label={`Flow diagram: ${flow.title}`}>
        <svg className={d.svg} width={width} height={height} style={{ width: '100%', maxWidth: width, minWidth: Math.min(width, 760), height: 'auto' }} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Flow diagram for ${flow.title}`}>
          <defs>
            {(['happy', 'alt', 'error'] as const).map((k) => (
              <marker key={k} id={`arrow-${flow.id}-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" className={d[`head_${k}`]} />
              </marker>
            ))}
          </defs>

          {edgeList.map(({ e, points }, i) => {
            const kind = e.path ?? 'alt';
            return <path key={`p${i}`} d={pathThrough(points)} className={d[`edge_${kind}`]} markerEnd={`url(#arrow-${flow.id}-${kind})`} />;
          })}
          {edgeList.map(({ e, label }, i) =>
            e.label && label.x !== undefined && label.y !== undefined ? (
              <g key={`l${i}`} transform={`translate(${label.x},${label.y})`} className={d.edgeLabel}>
                <rect x={-(Math.min(150, e.label.length * 6 + 14) / 2)} y={-10} width={Math.min(150, e.label.length * 6 + 14)} height={20} rx={6} />
                <text textAnchor="middle" dy="4">
                  {e.label.length > 24 ? `${e.label.slice(0, 23)}…` : e.label}
                </text>
              </g>
            ) : null,
          )}

          {flow.nodes.map((n) => {
            const pos = g.node(n.id);
            const [w, h] = SIZE[n.kind];
            const x = pos.x - w / 2;
            const y = pos.y - h / 2;
            const inner = n.kind === 'decision' ? w - 56 : w - 24;
            const lines = wrap(n.title, inner, n.kind === 'decision' ? 3 : 2);
            const tag = KIND_TAG[n.kind];
            const textTop = pos.y - ((lines.length - 1) * 15) / 2 + (tag ? 7 : 0);
            const shape =
              n.kind === 'decision' ? (
                <polygon points={`${pos.x},${y} ${x + w},${pos.y} ${pos.x},${y + h} ${x},${pos.y}`} className={d.decision} />
              ) : n.kind === 'handoff' ? (
                <polygon points={`${x},${y} ${x + w - 14},${y} ${x + w},${pos.y} ${x + w - 14},${y + h} ${x},${y + h}`} className={d.handoff} />
              ) : (
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx={n.kind === 'end' ? h / 2 : 10}
                  className={n.kind === 'end' ? (n.outcome === 'stop' ? d.endStop : d.endOk) : d[n.kind]}
                />
              );
            const body = (
              <>
                {shape}
                {tag && (
                  <text x={x + 12} y={y + 14} className={d.tag}>
                    {tag}
                  </text>
                )}
                {n.kind === 'screen' && (
                  <g className={d.no}>
                    <circle cx={x} cy={y} r={11} />
                    <text x={x} y={y + 4} textAnchor="middle">
                      {screenNo.get(n.id)}
                    </text>
                  </g>
                )}
                <text className={n.kind === 'end' && n.outcome !== 'stop' ? d.labelLight : d.label} textAnchor="middle">
                  {lines.map((line, li) => (
                    <tspan key={li} x={pos.x} y={textTop + li * 15 + (tag ? 0 : 4)}>
                      {line}
                    </tspan>
                  ))}
                </text>
                <title>{n.kind === 'handoff' ? `${n.title} → ${flowTitles[n.flow] ?? n.flow}` : 'note' in n && n.note ? `${n.title}: ${n.note}` : n.title}</title>
              </>
            );
            if (n.kind === 'screen' || n.kind === 'decision' || n.kind === 'end' || n.kind === 'system' || n.kind === 'external')
              return (
                <a key={n.id} href={`#s=${n.id}`} className={d.node} aria-label={`Open ${n.title} in the prototype`}>
                  {body}
                </a>
              );
            return (
              <a key={n.id} href={`/flows/${n.flow}`} className={d.node} aria-label={`Open the ${flowTitles[n.flow] ?? n.flow} flow`}>
                {body}
              </a>
            );
          })}
        </svg>
      </div>
      <ul className={d.legend} aria-label="Legend">
        <li>
          <i className={d.lgScreen} />
          Screen (numbered)
        </li>
        <li>
          <i className={d.lgDecision} />
          Decision
        </li>
        <li>
          <i className={d.lgSystem} />
          System step
        </li>
        <li>
          <i className={d.lgExternal} />
          Third party
        </li>
        <li>
          <i className={d.lgHandoff} />
          Hand-off to another flow
        </li>
        <li>
          <i className={d.lgEnd} />
          End
        </li>
        <li>
          <b className={d.lgHappy} />
          Main path
        </li>
        <li>
          <b className={d.lgAlt} />
          Alternative
        </li>
        <li>
          <b className={d.lgError} />
          Failure
        </li>
      </ul>
    </div>
  );
}
