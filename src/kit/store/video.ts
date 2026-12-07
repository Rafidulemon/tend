'use client';

// KAN-206: preview video animatic. Each scene's screen is captured once from the
// prototype; frames are then composed on a 2D canvas (deterministic for a time t)
// and encoded offline with WebCodecs (H.264 + silent AAC) into an MP4.
//
// Apple only accepts app previews captured from the app itself, so this is the
// design animatic: timing, captions and motion for the release build capture.

import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type { CanvasFonts } from './capture';
import { C, SIZES, VIDEO, type AppSpec, type Lang } from './data';

export type Cut = 'portrait' | 'landscape';

export type SceneArt = {
  /** The screen alone (status bar included), 390 × 844 at a higher pixel ratio. */
  screen: ImageBitmap;
  /** The screen in its phone frame. */
  framed: ImageBitmap;
};

export type VideoArt = { scenes: SceneArt[]; icon: ImageBitmap; fonts: CanvasFonts };

type Segment =
  | { kind: 'intro'; start: number; end: number }
  | { kind: 'outro'; start: number; end: number }
  | { kind: 'scene'; i: number; start: number; end: number };

export function timeline(app: AppSpec): Segment[] {
  const segs: Segment[] = [{ kind: 'intro', start: 0, end: VIDEO.intro }];
  let t = VIDEO.intro;
  app.scenes.forEach((s, i) => {
    segs.push({ kind: 'scene', i, start: t, end: t + s.dur });
    t += s.dur;
  });
  segs.push({ kind: 'outro', start: t, end: t + VIDEO.outro });
  return segs;
}

export const cutSize = (cut: Cut) => (cut === 'portrait' ? SIZES.previewPortrait : SIZES.previewLandscape);

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Greedy wrap, then narrow the box while the line count holds (a balanced wrap). */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const greedy = (w: number) => {
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > w) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };
  const base = greedy(max);
  if (base.length < 2) return base;
  let lo = max * 0.5;
  let hi = max;
  for (let k = 0; k < 12; k++) {
    const mid = (lo + hi) / 2;
    if (greedy(mid).length > base.length) lo = mid;
    else hi = mid;
  }
  return greedy(hi);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

type Ink = { ink: string; soft: string };
const inkFor = (app: AppSpec): Ink => (app.groundDark ? { ink: C.frost, soft: '#C9D6CF' } : { ink: C.pineInk, soft: '#33433C' });

function text(
  ctx: CanvasRenderingContext2D,
  str: string,
  opts: {
    x: number;
    y: number;
    max: number;
    size: number;
    weight: number;
    family: string;
    color: string;
    lh: number;
    align?: CanvasTextAlign;
    spacing?: number;
    maxLines?: number;
    /** Centre the block vertically between y and this bottom edge. */
    centreTo?: number;
  },
) {
  ctx.font = `${opts.weight} ${opts.size}px ${opts.family}`;
  ctx.letterSpacing = `${opts.spacing ?? 0}px`;
  ctx.fillStyle = opts.color;
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = 'alphabetic';
  const lines = wrap(ctx, str, opts.max).slice(0, opts.maxLines ?? 3);
  let y = opts.y;
  if (opts.centreTo !== undefined) {
    // Cap height ≈ 0.72 em: centre the ink, not the line boxes.
    const block = opts.size * 0.72 + (lines.length - 1) * opts.size * opts.lh;
    y = opts.y + (opts.centreTo - opts.y - block) / 2 - opts.size * 0.28;
  }
  lines.forEach((l, i) => ctx.fillText(l, opts.x, y + opts.size + i * opts.size * opts.lh));
  ctx.letterSpacing = '0px';
  return lines.length * opts.size * opts.lh;
}

