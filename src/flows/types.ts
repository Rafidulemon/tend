/**
 * KAN-95 · User flows, wireframes and prototypes — the data contract.
 *
 * One `Flow` drives three views on /flows/<id>:
 *   1. the flow diagram (every node and edge),
 *   2. the low-fidelity wireframes (every `screen` node, drawn from its `blocks`),
 *   3. the clickable prototype (hotspots = any block field ending in `to` / `To`).
 *
 * Rules (checked by validate.ts; errors show on /flows in dev and fail the build):
 * - Node ids are unique inside a flow (kebab-case). `start` is a node id, normally the first screen.
 * - Every hotspot target (`to`, `backTo`, `actionTo`, `rowTo`, items[].to) is a node id in the same flow,
 *   AND there is an edge from this screen to that node. The diagram and the prototype can never disagree.
 * - Every node is reachable from `start`. Every non-`end` node has at least one outgoing edge.
 * - `decision` nodes have 2+ outgoing edges, each with a `label` (the answer). In the prototype the user picks one.
 * - `system` / `external` nodes are automatic: the prototype shows them briefly, then follows their first edge
 *   (put the happy path first). Extra edges (errors, timeouts) are shown in the diagram.
 * - `handoff` nodes point at another flow (e.g. vet sign-up → admin verifies the vet).
 * - English only. Money in BDT written ৳2,450. Use the shared personas (see the brief / design/SPEC.md).
 */

export type Role = 'parent' | 'vet' | 'seller' | 'admin';
export type Device = 'phone' | 'desktop';
export type Owner = 'Azmir' | 'Imtious' | 'Rafidul';

/* ------------------------------------------------------------------ */
/* Wireframe blocks (lo-fi, greyscale). Hotspot fields are marked ⇢.   */
/* ------------------------------------------------------------------ */

type ButtonKind = 'primary' | 'secondary' | 'ghost' | 'danger';

export type Block =
  /** Top bar. `backTo` ⇢ makes the back arrow a hotspot; `back` shows a non-interactive arrow. `actionTo` ⇢ for the right action. */
  | { t: 'appbar'; title: string; back?: boolean; backTo?: string; action?: string; actionTo?: string }
  /** Large screen title with optional sub-line. */
  | { t: 'heading'; text: string; sub?: string }
  /** Body copy. Give `text` for real words, or `lines` for grey placeholder lines. */
  | { t: 'text'; text?: string; lines?: number; muted?: boolean }
  /** Text field. `error` shows the error state; `to` ⇢ e.g. a field that opens a picker screen. */
  | { t: 'input'; label: string; value?: string; placeholder?: string; hint?: string; error?: string; suffix?: string; optional?: boolean; to?: string }
  /** Dropdown / picker field. */
  | { t: 'select'; label: string; value?: string; optional?: boolean; to?: string }
  | { t: 'textarea'; label: string; value?: string; optional?: boolean }
  /** One-time code boxes. */
  | { t: 'otp'; length?: number; filled?: number; hint?: string }
  /** Full-width button ⇢ */
  | { t: 'button'; label: string; kind?: ButtonKind; to?: string; disabled?: boolean }
  /** Buttons side by side ⇢ */
  | { t: 'buttons'; items: { label: string; kind?: ButtonKind; to?: string; disabled?: boolean }[] }
  /** Text link ⇢ */
  | { t: 'link'; label: string; to?: string; align?: 'left' | 'center' }
  /** List row (settings row, patient, order, document…) ⇢ */
  | { t: 'row'; title: string; sub?: string; meta?: string; badge?: string; avatar?: boolean; icon?: boolean; chevron?: boolean; to?: string }
  /** Card with optional media placeholder ⇢ (`to` = whole card, `actionTo` = its button) */
  | { t: 'card'; title: string; sub?: string; lines?: number; media?: boolean; badge?: string; action?: string; actionTo?: string; to?: string }
  /** Image / photo placeholder (box with a cross). */
  | { t: 'image'; label?: string; h?: number; round?: boolean }
  /** Chips; `selected` are indexes. `to` ⇢ makes the whole chip group a hotspot. */
  | { t: 'chips'; label?: string; items: string[]; selected?: number[]; to?: string }
  /** Tabs or segmented control. */
  | { t: 'tabs'; items: string[]; active?: number }
  | { t: 'toggle'; label: string; sub?: string; on?: boolean }
  /** Checkbox, or radio when `radio` is true. */
  | { t: 'check'; label: string; checked?: boolean; radio?: boolean }
  /** Step indicator for multi-step forms. */
  | { t: 'progress'; step: number; total: number; label?: string }
  /** 2–4 number tiles (dashboard KPIs). */
  | { t: 'stats'; items: { label: string; value: string }[] }
  /** Time slots grid. `to` ⇢ fires when a slot is picked. */
  | { t: 'slots'; label?: string; items: string[]; selected?: number; disabled?: number[]; to?: string }
  /** Month calendar placeholder; `selected` = day of month. */
  | { t: 'calendar'; label?: string; selected?: number; marked?: number[] }
  /** Chat transcript. */
  | { t: 'chat'; messages: { from: 'me' | 'them' | 'system'; text: string }[] }
  /** Chat input bar ⇢ (send) */
  | { t: 'composer'; placeholder?: string; to?: string }
  | { t: 'map'; h?: number; pins?: number }
  /** Document / photo upload field ⇢ */
  | { t: 'upload'; label: string; file?: string; status?: 'empty' | 'uploaded' | 'error'; hint?: string; to?: string }
  /** Inline message ⇢ (optional action) */
  | { t: 'banner'; text: string; tone?: 'info' | 'success' | 'warning' | 'error'; action?: string; to?: string }
  /** Key–value summary (order total, payout details…). */
  | { t: 'kv'; title?: string; items: { k: string; v: string; strong?: boolean }[] }
  /** Data table (desktop). `rowTo` ⇢ makes every row open the same node. */
  | { t: 'table'; columns: string[]; rows: string[][]; rowTo?: string; caption?: string }
  /** Desktop filter bar: search box + filter selects. */
  | { t: 'filters'; search?: string; items: string[] }
  /** Search field ⇢ */
  | { t: 'search'; placeholder: string; to?: string }
  | { t: 'divider'; label?: string }
  | { t: 'spacer'; h?: number }
  /** Side-by-side columns (desktop, or two small tiles on phone). `widths` are fr ratios. */
  | { t: 'columns'; cols: Block[][]; widths?: number[] }
  /** Document viewer placeholder (licence, NID, certificate). */
  | { t: 'doc'; label: string; h?: number }
  /** Vertical status timeline (order, verification, payout). */
  | { t: 'timeline'; items: { title: string; sub?: string; done?: boolean; current?: boolean }[] }
  /** Empty state ⇢ */
  | { t: 'empty'; title: string; text?: string; action?: string; to?: string }
  /** Bottom sheet (phone) or modal (desktop) drawn over the screen. Its blocks may contain hotspots. */
  | { t: 'sheet'; title: string; blocks: Block[] }
  /** Toast / snackbar at the bottom. */
  | { t: 'toast'; text: string }
  /** Bulleted or numbered text list. */
  | { t: 'list'; items: string[]; numbered?: boolean }
  /** Quantity / number stepper. */
  | { t: 'qty'; label: string; value: string }
  /** Star rating. */
  | { t: 'rating'; label?: string; value?: number };

