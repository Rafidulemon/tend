// Pre-test checks for KAN-205 (Round 0). Measures a rendered app screen the way a
// usability reviewer would on the smallest supported phone (iPhone SE, 375 × 667):
// tap targets, small text, sideways overflow and controls without a name.

export type CheckKind = 'target-aa' | 'target-hig' | 'text' | 'overflow' | 'name';

export const CHECKS: Record<CheckKind, { label: string; rule: string }> = {
  'target-aa': { label: 'Tap target under 24 px', rule: 'Fails WCAG 2.2 AA 2.5.8 (24 × 24 CSS px minimum).' },
  'target-hig': { label: 'Tap target under 44 px', rule: 'Below the 44 pt iOS and 48 dp Android guidance (passes WCAG AA).' },
  text: { label: 'Text under 11 px', rule: 'Smaller than iOS Caption 2 (11 pt); hard to read at arm’s length.' },
  overflow: { label: 'Text cut off', rule: 'Text that runs past the right edge of a 375 px screen and is not in a sideways scroller.' },
  name: { label: 'Control without a name', rule: 'A screen reader announces it as just “button” or “link”.' },
};

export type Finding = { kind: CheckKind; label: string; w: number; h: number; size?: number };

export type ScreenResult = {
  screen: string;
  app: string;
  counts: Record<CheckKind, number>;
  findings: Finding[];
};

const INTERACTIVE =
  'a[href], button, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="link"], [role="option"], input:not([type="hidden"]), select, textarea';

const zero = (): Record<CheckKind, number> => ({ 'target-aa': 0, 'target-hig': 0, text: 0, overflow: 0, name: 0 });

function visible(el: Element, root: Element) {
  const hidden = el.closest('[aria-hidden="true"], [inert]');
  if (hidden && hidden !== root && root.contains(hidden)) return false;
  for (let n: Element | null = el; n && n !== root; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
  }
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

function accessibleName(el: Element) {
  const aria = el.getAttribute('aria-label');
  if (aria && aria.trim()) return aria.trim();
  const by = el.getAttribute('aria-labelledby');
  if (by) {
    const t = by
      .split(/\s+/)
      .map((id) => el.ownerDocument.getElementById(id)?.textContent ?? '')
      .join(' ')
      .trim();
    if (t) return t;
  }
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
    if (el.labels && el.labels.length) return Array.from(el.labels).map((l) => l.textContent).join(' ').trim();
    if (el.getAttribute('placeholder')) return el.getAttribute('placeholder')!.trim();
    if (el instanceof HTMLInputElement && ['checkbox', 'radio'].includes(el.type)) {
      const lab = el.closest('label');
      if (lab?.textContent?.trim()) return lab.textContent.trim();
    }
  }
  const text = (el as HTMLElement).innerText?.trim();
  if (text) return text;
  const title = el.getAttribute('title');
  if (title) return title;
  const img = el.querySelector('img[alt]:not([alt=""]), svg[aria-label], [role="img"][aria-label]');
  if (img) return img.getAttribute('alt') || img.getAttribute('aria-label') || '';
  return '';
}

const short = (s: string) => (s.length > 48 ? s.slice(0, 46) + '…' : s).replace(/\s+/g, ' ');

/** Inline links inside running text are exempt from the target-size rule (WCAG 2.5.8). */
function inlineInText(el: Element) {
  if (el.tagName !== 'A') return false;
  const p = el.parentElement;
  if (!p) return false;
  const cs = getComputedStyle(el);
  if (cs.display !== 'inline') return false;
  return Array.from(p.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim().length > 2);
}

export function auditScreen(root: HTMLElement, screen: string, app: string, width: number): ScreenResult {
  const findings: Finding[] = [];
  const box = root.getBoundingClientRect();

  // 1. Tap targets and names
  const seen = new Set<Element>();
  root.querySelectorAll(INTERACTIVE).forEach((el) => {
    if (seen.has(el) || !visible(el, root)) return;
    seen.add(el);
    // A field wrapped in a <label> can be tapped anywhere on the label, so measure that.
    const wrap = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? el.closest('label') : null;
    const r = (wrap && root.contains(wrap) ? wrap : el).getBoundingClientRect();
    const name = accessibleName(el);
    const label = short(name || `<${el.tagName.toLowerCase()}>`);
    if (!name) findings.push({ kind: 'name', label, w: Math.round(r.width), h: Math.round(r.height) });
    if (inlineInText(el)) return;
    const min = Math.min(r.width, r.height);
    if (min < 23.5) findings.push({ kind: 'target-aa', label, w: Math.round(r.width), h: Math.round(r.height) });
    else if (r.width < 43.5 || r.height < 43.5) findings.push({ kind: 'target-hig', label, w: Math.round(r.width), h: Math.round(r.height) });
  });

  // 2. Small text: elements that hold their own text
  const textSeen = new Set<string>();
  root.querySelectorAll('*').forEach((el) => {
    const own = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim().length > 0);
    if (!own || !visible(el, root)) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    if (size >= 10.95) return;
    const text = short((el as HTMLElement).innerText || el.textContent || '');
    const key = `${size}|${text}`;
    if (textSeen.has(key)) return;
    textSeen.add(key);
    const r = el.getBoundingClientRect();
    findings.push({ kind: 'text', label: text, w: Math.round(r.width), h: Math.round(r.height), size: Math.round(size * 10) / 10 });
  });

  // 3. Text pushed past the right edge of the screen (cut off), unless it sits in a
  //    sideways scroller on purpose (chip rows, carousels).
  const limit = box.left + width + 1;
  const flagged: Element[] = [];
  root.querySelectorAll('*').forEach((el) => {
    if (flagged.some((f) => f.contains(el))) return;
    const own = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim().length > 0);
    if (!own) return;
    const r = el.getBoundingClientRect();
    if (r.right <= limit || r.width === 0 || !visible(el, root)) return;
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if ((ox === 'auto' || ox === 'scroll') && p.getBoundingClientRect().right <= limit) return;
    }
    flagged.push(el);
    findings.push({ kind: 'overflow', label: short((el as HTMLElement).innerText || `<${el.tagName.toLowerCase()}>`), w: Math.round(r.width), h: Math.round(r.height) });
  });

  const counts = zero();
  findings.forEach((f) => counts[f.kind]++);
  return { screen, app, counts, findings };
}

export function totals(results: ScreenResult[]) {
  const t = zero();
  results.forEach((r) => (Object.keys(t) as CheckKind[]).forEach((k) => (t[k] += r.counts[k])));
  return t;
}
