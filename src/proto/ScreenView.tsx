'use client';

import type { ComponentType } from 'react';
import { screenComponents } from '@/screens';
import type { Lang, Variant } from './devices';
import { ProtoMode } from './PLink';
import { isWebScreen } from './registry';

type ScreenProps = { variant?: Variant; lang?: Lang; onLang?: (lang: Lang) => void };
const components = screenComponents as Record<string, ComponentType<ScreenProps>>;

/**
 * Renders one design screen by name. Screens are fluid: give the parent a size
 * (a device screen, or 390×844 for thumbnails). `variant` picks the designed
 * state: default, empty, loading or error (KAN-96). Website pages (KAN-100) take
 * `lang` instead and scroll inside the frame like a browser page; their language
 * button calls `onLang` so the whole prototype switches.
 */
export function ScreenView({
  name,
  mode = 'live',
  variant = 'default',
  lang = 'en',
  onLang,
}: {
  name: string;
  mode?: 'live' | 'static';
  variant?: Variant;
  lang?: Lang;
  onLang?: (lang: Lang) => void;
}) {
  const Screen = components[name];
  if (!Screen) return null;
  if (isWebScreen(name)) {
    return (
      <ProtoMode.Provider value={mode}>
        <div data-scroll data-web-page style={{ position: 'absolute', inset: 0, overflowY: mode === 'static' ? 'hidden' : 'auto', overflowX: 'hidden', background: '#F4F6F1' }}>
          <Screen lang={lang} onLang={onLang} />
        </div>
      </ProtoMode.Provider>
    );
  }
  return (
    <ProtoMode.Provider value={mode}>
      <Screen variant={variant} />
    </ProtoMode.Provider>
  );
}