/* ------------------------------------------------------------------ */
/* Nodes and edges                                                     */
/* ------------------------------------------------------------------ */

interface NodeBase {
  /** kebab-case, unique in the flow */
  id: string;
  /** Short label shown in the diagram (≤ 40 chars). */
  title: string;
}

export interface ScreenNode extends NodeBase {
  kind: 'screen';
  /** One line: what the user does here. */
  purpose: string;
  /** Design notes / annotations shown next to the wireframe (states, rules, edge cases). */
  notes?: string[];
  /** Name of the matching hi-fi screen in the Pawly app prototype (e.g. 'SignUp'), if one exists. */
  hifi?: string;
  /** Phone bottom navigation. */
  tabbar?: { items: string[]; active: number };
  /** Desktop sidebar navigation. */
  nav?: { items: string[]; active: number };
  blocks: Block[];
}

export interface DecisionNode extends NodeBase {
  kind: 'decision';
}

export interface SystemNode extends NodeBase {
  kind: 'system';
  /** What the backend / automation does, shown in the diagram and in the prototype transition. */
  note?: string;
}

export interface ExternalNode extends NodeBase {
  kind: 'external';
  /** Third party: bKash, Nagad, SSLCommerz, courier, Cal.com, SMS gateway… */
  note?: string;
}

export interface HandoffNode extends NodeBase {
  kind: 'handoff';
  /** The other flow this hands over to (its id). */
  flow: string;
  note?: string;
}

export interface EndNode extends NodeBase {
  kind: 'end';
  outcome?: 'success' | 'stop';
}

export type FlowNode = ScreenNode | DecisionNode | SystemNode | ExternalNode | HandoffNode | EndNode;

export interface Edge {
  from: string;
  to: string;
  /** Required on edges leaving a decision; optional elsewhere (e.g. "Pay", "Timeout"). */
  label?: string;
  /** happy = main path (drawn bold), alt = optional branch, error = failure path. Default: alt. */
  path?: 'happy' | 'alt' | 'error';
}

export interface OpenQuestion {
  /** Build ticket the question belongs on, e.g. 'KAN-125'. */
  ticket: string;
  owner: Owner;
  question: string;
  /** Why it matters for the design or the build. */
  why: string;
  /** What the wireframes currently assume. */
  proposal?: string;
  /** Set once the question is answered. It then shows as Decided and drops out of the open counts. */
  decision?: {
    answer: string;
    by: Owner;
    /** e.g. 'Sun 6 Dec 2026' */
    date: string;
  };
}

export interface Flow {
  /** URL slug, fixed per flow (see the brief). */
  id: string;
  role: Role;
  title: string;
  /** One sentence for the index card. */
  summary: string;
  /** Persona doing the flow, e.g. 'Nusrat Jahan, pet parent in Dhanmondi'. */
  actor: string;
  device: Device;
  /** Where the flow starts from (notification, tab, deep link…). */
  entry: string[];
  /** What "done" means. */
  success: string;
  /** Build tickets this flow informs (UI + API + app), e.g. ['KAN-139', 'KAN-116']. */
  tickets: string[];
  start: string;
  nodes: FlowNode[];
  edges: Edge[];
  questions: OpenQuestion[];
}
