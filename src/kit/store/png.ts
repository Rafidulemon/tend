// KAN-206: PNG writer for store assets that must not carry an alpha channel.
// A canvas always exports RGBA; the App Store icon, the store screenshots and the
// Google Play feature graphic must be 24-bit (RGB). This encodes RGB rows with the
// Sub / Up filters chosen per row and deflates them with CompressionStream (zlib).

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array, start = 0, end = bytes.length) {
  let c = 0xffffffff;
  for (let i = start; i < end; i++) c = CRC[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array) {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out, 4, 8 + data.length));
  return out;
}

async function deflate(data: Uint8Array) {
  const stream = new Blob([data as unknown as BlobPart]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Encode RGBA pixels (alpha composited onto `matte`) as an 8-bit RGB PNG. */
export async function encodeRgbPng(img: ImageData, matte = '#ffffff'): Promise<Blob> {
  const { width: w, height: h, data } = img;
  const m = parseInt(matte.slice(1), 16);
  const mr = (m >> 16) & 255;
  const mg = (m >> 8) & 255;
  const mb = m & 255;
  const stride = w * 3;
  const raw = new Uint8Array((stride + 1) * h);
  let prev = new Uint8Array(stride);
  let row = new Uint8Array(stride);
  const sub = new Uint8Array(stride);
  const up = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = data[i + 3];
      const o = x * 3;
      if (a === 255) {
        row[o] = data[i];
        row[o + 1] = data[i + 1];
        row[o + 2] = data[i + 2];
      } else {
        const f = a / 255;
        row[o] = Math.round(data[i] * f + mr * (1 - f));
        row[o + 1] = Math.round(data[i + 1] * f + mg * (1 - f));
        row[o + 2] = Math.round(data[i + 2] * f + mb * (1 - f));
      }
    }
    // Pick Sub or Up per row by the smaller sum of absolute values (a cheap heuristic).
    let sSub = 0;
    let sUp = 0;
    for (let i = 0; i < stride; i++) {
      const left = i >= 3 ? row[i - 3] : 0;
      sub[i] = (row[i] - left) & 255;
      up[i] = (row[i] - prev[i]) & 255;
      sSub += sub[i] < 128 ? sub[i] : 256 - sub[i];
      sUp += up[i] < 128 ? up[i] : 256 - up[i];
    }
    const off = y * (stride + 1);
    if (y > 0 && sUp < sSub) {
      raw[off] = 2;
      raw.set(up, off + 1);
    } else {
      raw[off] = 1;
      raw.set(sub, off + 1);
    }
    const t = prev;
    prev = row;
    row = t;
  }
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, w);
  dv.setUint32(4, h);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour (RGB)
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = await deflate(raw);
  const parts = [sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))];
  return new Blob(parts as unknown as BlobPart[], { type: 'image/png' });
}

/** Draw any image blob to a canvas of exactly w × h and return its pixels. */
export async function blobPixels(blob: Blob, w: number, h: number): Promise<ImageData> {
  const bmp = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas is not available');
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return ctx.getImageData(0, 0, w, h);
}

/** Re-encode any PNG blob as a 24-bit RGB PNG at w × h. */
export async function toRgbPng(blob: Blob, w: number, h: number, matte?: string) {
  return encodeRgbPng(await blobPixels(blob, w, h), matte);
}

export type PngInfo = { width: number; height: number; bitDepth: number; colourType: number; alpha: boolean; bytes: number };

/** Read a PNG's IHDR: real pixel size and colour type (2 = RGB, 6 = RGBA). */
export async function pngInfo(blob: Blob): Promise<PngInfo> {
  const b = new Uint8Array(await blob.slice(0, 33).arrayBuffer());
  const dv = new DataView(b.buffer);
  const colourType = b[25];
  return { width: dv.getUint32(16), height: dv.getUint32(20), bitDepth: b[24], colourType, alpha: colourType === 4 || colourType === 6, bytes: blob.size };
}
