'use client';

import type { ComponentType } from 'react';
import { screenComponents } from '@/screens';
import type { Variant } from './devices';
import { ProtoMode } from './PLink';

const components = screenComponents as Record<string, ComponentType<{ variant?: Variant }>>;

/**
 * Renders one design screen by name. Screens are fluid: give the parent a size
 * (a device screen, or 390×844 for thumbnails). `variant` picks the designed
 * state: default, empty, loading or error (KAN-96).
 */
export function ScreenView({ name, mode = 'live', variant = 'default' }: { name: string; mode?: 'live' | 'static'; variant?: Variant }) {
  const Screen = components[name];
  if (!Screen) return null;
  return (
    <ProtoMode.Provider value={mode}>
      <Screen variant={variant} />
    </ProtoMode.Provider>
  );
}
