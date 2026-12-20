export type OutputFormat = "pdf" | "jpg";
export type SizeUnit = "KB" | "MB";
export type RotationAngle = 0 | 90 | 180 | 270;

export interface QueueItem {
  id: string;
  sourceName: string;
  sourceType: "image" | "pdf-page";
  pageIndex?: number;
  originalBytes: number;
  rotation: RotationAngle;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

export interface CompressionTarget {
  format: OutputFormat;
  maxSizeValue: number;
  maxSizeUnit: SizeUnit;
  minSizeValue?: number;
  minSizeUnit: SizeUnit;
}

export interface CompressionResult {
  blob: Blob;
  url: string;
  bytes: number;
  originalTotalBytes: number;
  targetMaxBytes: number;
  targetMinBytes?: number;
  format: OutputFormat;
  dpiUsed: number;
  qualityUsed: number;
  pageCount: number;
  exceededMaxWarning: boolean;
  belowMinWarning: boolean;
}
