// A small Handlebars subset shared by the email, SMS and push templates:
// {{var}}, {{#each list}}…{{/each}} and {{#if var}}…{{/if}}. Providers that use
// Handlebars or Mustache (SendGrid, Postmark, Mailgun, most SMS gateways) can
// take the templates as they are.

export type SampleValue = string | number | boolean | Record<string, string>[];
export type Sample = Record<string, SampleValue>;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function vars(tpl: string, data: Sample, html: boolean) {
  return tpl.replace(/\{\{\s*([a-z_][\w.]*)\s*\}\}/gi, (m, key: string) => {
    const v = data[key];
    if (v === undefined || v === null || typeof v === 'object') return m;
    return html ? escapeHtml(String(v)) : String(v);
  });
}

/** Fill a template with sample data. `html` escapes values (as Handlebars does). */
export function fill(tpl: string, data: Sample, html = false): string {
  let out = tpl.replace(/\{\{#each\s+(\w+)\s*\}\}([\s\S]*?)\{\{\/each\}\}/g, (_, key: string, inner: string) => {
    const list = data[key];
    if (!Array.isArray(list)) return '';
    return list.map((item) => vars(inner, { ...data, ...item }, html)).join('');
  });
  out = out.replace(/\{\{#if\s+(\w+)\s*\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, key: string, inner: string) => (data[key] ? inner : ''));
  return vars(out, data, html);
}

/** Every variable a template uses, in order of first use (loop fields as list.field). */
export function variablesOf(tpl: string): string[] {
  const seen = new Set<string>();
  const loops = new Map<string, string>();
  tpl.replace(/\{\{#each\s+(\w+)\s*\}\}([\s\S]*?)\{\{\/each\}\}/g, (_, key: string, inner: string) => {
    loops.set(inner, key);
    seen.add(key);
    inner.replace(/\{\{\s*([a-z_][\w.]*)\s*\}\}/gi, (_m, f: string) => {
      seen.add(`${key}.${f}`);
      return '';
    });
    return '';
  });
  let rest = tpl;
  for (const inner of loops.keys()) rest = rest.split(inner).join('');
  rest.replace(/\{\{(#if\s+)?\s*([a-z_][\w.]*)\s*\}\}/gi, (_m, _if, key: string) => {
    seen.add(key);
    return '';
  });
  return Array.from(seen);
}
