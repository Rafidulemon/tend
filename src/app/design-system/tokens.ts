// Reads tokens/pawly.tokens.json (W3C Design Tokens format) for the design-system page.
import raw from '../../../tokens/pawly.tokens.json';

export type FlatToken = { path: string[]; key: string; value: unknown; type?: string; description?: string };

type Node = Record<string, unknown>;

const isObj = (v: unknown): v is Node => typeof v === 'object' && v !== null && !Array.isArray(v);
const isLeaf = (v: unknown): v is Node => isObj(v) && '$value' in v;

function flatten(obj: Node, path: string[] = [], inheritedType?: string): FlatToken[] {
  const type = (typeof obj.$type === 'string' ? obj.$type : undefined) ?? inheritedType;
  if (isLeaf(obj)) {
    return [{ path, key: path.join('.'), value: obj.$value, type, description: typeof obj.$description === 'string' ? obj.$description : undefined }];
  }
  return Object.entries(obj)
    .filter(([k, v]) => !k.startsWith('$') && isObj(v))
    .flatMap(([k, v]) => flatten(v as Node, [...path, k], type));
}

export const ALL_TOKENS = flatten(raw as Node);
const BY_KEY = new Map(ALL_TOKENS.map((t) => [t.key, t]));

/** Follows DTCG aliases like "{color.brand.pine-ink}". */
export function resolve(value: unknown, depth = 0): unknown {
  if (depth > 10) return value;
  if (typeof value === 'string') {
    const m = value.match(/^\{(.+)\}$/);
    if (m) {
      const t = BY_KEY.get(m[1]);
      return t ? resolve(t.value, depth + 1) : value;
    }
  }
  return value;
}

/** Formats any token value as CSS-ish text. */
export function fmt(value: unknown): string {
  const v = resolve(value);
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map((x) => fmt(x)).join(', ');
  if (isObj(v)) {
    if ('hex' in v) return String(v.hex);
    if ('value' in v && 'unit' in v) return `${fmt(v.value)}${fmt(v.unit)}`;
    if ('offsetX' in v || 'blur' in v) {
      const inset = v.inset ? 'inset ' : '';
      return `${inset}${fmt(v.offsetX ?? 0)} ${fmt(v.offsetY ?? 0)} ${fmt(v.blur ?? 0)} ${fmt(v.spread ?? 0)} ${fmt(v.color)}`.trim();
    }
    return Object.entries(v)
      .map(([k, x]) => `${k}: ${fmt(x)}`)
      .join(' · ');
  }
  return String(v);
}

/** Tokens under a path prefix, e.g. group('color', 'light'). */
export function group(...prefix: string[]): FlatToken[] {
  return ALL_TOKENS.filter((t) => prefix.every((p, i) => t.path[i] === p));
}

/** Child names directly under a prefix (e.g. the styles under typography.mobile). */
export function children(...prefix: string[]): string[] {
  const seen: string[] = [];
  for (const t of group(...prefix)) {
    const name = t.path[prefix.length];
    if (name && !seen.includes(name)) seen.push(name);
  }
  return seen;
}

/** A composite (or grouped) value as a record, e.g. a typography style. */
export function composite(...path: string[]): Record<string, string> {
  const exact = BY_KEY.get(path.join('.'));
  if (exact) {
    const v = resolve(exact.value);
    if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fmt(x)]));
    return { value: fmt(v) };
  }
  return Object.fromEntries(group(...path).map((t) => [t.path.slice(path.length).join('.'), fmt(t.value)]));
}

export const tokenName = (t: FlatToken, drop: number) => t.path.slice(drop).join('-');
