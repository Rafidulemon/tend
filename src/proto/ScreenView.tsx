'use client';

import type { ComponentType } from 'react';
import { screenComponents } from '@/screens';
import { ProtoMode } from './PLink';

const components = screenComponents as Record<string, ComponentType>;

/** Renders one design screen (390×844) by name. */
export function ScreenView({ name, mode = 'live' }: { name: string; mode?: 'live' | 'static' }) {
  const Screen = components[name];
  if (!Screen) return null;
  return (
    <ProtoMode.Provider value={mode}>
      <Screen />
    </ProtoMode.Provider>
  );
}
