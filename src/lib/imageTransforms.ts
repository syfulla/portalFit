import type { NormalizedCrop } from "../types/portalfit.ts";

export interface PixelRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

function clampByte(value: number): number {
  if (value < 0) return 0;
  if (value > 255) return 255;
  return Math.round(value);
}

/**
 * Enhances photographed documents on a canvas RGBA buffer:
 * lifts shadowed paper backgrounds toward white while keeping dark text crisp.
 */
export function applyCleanScanPixels(data: Uint8ClampedArray): void {
  const contrast = 1.35;
  const brightness = 18;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    // Pull light/shadowed paper pixels closer to white
    const paperLift = lum > 155 ? (lum - 155) * 0.45 : 0;

    data[i] = clampByte((r - 128) * contrast + 128 + brightness + paperLift);
    data[i + 1] = clampByte((g - 128) * contrast + 128 + brightness + paperLift);
    data[i + 2] = clampByte((b - 128) * contrast + 128 + brightness + paperLift);
  }
}

/**
 * Converts normalized (0..1) crop bounds into clamped pixel coordinates.
 */
export function resolveCropRect(
  srcW: number,
  srcH: number,
  crop?: NormalizedCrop
): PixelRect {
  if (!crop) {
    return { sx: 0, sy: 0, sw: srcW, sh: srcH };
  }

  const x = Math.max(0, Math.min(1, crop.x));
  const y = Math.max(0, Math.min(1, crop.y));
  const w = Math.max(0.05, Math.min(1 - x, crop.width));
  const h = Math.max(0.05, Math.min(1 - y, crop.height));

  return {
    sx: Math.round(x * srcW),
    sy: Math.round(y * srcH),
    sw: Math.max(1, Math.round(w * srcW)),
    sh: Math.max(1, Math.round(h * srcH)),
  };
}

/**
 * Computes a center-crop source rect so an image fills dstW x dstH without distortion.
 */
export function computeCoverRect(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number
): PixelRect {
  const srcRatio = srcW / srcH;
  const dstRatio = dstW / dstH;

  if (Math.abs(srcRatio - dstRatio) < 0.001) {
    return { sx: 0, sy: 0, sw: srcW, sh: srcH };
  }

  if (srcRatio > dstRatio) {
    const sw = Math.max(1, Math.round(srcH * dstRatio));
    const sx = Math.round((srcW - sw) / 2);
    return { sx, sy: 0, sw, sh: srcH };
  }

  const sh = Math.max(1, Math.round(srcW / dstRatio));
  const sy = Math.round((srcH - sh) / 2);
  return { sx: 0, sy, sw: srcW, sh };
}

/**
 * Groups items into pairs for 2-on-1 PDF page layout (e.g. ID Front + Back).
 */
export function pairForTwoOnOne<T>(items: readonly T[]): [T, T | null][] {
  const pairs: [T, T | null][] = [];
  for (let i = 0; i < items.length; i += 2) {
    pairs.push([items[i], items[i + 1] ?? null]);
  }
  return pairs;
}
