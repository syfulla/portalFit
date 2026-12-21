import type { ProgressCallback } from "../types/portalfit.ts";
import {
  BINARY_SEARCH_STEPS,
  DPI_STEPS,
  MAX_JPEG_QUALITY,
  MIN_JPEG_QUALITY,
} from "./constants.ts";

export interface EncodedCandidate<T> {
  payload: T;
  bytes: number;
}

export interface SizeSearchParams<T> {
  targetMaxBytes: number;
  targetMinBytes?: number;
  encodeAt: (dpi: number, quality: number) => Promise<EncodedCandidate<T>>;
  onProgress?: ProgressCallback;
}

export interface SizeSearchMatch<T> {
  payload: T;
  bytes: number;
  dpiUsed: number;
  qualityUsed: number;
  exceededMaxWarning: boolean;
  belowMinWarning: boolean;
}

export async function findBestFitCandidate<T>(
  params: SizeSearchParams<T>
): Promise<SizeSearchMatch<T>> {
  const { targetMaxBytes, targetMinBytes, encodeAt, onProgress } = params;

  let smallestFallback: {
    payload: T;
    bytes: number;
    dpi: number;
    quality: number;
  } | null = null;

  for (const dpi of DPI_STEPS) {
    onProgress?.(`Testing ${dpi} DPI at max quality...`);
    const maxCandidate = await encodeAt(dpi, MAX_JPEG_QUALITY);

    if (maxCandidate.bytes <= targetMaxBytes) {
      return {
        payload: maxCandidate.payload,
        bytes: maxCandidate.bytes,
        dpiUsed: dpi,
        qualityUsed: MAX_JPEG_QUALITY,
        exceededMaxWarning: false,
        belowMinWarning:
          targetMinBytes !== undefined && maxCandidate.bytes < targetMinBytes,
      };
    }

    onProgress?.(`Checking ${dpi} DPI floor...`);
    const minCandidate = await encodeAt(dpi, MIN_JPEG_QUALITY);

    if (!smallestFallback || minCandidate.bytes < smallestFallback.bytes) {
      smallestFallback = {
        payload: minCandidate.payload,
        bytes: minCandidate.bytes,
        dpi,
        quality: MIN_JPEG_QUALITY,
      };
    }

    if (minCandidate.bytes > targetMaxBytes) {
      // Even lowest quality at this DPI exceeds target; step down DPI
      continue;
    }

    let low = MIN_JPEG_QUALITY;
    let high = MAX_JPEG_QUALITY;
    let bestFit = {
      payload: minCandidate.payload,
      bytes: minCandidate.bytes,
      quality: MIN_JPEG_QUALITY,
    };

    for (let step = 0; step < BINARY_SEARCH_STEPS; step++) {
      const mid = (low + high) / 2;
      onProgress?.(
        `Tuning ${dpi} DPI (pass ${step + 1}/${BINARY_SEARCH_STEPS})...`
      );
      const candidate = await encodeAt(dpi, mid);

      if (candidate.bytes <= targetMaxBytes) {
        bestFit = {
          payload: candidate.payload,
          bytes: candidate.bytes,
          quality: mid,
        };
        low = mid;
      } else {
        high = mid;
      }
    }

    return {
      payload: bestFit.payload,
      bytes: bestFit.bytes,
      dpiUsed: dpi,
      qualityUsed: bestFit.quality,
      exceededMaxWarning: false,
      belowMinWarning:
        targetMinBytes !== undefined && bestFit.bytes < targetMinBytes,
    };
  }

  const fallback = smallestFallback!;
  return {
    payload: fallback.payload,
    bytes: fallback.bytes,
    dpiUsed: fallback.dpi,
    qualityUsed: fallback.quality,
    exceededMaxWarning: true,
    belowMinWarning: false,
  };
}
