import type { ReactNode } from 'react';
import type { Block, Device, ScreenNode } from './types';
import w from './wireframe.module.css';

/**
 * Low-fidelity wireframe of one screen node. Greyscale on purpose: structure, content and states only.
 * With `onGo`, every hotspot becomes a button that calls it with the target node id (the prototype).
 * Without it, the wireframe is static (the screen strip and thumbnails).
 */
export function Wireframe({
  screen,
  device,
  onGo,
  showHotspots = false,
}: {
  screen: ScreenNode;
  device: Device;
  onGo?: (to: string) => void;
  showHotspots?: boolean;
}) {
  const ctx: Ctx = { onGo, device };
  const overlays = screen.blocks.filter((b) => b.t === 'sheet' || b.t === 'toast');
  const body = screen.blocks.filter((b) => b.t !== 'sheet' && b.t !== 'toast');
  const bar = body[0]?.t === 'appbar' ? body[0] : null;
  const content = bar ? body.slice(1) : body;

  if (device === 'desktop') {
    return (
      <div className={w.desktop} data-hotspots={showHotspots ? '' : undefined}>
        <div className={w.chrome}>
          <span />
          <span />
          <span />
          <em>admin.pawly.app</em>
        </div>
        <div className={w.desktopBody}>
          {screen.nav && (
            <aside className={w.sidenav}>
              <strong>Pawly Admin</strong>
              {screen.nav.items.map((item, i) => (
                <span key={item} data-active={i === screen.nav!.active ? '' : undefined}>
                  <i />
                  {item}
                </span>
              ))}
            </aside>
          )}
          <div className={w.desktopMain}>
            {bar && renderBlock(bar, 'bar', ctx)}
            <div className={w.desktopContent}>{content.map((b, i) => renderBlock(b, String(i), ctx))}</div>
          </div>
        </div>
        {overlays.map((b, i) => renderBlock(b, `o${i}`, ctx))}
      </div>
    );
  }

  return (
    <div className={w.phone} data-hotspots={showHotspots ? '' : undefined}>
      <div className={w.status}>
        <span>9:41</span>
        <span className={w.statusIcons} />
      </div>
      {bar && renderBlock(bar, 'bar', ctx)}
      <div className={w.scroll}>{content.map((b, i) => renderBlock(b, String(i), ctx))}</div>
      {screen.tabbar && (
        <nav className={w.tabbar}>
          {screen.tabbar.items.map((item, i) => (
            <span key={item} data-active={i === screen.tabbar!.active ? '' : undefined}>
              <i />
              {item}
            </span>
          ))}
        </nav>
      )}
      {overlays.map((b, i) => renderBlock(b, `o${i}`, ctx))}
    </div>
  );
}

type Ctx = { onGo?: (to: string) => void; device: Device };

/** A hotspot: a real button in the prototype, a plain element in static wireframes. */
function Hot({ to, ctx, className, children, label }: { to?: string; ctx: Ctx; className?: string; children: ReactNode; label?: string }) {
  if (to && ctx.onGo) {
    const go = ctx.onGo;
    return (
      <button type="button" className={`${className ?? ''} ${w.hot}`} data-to={to} aria-label={label} onClick={() => go(to)}>
        {children}
      </button>
    );
  }
  return (
    <div className={`${className ?? ''} ${to ? w.hotStatic : ''}`} data-to={to}>
      {children}
    </div>
  );
}

const Lines = ({ n = 2 }: { n?: number }) => (
  <div className={w.lines}>
    {Array.from({ length: n }, (_, i) => (
      <span key={i} style={{ width: `${[92, 78, 85, 64, 88, 70][i % 6]}%` }} />
    ))}
  </div>
);