function drawBeans(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, ground: string, dark: boolean) {
  // Softer on marigold: sky and lilac over yellow turn muddy.
  const o = dark ? 0.16 : ground.toUpperCase() === C.marigold ? 0.1 : 0.2;
  const bob = Math.sin(t * 0.9) * 10;
  ctx.save();
  ctx.globalAlpha = o;
  ctx.fillStyle = C.coral;
  ctx.beginPath();
  ctx.ellipse(w * 0.06, h * 0.55 + bob, w * 0.16, w * 0.2, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.sky;
  ctx.beginPath();
  ctx.ellipse(w * 0.96, h * 0.4 - bob, w * 0.14, w * 0.18, 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.logoLilac;
  ctx.beginPath();
  ctx.ellipse(w * 0.9, h * 0.96 + bob, w * 0.2, w * 0.24, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Zoom and focus point over a scene for its camera move. */
function camera(motion: AppSpec['scenes'][number]['motion'], p: number) {
  const e = ease(p);
  switch (motion) {
    case 'push':
      return { z: 1 + 0.07 * e, fy: 0.45 };
    case 'pull':
      return { z: 1.07 - 0.07 * e, fy: 0.5 };
    case 'drift-up':
      return { z: 1.06, fy: 0.62 - 0.24 * e };
    case 'drift-down':
      return { z: 1.06, fy: 0.38 + 0.24 * e };
  }
}

/** Draw a screen image into a rounded box with a camera move and the tap ripple. */
function drawScreen(
  ctx: CanvasRenderingContext2D,
  img: ImageBitmap,
  box: { x: number; y: number; w: number; h: number; r: number },
  scene: AppSpec['scenes'][number],
  local: number,
) {
  const cam = camera(scene.motion, clamp01(local / scene.dur));
  ctx.save();
  roundRect(ctx, box.x, box.y, box.w, box.h, box.r);
  ctx.clip();
  const dw = box.w * cam.z;
  const dh = box.h * cam.z;
  const dx = box.x - (dw - box.w) * 0.5;
  const dy = box.y - (dh - box.h) * cam.fy;
  ctx.drawImage(img, dx, dy, dw, dh);
  if (scene.tap) {
    const tt = local - scene.tap.at;
    if (tt > -0.15 && tt < 0.7) {
      const sx = dx + (scene.tap.x / 390) * dw;
      const sy = dy + (scene.tap.y / 844) * dh;
      const unit = dw / 390;
      const press = clamp01((tt + 0.15) / 0.15);
      const p = clamp01(tt / 0.6);
      ctx.fillStyle = `rgba(16,38,31,${0.28 * press * (1 - p)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, unit * 20, 0, Math.PI * 2);
      ctx.fill();
      if (tt > 0) {
        ctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - p)})`;
        ctx.lineWidth = unit * 3;
        ctx.beginPath();
        ctx.arc(sx, sy, unit * (20 + 26 * easeOut(p)), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawCard(ctx: CanvasRenderingContext2D, app: AppSpec, art: VideoArt, lang: Lang, cut: Cut, local: number, outro: boolean) {
  const { w, h } = cutSize(cut);
  const bn = lang === 'bn';
  const { ink, soft } = inkFor(app);
  const f = art.fonts;
  const s = cut === 'portrait' ? 1 : 0.9;
  const icon = 220 * s;
  const appear = easeOut(clamp01(local / 0.7));
  const cy = h * (cut === 'portrait' ? 0.4 : 0.36);
  ctx.save();
  ctx.globalAlpha = appear;
  const z = 0.86 + 0.14 * appear;
  ctx.translate(w / 2, cy);
  ctx.scale(z, z);
  ctx.save();
  roundRect(ctx, -icon / 2, -icon / 2, icon, icon, icon * 0.23);
  ctx.shadowColor = 'rgba(0,0,0,.25)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, -icon / 2, -icon / 2, icon, icon, icon * 0.23);
  ctx.clip();
  ctx.drawImage(art.icon, -icon / 2, -icon / 2, icon, icon);
  ctx.restore();
  ctx.restore();

  const t2 = easeOut(clamp01((local - 0.25) / 0.6));
  ctx.save();
  ctx.globalAlpha = t2;
  ctx.translate(0, (1 - t2) * 24);
  text(ctx, app.name, { x: w / 2, y: cy + icon / 2 + 48 * s, max: w * 0.8, size: 92 * s, weight: 800, family: f.display, color: ink, lh: 1.1, align: 'center', spacing: -3 });
  const tagY = cy + icon / 2 + 48 * s + 92 * s * 1.25;
  text(ctx, app.tagline[lang], {
    x: w / 2,
    y: tagY,
    max: cut === 'portrait' ? w * 0.8 : w * 0.6,
    size: (bn ? 50 : 54) * s,
    weight: bn ? 600 : 560,
    family: bn ? f.bnSans : f.sans,
    color: soft,
    lh: bn ? 1.5 : 1.25,
    align: 'center',
  });
  if (outro && cut === 'landscape') {
    const label = bn ? 'Google Play-এ পাওয়া যাচ্ছে' : 'Get it on Google Play';
    ctx.font = `600 ${36}px ${bn ? f.bnSans : f.sans}`;
    const bw = ctx.measureText(label).width + 80;
    const by = tagY + 150;
    roundRect(ctx, w / 2 - bw / 2, by, bw, 76, 38);
    ctx.fillStyle = app.groundDark ? C.marigold : C.pineInk;
    ctx.fill();
    ctx.fillStyle = app.groundDark ? C.pineInk : C.frost;
    ctx.textAlign = 'center';
    ctx.fillText(label, w / 2, by + 50);
  }
  ctx.restore();
}

function drawScene(ctx: CanvasRenderingContext2D, app: AppSpec, art: VideoArt, lang: Lang, cut: Cut, i: number, local: number) {
  const { w, h } = cutSize(cut);
  const scene = app.scenes[i];
  const sa = art.scenes[i];
  const bn = lang === 'bn';
  const { ink } = inkFor(app);
  const f = art.fonts;
  const capIn = easeOut(clamp01((local - 0.1) / 0.5));
  if (cut === 'portrait') {
    // Caption band on top, the screen below (rounded, like the device's own corners).
    const top = 410;
    const sh = h - top - 64;
    const sw = (sh * 390) / 844;
    ctx.save();
    ctx.globalAlpha = capIn;
    ctx.translate(0, (1 - capIn) * 30);
    text(ctx, scene.caption[lang], {
      x: w / 2,
      y: 40,
      centreTo: top - 10,
      max: w - 120,
      size: bn ? 76 : 86,
      weight: bn ? 700 : 800,
      family: bn ? f.bnDisplay : f.display,
      color: ink,
      lh: bn ? 1.3 : 1.04,
      align: 'center',
      spacing: bn ? 0 : -2.8,
      maxLines: 2,
    });
    ctx.restore();
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.3)';
    ctx.shadowBlur = 50;
    ctx.shadowOffsetY = 18;
    roundRect(ctx, (w - sw) / 2, top, sw, sh, 52);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.restore();
    drawScreen(ctx, sa.screen, { x: (w - sw) / 2, y: top, w: sw, h: sh, r: 52 }, scene, local);
  } else {
    // Caption left, the framed phone right.
    const fh = 960;
    const fw = (fh * sa.framed.width) / sa.framed.height;
    const fx = 1180;
    const fy = 60 + Math.sin((local + i) * 1.3) * 6;
    ctx.save();
    ctx.globalAlpha = capIn;
    ctx.translate((1 - capIn) * -40, 0);
    ctx.save();
    roundRect(ctx, 170, 350, 72, 72, 17);
    ctx.clip();
    ctx.drawImage(art.icon, 170, 350, 72, 72);
    ctx.restore();
    ctx.font = `780 38px ${f.display}`;
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.fillText(app.name, 262, 398);
    text(ctx, scene.caption[lang], {
      x: 170,
      y: 462,
      max: 880,
      size: bn ? 92 : 108,
      weight: bn ? 700 : 800,
      family: bn ? f.bnDisplay : f.display,
      color: ink,
      lh: bn ? 1.28 : 1.02,
      spacing: bn ? 0 : -3.4,
      maxLines: 2,
    });
    ctx.restore();
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)';
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 24;
    ctx.drawImage(sa.framed, fx, fy, fw, fh);
    ctx.restore();
    // The screen inside the frame gets the camera move and the tap (bezel: 12 of 414 × 868).
    const bx = (12 / 414) * fw;
    const by = (12 / 868) * fh;
    drawScreen(ctx, sa.screen, { x: fx + bx, y: fy + by, w: fw - 2 * bx, h: fh - 2 * by, r: (52 / 414) * fw }, scene, local);
  }
}

function drawSegment(ctx: CanvasRenderingContext2D, app: AppSpec, art: VideoArt, lang: Lang, cut: Cut, seg: Segment, t: number) {
  const local = t - seg.start;
  if (seg.kind === 'scene') drawScene(ctx, app, art, lang, cut, seg.i, local);
  else drawCard(ctx, app, art, lang, cut, local, seg.kind === 'outro');
}

/** Draw the frame at time t (seconds). */
export function drawFrame(ctx: CanvasRenderingContext2D, app: AppSpec, art: VideoArt, lang: Lang, cut: Cut, t: number) {
  const { w, h } = cutSize(cut);
  const segs = timeline(app);
  ctx.save();
  ctx.fillStyle = app.ground;
  ctx.fillRect(0, 0, w, h);
  drawBeans(ctx, w, h, t, app.ground, app.groundDark);
  const idx = Math.max(0, segs.findIndex((s) => t >= s.start && t < s.end));
  const seg = segs[t >= segs[segs.length - 1].end ? segs.length - 1 : idx];
  const half = VIDEO.fade / 2;
  const next = segs[segs.indexOf(seg) + 1];
  const prev = segs[segs.indexOf(seg) - 1];
  if (next && t > seg.end - half) {
    // Crossfade into the next segment.
    const p = ease((t - (seg.end - half)) / VIDEO.fade);
    drawSegment(ctx, app, art, lang, cut, seg, t);
    paintOver(ctx, app, w, h, t, p, () => drawSegment(ctx, app, art, lang, cut, next, t));
  } else if (prev && t < seg.start + half) {
    const p = ease((t - (seg.start - half)) / VIDEO.fade);
    drawSegment(ctx, app, art, lang, cut, prev, t);
    paintOver(ctx, app, w, h, t, p, () => drawSegment(ctx, app, art, lang, cut, seg, t));
  } else {
    drawSegment(ctx, app, art, lang, cut, seg, t);
  }
  ctx.restore();
}

/** Draw `fn` over the current frame at opacity p (on the ground, so captions don't double up). */
function paintOver(ctx: CanvasRenderingContext2D, app: AppSpec, w: number, h: number, t: number, p: number, fn: () => void) {
  ctx.save();
  ctx.globalAlpha = p;
  ctx.fillStyle = app.ground;
  ctx.fillRect(0, 0, w, h);
  drawBeans(ctx, w, h, t, app.ground, app.groundDark);
  fn();
  ctx.restore();
}

export const videoDuration = (app: AppSpec) => timeline(app).at(-1)!.end;

export type EncodeResult = { blob: Blob; frames: number; seconds: number; audio: boolean; codec: string };

const AVC = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'];

/** Encode the animatic to MP4 (H.264, 30 fps constant, silent stereo AAC if available). */
export async function encodeMp4(app: AppSpec, art: VideoArt, lang: Lang, cut: Cut, onProgress: (p: number) => void): Promise<EncodeResult> {
  if (typeof VideoEncoder === 'undefined') throw new Error('This browser has no WebCodecs video encoder (use Chrome or Edge).');
  const { w, h } = cutSize(cut);
  const fps = VIDEO.fps;
  const seconds = videoDuration(app);
  const frames = Math.round(seconds * fps);
  const bitrate = cut === 'portrait' ? 9_000_000 : 10_000_000;

  let codec = '';
  for (const c of AVC) {
    const sup = await VideoEncoder.isConfigSupported({ codec: c, width: w, height: h, bitrate, framerate: fps });
    if (sup.supported) {
      codec = c;
      break;
    }
  }
  if (!codec) throw new Error('H.264 encoding is not supported in this browser.');

  const audioCfg: AudioEncoderConfig = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 };
  const audio = typeof AudioEncoder !== 'undefined' && !!(await AudioEncoder.isConfigSupported(audioCfg).catch(() => ({ supported: false }))).supported;

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width: w, height: h, frameRate: fps },
    audio: audio ? { codec: 'aac', numberOfChannels: 2, sampleRate: 48000 } : undefined,
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  });

  let failure: unknown = null;
  const ve = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (e) => (failure = e) });
  ve.configure({ codec, width: w, height: h, bitrate, framerate: fps, avc: { format: 'avc' }, latencyMode: 'quality' });

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');

  const step = 1e6 / fps;
  for (let i = 0; i < frames; i++) {
    if (failure) throw failure;
    drawFrame(ctx, app, art, lang, cut, i / fps);
    const frame = new VideoFrame(canvas, { timestamp: Math.round(i * step), duration: Math.round(step) });
    ve.encode(frame, { keyFrame: i % fps === 0 });
    frame.close();
    while (ve.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 1));
    if (i % 10 === 0) {
      onProgress(i / frames);
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  await ve.flush();
  ve.close();

  if (audio) {
    const ae = new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: (e) => (failure = e) });
    ae.configure(audioCfg);
    const total = Math.round(seconds * 48000);
    const n = 1024;
    for (let pos = 0; pos < total; pos += n) {
      const len = Math.min(n, total - pos);
      const data = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: len, numberOfChannels: 2, timestamp: Math.round((pos / 48000) * 1e6), data: new Float32Array(len * 2) });
      ae.encode(data);
      data.close();
    }
    await ae.flush();
    ae.close();
  }
  if (failure) throw failure;
  muxer.finalize();
  onProgress(1);
  return { blob: new Blob([muxer.target.buffer], { type: 'video/mp4' }), frames, seconds, audio, codec };
}
