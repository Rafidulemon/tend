import { PhoneFrame } from './PhoneFrame';
import { ScreenView } from '@/proto/ScreenView';
import { SCREENS } from '@/proto/registry';
import s from './ScreenThumb.module.css';

/** A static, non-interactive preview of a screen, scaled by `zoom`. Desktop web panels preview at 1440 × 900. */
export function ScreenThumb({ name, zoom, desktop = false }: { name: string; zoom: number; desktop?: boolean }) {
  const w = desktop ? 1440 : 390;
  const h = desktop ? 900 : 844;
  return (
    <div className={s.thumb} style={{ width: w * zoom, height: h * zoom, borderRadius: (desktop ? 18 : 44) * zoom }} inert>
      <div style={{ width: w, height: h, transform: `scale(${zoom})`, transformOrigin: '0 0' }}>
        <ScreenView name={name} mode="static" />
      </div>
    </div>
  );
}

/** A static screen inside the device frame. Size is set with the `size` class (CSS variable --s). */
export function FramedScreen({ name, className }: { name: string; className?: string }) {
  return (
    <div className={`${s.framed} ${className ?? ''}`}>
      <div className={s.framedInner} inert>
        <PhoneFrame bar={SCREENS[name]?.bar ?? 'dark'}>
          <ScreenView name={name} mode="static" />
        </PhoneFrame>
      </div>
    </div>
  );
}
