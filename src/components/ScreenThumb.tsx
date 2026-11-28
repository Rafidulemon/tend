import { PhoneFrame } from './PhoneFrame';
import { ScreenView } from '@/proto/ScreenView';
import { SCREENS } from '@/proto/registry';
import s from './ScreenThumb.module.css';

/** A static, non-interactive preview of a screen, scaled by `zoom`. */
export function ScreenThumb({ name, zoom }: { name: string; zoom: number }) {
  return (
    <div className={s.thumb} style={{ width: 390 * zoom, height: 844 * zoom, borderRadius: 44 * zoom }} inert>
      <div style={{ width: 390, height: 844, transform: `scale(${zoom})`, transformOrigin: '0 0' }}>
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
