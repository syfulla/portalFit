import type { CompressionResult, QueueItem } from "@/types/portalfit";

export function makeQueueItem(overrides: Partial<QueueItem> = {}): QueueItem {
  return {
    id: "item-1",
    sourceName: "passport.pdf",
    sourceType: "pdf-page",
    pageIndex: 1,
    originalBytes: 204800,
    rotation: 0,
    cleanScan: false,
    width: 1200,
    height: 1600,
    blob: new Blob(["test"], { type: "image/png" }),
    previewUrl: "blob:http://localhost/preview-1",
    ...overrides,
  };
}

export function makeResult(
  overrides: Partial<CompressionResult> = {}
): CompressionResult {
  return {
    blob: new Blob(["pdf"], { type: "application/pdf" }),
    url: "blob:http://localhost/result-1",
    bytes: 188 * 1024,
    originalTotalBytes: 2 * 1024 * 1024,
    targetMaxBytes: 200 * 1024,
    format: "pdf",
    dpiUsed: 150,
    qualityUsed: 0.78,
    pageCount: 2,
    exceededMaxWarning: false,
    belowMinWarning: false,
    ...overrides,
  };
}