function renderBlock(b: Block, key: string, ctx: Ctx): ReactNode {
  switch (b.t) {
    case 'appbar':
      return (
        <div key={key} className={w.appbar}>
          {b.backTo ? (
            <Hot to={b.backTo} ctx={ctx} className={w.back} label="Back">
              ‹
            </Hot>
          ) : b.back ? (
            <span className={w.back}>‹</span>
          ) : (
            <span className={w.backSpacer} />
          )}
          <strong>{b.title}</strong>
          {b.action ? (
            <Hot to={b.actionTo} ctx={ctx} className={w.barAction}>
              {b.action}
            </Hot>
          ) : (
            <span className={w.backSpacer} />
          )}
        </div>
      );
    case 'heading':
      return (
        <div key={key} className={w.heading}>
          <h4>{b.text}</h4>
          {b.sub && <p>{b.sub}</p>}
        </div>
      );
    case 'text':
      return b.text ? (
        <p key={key} className={b.muted ? w.textMuted : w.text}>
          {b.text}
        </p>
      ) : (
        <Lines key={key} n={b.lines ?? 2} />
      );
    case 'input':
    case 'select':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={w.field}>
          <span className={w.label}>
            {b.label}
            {b.optional && <em>Optional</em>}
          </span>
          <span className={`${w.box} ${b.t === 'input' && b.error ? w.boxError : ''}`}>
            <span className={b.value ? w.value : w.placeholder}>{b.value ?? (b.t === 'input' ? b.placeholder : 'Select') ?? ''}</span>
            {b.t === 'input' && b.suffix && <span className={w.suffix}>{b.suffix}</span>}
            {b.t === 'select' && <span className={w.suffix}>▾</span>}
          </span>
          {b.t === 'input' && b.error && <span className={w.error}>{b.error}</span>}
          {b.t === 'input' && !b.error && b.hint && <span className={w.hint}>{b.hint}</span>}
        </Hot>
      );
    case 'textarea':
      return (
        <div key={key} className={w.field}>
          <span className={w.label}>
            {b.label}
            {b.optional && <em>Optional</em>}
          </span>
          <span className={`${w.box} ${w.area}`}>
            <span className={b.value ? w.value : w.placeholder}>{b.value ?? 'Write a note'}</span>
          </span>
        </div>
      );
    case 'otp': {
      const n = b.length ?? 6;
      return (
        <div key={key} className={w.field}>
          <span className={w.otp}>
            {Array.from({ length: n }, (_, i) => (
              <span key={i}>{i < (b.filled ?? 0) ? '•' : ''}</span>
            ))}
          </span>
          {b.hint && <span className={w.hint}>{b.hint}</span>}
        </div>
      );
    }
    case 'button':
      return (
        <Hot key={key} to={b.disabled ? undefined : b.to} ctx={ctx} className={`${w.btn} ${w[`btn_${b.kind ?? 'primary'}`]} ${b.disabled ? w.disabled : ''}`}>
          {b.label}
        </Hot>
      );
    case 'buttons':
      return (
        <div key={key} className={w.btnRow}>
          {b.items.map((it, i) => (
            <Hot key={i} to={it.disabled ? undefined : it.to} ctx={ctx} className={`${w.btn} ${w[`btn_${it.kind ?? (i === b.items.length - 1 ? 'primary' : 'secondary')}`]} ${it.disabled ? w.disabled : ''}`}>
              {it.label}
            </Hot>
          ))}
        </div>
      );
    case 'link':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={`${w.link} ${b.align === 'left' ? w.left : ''}`}>
          {b.label}
        </Hot>
      );
    case 'row':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={w.row}>
          {b.avatar && <span className={w.avatar} />}
          {b.icon && <span className={w.icon} />}
          <span className={w.rowText}>
            <strong>{b.title}</strong>
            {b.sub && <span>{b.sub}</span>}
          </span>
          {b.badge && <span className={w.badge}>{b.badge}</span>}
          {b.meta && <span className={w.meta}>{b.meta}</span>}
          {(b.chevron || b.to) && <span className={w.chev}>›</span>}
        </Hot>
      );
    case 'card':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={w.card}>
          {b.media && <span className={`${w.image} ${w.cardMedia}`} />}
          <span className={w.cardHead}>
            <strong>{b.title}</strong>
            {b.badge && <span className={w.badge}>{b.badge}</span>}
          </span>
          {b.sub && <span className={w.cardSub}>{b.sub}</span>}
          {b.lines ? <Lines n={b.lines} /> : null}
          {b.action &&
            (b.actionTo && ctx.onGo && !b.to ? (
              <Hot to={b.actionTo} ctx={ctx} className={`${w.btn} ${w.btn_secondary} ${w.btnSmall}`}>
                {b.action}
              </Hot>
            ) : (
              <span className={`${w.btn} ${w.btn_secondary} ${w.btnSmall} ${b.actionTo ? w.hotStatic : ''}`}>{b.action}</span>
            ))}
        </Hot>
      );
    case 'image':
      return (
        <div key={key} className={`${w.image} ${b.round ? w.round : ''}`} style={{ height: b.round ? undefined : (b.h ?? 140) }}>
          {b.label && <span>{b.label}</span>}
        </div>
      );
    case 'chips':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={w.chipsWrap}>
          {b.label && <span className={w.label}>{b.label}</span>}
          <span className={w.chips}>
            {b.items.map((c, i) => (
              <span key={c + i} data-on={b.selected?.includes(i) ? '' : undefined}>
                {c}
              </span>
            ))}
          </span>
        </Hot>
      );
    case 'tabs':
      return (
        <div key={key} className={w.tabs}>
          {b.items.map((it, i) => (
            <span key={it} data-on={i === (b.active ?? 0) ? '' : undefined}>
              {it}
            </span>
          ))}
        </div>
      );
    case 'toggle':
      return (
        <div key={key} className={w.toggleRow}>
          <span className={w.rowText}>
            <strong>{b.label}</strong>
            {b.sub && <span>{b.sub}</span>}
          </span>
          <span className={w.switch} data-on={b.on ? '' : undefined} />
        </div>
      );
    case 'check':
      return (
        <div key={key} className={w.check}>
          <span className={b.radio ? w.radio : w.checkbox} data-on={b.checked ? '' : undefined} />
          <span>{b.label}</span>
        </div>
      );
    case 'progress':
      return (
        <div key={key} className={w.progress}>
          <span className={w.hint}>
            Step {b.step} of {b.total}
            {b.label ? ` · ${b.label}` : ''}
          </span>
          <span className={w.progressBar}>
            {Array.from({ length: b.total }, (_, i) => (
              <span key={i} data-on={i < b.step ? '' : undefined} />
            ))}
          </span>
        </div>
      );
    case 'stats':
      return (
        <div key={key} className={w.stats}>
          {b.items.map((s) => (
            <span key={s.label}>
              <strong>{s.value}</strong>
              <em>{s.label}</em>
            </span>
          ))}
        </div>
      );
    case 'slots':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={w.slotsWrap}>
          {b.label && <span className={w.label}>{b.label}</span>}
          <span className={w.slots}>
            {b.items.map((s, i) => (
              <span key={s + i} data-on={i === b.selected ? '' : undefined} data-off={b.disabled?.includes(i) ? '' : undefined}>
                {s}
              </span>
            ))}
          </span>
        </Hot>
      );
    case 'calendar':
      return (
        <div key={key} className={w.calendar}>
          {b.label && <span className={w.label}>{b.label}</span>}
          <span className={w.calGrid}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <em key={`h${i}`}>{d}</em>
            ))}
            {Array.from({ length: 31 }, (_, i) => (
              <span key={i} data-on={i + 1 === b.selected ? '' : undefined} data-mark={b.marked?.includes(i + 1) ? '' : undefined}>
                {i + 1}
              </span>
            ))}
          </span>
        </div>
      );
    case 'chat':
      return (
        <div key={key} className={w.chat}>
          {b.messages.map((m, i) => (
            <span key={i} className={w[`msg_${m.from}`]}>
              {m.text}
            </span>
          ))}
        </div>
      );
    case 'composer':
      return (
        <div key={key} className={w.composer}>
          <span className={w.placeholder}>{b.placeholder ?? 'Message'}</span>
          <Hot to={b.to} ctx={ctx} className={w.send} label="Send">
            ➤
          </Hot>
        </div>
      );
    case 'map':
      return (
        <div key={key} className={w.map} style={{ height: b.h ?? 180 }}>
          {Array.from({ length: b.pins ?? 4 }, (_, i) => (
            <i key={i} style={{ left: `${[22, 58, 40, 74, 30, 64][i % 6]}%`, top: `${[30, 22, 60, 52, 75, 80][i % 6]}%` }} />
          ))}
        </div>
      );
    case 'upload':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={`${w.upload} ${b.status === 'uploaded' ? w.uploaded : ''} ${b.status === 'error' ? w.boxError : ''}`}>
          <strong>{b.status === 'uploaded' ? '✓ ' : b.status === 'error' ? '! ' : '+ '}{b.label}</strong>
          <span>{b.file ?? b.hint ?? 'Take a photo or choose a file'}</span>
        </Hot>
      );
    case 'banner':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={`${w.banner} ${w[`tone_${b.tone ?? 'info'}`]}`}>
          <span className={w.bannerIcon}>{{ info: 'i', success: '✓', warning: '!', error: '×' }[b.tone ?? 'info']}</span>
          <span className={w.bannerText}>{b.text}</span>
          {b.action && <span className={w.bannerAction}>{b.action}</span>}
        </Hot>
      );
    case 'kv':
      return (
        <div key={key} className={w.kv}>
          {b.title && <span className={w.label}>{b.title}</span>}
          {b.items.map((it) => (
            <span key={it.k} className={it.strong ? w.kvStrong : undefined}>
              <em>{it.k}</em>
              <b>{it.v}</b>
            </span>
          ))}
        </div>
      );
    case 'table':
      return (
        <div key={key} className={w.tableWrap}>
          {b.caption && <span className={w.label}>{b.caption}</span>}
          <div className={w.table} style={{ gridTemplateColumns: `repeat(${b.columns.length}, minmax(0, 1fr))` }}>
            {b.columns.map((c) => (
              <span key={c} className={w.th}>
                {c}
              </span>
            ))}
            {b.rows.map((r, ri) =>
              b.rowTo ? (
                <Hot key={ri} to={b.rowTo} ctx={ctx} className={w.tr} label={r[0]}>
                  {r.map((cell, ci) => (
                    <span key={ci}>{cell}</span>
                  ))}
                </Hot>
              ) : (
                <div key={ri} className={w.tr}>
                  {r.map((cell, ci) => (
                    <span key={ci}>{cell}</span>
                  ))}
                </div>
              ),
            )}
          </div>
        </div>
      );
    case 'filters':
      return (
        <div key={key} className={w.filters}>
          {b.search && <span className={`${w.box} ${w.searchBox}`}>⌕ {b.search}</span>}
          {b.items.map((f) => (
            <span key={f} className={w.filterPill}>
              {f} ▾
            </span>
          ))}
        </div>
      );
    case 'search':
      return (
        <Hot key={key} to={b.to} ctx={ctx} className={`${w.box} ${w.searchBox}`}>
          <span className={w.placeholder}>⌕ {b.placeholder}</span>
        </Hot>
      );
    case 'divider':
      return (
        <div key={key} className={w.divider}>
          {b.label && <span>{b.label}</span>}
        </div>
      );
    case 'spacer':
      return <div key={key} style={{ height: b.h ?? 12 }} />;
    case 'columns':
      return (
        <div key={key} className={w.columns} style={{ gridTemplateColumns: (b.widths ?? b.cols.map(() => 1)).map((n) => `minmax(0, ${n}fr)`).join(' ') }}>
          {b.cols.map((col, i) => (
            <div key={i} className={w.col}>
              {col.map((cb, j) => renderBlock(cb, `${key}-${i}-${j}`, ctx))}
            </div>
          ))}
        </div>
      );
    case 'doc':
      return (
        <div key={key} className={w.doc} style={{ height: b.h ?? 220 }}>
          <span className={w.docPage}>
            <Lines n={6} />
          </span>
          <em>{b.label}</em>
        </div>
      );
    case 'timeline':
      return (
        <div key={key} className={w.timeline}>
          {b.items.map((it, i) => (
            <span key={i} data-done={it.done ? '' : undefined} data-current={it.current ? '' : undefined}>
              <i />
              <strong>{it.title}</strong>
              {it.sub && <em>{it.sub}</em>}
            </span>
          ))}
        </div>
      );
    case 'empty':
      return (
        <div key={key} className={w.empty}>
          <span className={w.emptyArt} />
          <strong>{b.title}</strong>
          {b.text && <span>{b.text}</span>}
          {b.action && (
            <Hot to={b.to} ctx={ctx} className={`${w.btn} ${w.btn_primary} ${w.btnSmall}`}>
              {b.action}
            </Hot>
          )}
        </div>
      );
    case 'sheet':
      return (
        <div key={key} className={ctx.device === 'desktop' ? w.modalLayer : w.sheetLayer}>
          <div className={ctx.device === 'desktop' ? w.modal : w.sheet}>
            {ctx.device === 'phone' && <span className={w.grabber} />}
            <strong className={w.sheetTitle}>{b.title}</strong>
            {b.blocks.map((sb, i) => renderBlock(sb, `${key}-${i}`, ctx))}
          </div>
        </div>
      );
    case 'toast':
      return (
        <div key={key} className={w.toast}>
          {b.text}
        </div>
      );
    case 'list': {
      const Tag = b.numbered ? 'ol' : 'ul';
      return (
        <Tag key={key} className={w.list}>
          {b.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </Tag>
      );
    }
    case 'qty':
      return (
        <div key={key} className={w.qty}>
          <span>{b.label}</span>
          <span className={w.qtyCtrl}>
            <i>−</i>
            <b>{b.value}</b>
            <i>+</i>
          </span>
        </div>
      );
    case 'rating':
      return (
        <div key={key} className={w.rating}>
          {b.label && <span className={w.label}>{b.label}</span>}
          <span>
            {Array.from({ length: 5 }, (_, i) => (
              <i key={i}>{i < (b.value ?? 0) ? '★' : '☆'}</i>
            ))}
          </span>
        </div>
      );
    default:
      return null;
  }
}
