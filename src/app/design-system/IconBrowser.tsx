'use client';

import { useDeferredValue, useState } from 'react';
import { Icon } from '@/design-system/icons';
import { ICON_DATA, ICON_GROUP_ORDER, ICON_NAME_LIST, type IconGroup, type IconName } from '@/design-system/icons.generated';
import { CopyText, markupToPng, saveBlob } from './assets';
import a from './assets.module.css';

const COLOURS = [
  { name: 'Pine Ink', value: '#10261F' },
  { name: 'Pine', value: '#1D3B30' },
  { name: 'Marigold', value: '#F3B33D' },
  { name: 'Persimmon', value: '#F26A44' },
  { name: 'White', value: '#FFFFFF' },
] as const;
const SIZES = [24, 48, 96, 192] as const;

function standalone(name: IconName, colour = 'currentColor', size = 24) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${colour}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON_DATA[name].svg}</svg>`;
}

export function IconBrowser() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<IconGroup | 'all'>('all');
  const [selected, setSelected] = useState<IconName>('paw');
  const [size, setSize] = useState<(typeof SIZES)[number]>(96);
  const [colour, setColour] = useState<string>(COLOURS[0].value);
  const [busy, setBusy] = useState(false);
  const q = useDeferredValue(query.trim().toLowerCase());

  const matches = ICON_NAME_LIST.filter((n) => (group === 'all' || ICON_DATA[n].group === group) && (!q || n.includes(q) || ICON_DATA[n].group.includes(q)));
  const groups = ICON_GROUP_ORDER.map((g) => ({ g, names: matches.filter((n) => ICON_DATA[n].group === g) })).filter((x) => x.names.length);
  const sel = ICON_DATA[selected];

  return (
    <div className={a.iconBrowser}>
      <div className={a.iconToolbar}>
        <input
          type="search"
          className={a.search}
          placeholder={`Search ${ICON_NAME_LIST.length} icons`}
          aria-label="Search icons"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className={a.filterRow} role="group" aria-label="Icon group">
          {(['all', ...ICON_GROUP_ORDER] as const).map((g) => (
            <button key={g} type="button" className={a.filter} aria-pressed={group === g} onClick={() => setGroup(g)}>
              {g}
            </button>
          ))}
        </div>
        <div className={a.actions}>
          <a className={a.primary} href="/design-system/downloads/pawly-icons.zip" download>
            All icons (.zip)
          </a>
          <a className={a.chip} href="/design-system/pawly-icons.svg" download>
            SVG sprite
          </a>
          <a className={a.chip} href="/design-system/pawly-icons.json" download>
            JSON
          </a>
        </div>
      </div>

      <div className={a.iconLayout}>
        <div className={a.iconResults}>
          {groups.length === 0 && <p className={a.empty}>No icon matches “{query}”.</p>}
          {groups.map(({ g, names }) => (
            <div key={g}>
              <h3 className={a.groupTitle}>
                {g} <span>{names.length}</span>
              </h3>
              <div className={a.iconGrid}>
                {names.map((n) => (
                  <button key={n} type="button" className={a.iconTile} aria-pressed={selected === n} onClick={() => setSelected(n)}>
                    <Icon name={n} size={24} />
                    <span>{n}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <aside className={a.iconDetail} aria-label={`Icon ${selected}`}>
          <div className={a.iconPreview} data-on-dark={colour === '#FFFFFF' ? '' : undefined}>
            <Icon name={selected} size={64} style={{ color: colour }} />
            <Icon name={selected} size={24} style={{ color: colour }} />
          </div>
          <div className={a.detailHead}>
            <strong>{selected}</strong>
            <span>{sel.group}</span>
          </div>

          <p className={a.detailLabel}>PNG export</p>
          <div className={a.filterRow} role="group" aria-label="PNG size">
            {SIZES.map((s) => (
              <button key={s} type="button" className={a.filter} aria-pressed={size === s} onClick={() => setSize(s)}>
                {s}px
              </button>
            ))}
          </div>
          <div className={a.colourRow} role="group" aria-label="Colour">
            {COLOURS.map((c) => (
              <button
                key={c.value}
                type="button"
                className={a.colourDot}
                style={{ background: c.value }}
                aria-pressed={colour === c.value}
                aria-label={`${c.name} ${c.value}`}
                title={`${c.name} ${c.value}`}
                onClick={() => setColour(c.value)}
              />
            ))}
          </div>
          <div className={a.actions}>
            <button
              type="button"
              className={a.primary}
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  saveBlob(await markupToPng(standalone(selected, colour, size), size, size), `${selected}-${size}.png`);
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? 'Exporting…' : `PNG ${size}px`}
            </button>
            <a className={a.chip} href={`/design-system/icons/${selected}.svg`} download>
              SVG
            </a>
            <CopyText className={a.chip} value={standalone(selected)} display="Copy SVG" />
          </div>

          <p className={a.detailLabel}>Use it</p>
          <dl className={a.snippetList}>
            <dt>React (web)</dt>
            <dd>
              <CopyText value={`<Icon name="${selected}" size={24} />`} />
            </dd>
            <dt>React Native (react-native-svg + pawly-icons.json)</dt>
            <dd>
              <CopyText value={`<SvgXml xml={icons['${selected}'].svg} width={24} height={24} color={c.textPrimary} />`} />
            </dd>
            <dt>SVG sprite</dt>
            <dd>
              <CopyText value={`<svg width="24" height="24" aria-hidden="true"><use href="/design-system/pawly-icons.svg#pw-${selected}" /></svg>`} />
            </dd>
            <dt>Name</dt>
            <dd>
              <CopyText value={selected} />
            </dd>
          </dl>
          <p className={a.hint}>Icons use currentColor, so they take the text colour. Give meaningful icons a label: {'<Icon name="bell" label="Notifications" />'}.</p>
        </aside>
      </div>
    </div>
  );
}
