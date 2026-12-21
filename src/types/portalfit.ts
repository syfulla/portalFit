export type OutputFormat = "pdf" | "jpg";
export type SizeUnit = "KB" | "MB";
export type RotationAngle = 0 | 90 | 180 | 270;
export type ProgressCallback = (message: string) => void;

export interface IngestResult {
  items: QueueItem[];
  skipped: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface WebAppJsonLd {
  "@context": "https://schema.org";
  "@type": "WebApplication";
  name: string;
  url: string;
  description: string;
  applicationCategory: string;
  operatingSystem: string;
  browserRequirements: string;
  offers: {
    "@type": "Offer";
    price: string;
    priceCurrency: string;
  };
  featureList: readonly string[];
}

export interface NormalizedCrop {
  /** Normalized 0..1 coordinates relative to the unrotated image */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface QueueItem {
  id: string;
  sourceName: string;
  sourceType: "image" | "pdf-page";
  pageIndex?: number;
  originalBytes: number;
  rotation: RotationAngle;
  cleanScan: boolean;
  crop?: NormalizedCrop;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

export interface ExactDimensions {
  width: number;
  height: number;
}

export interface CompressionTarget {
  format: OutputFormat;
  maxSizeValue: number;
  maxSizeUnit: SizeUnit;
  minSizeValue?: number;
  minSizeUnit: SizeUnit;
  exactDimensions?: ExactDimensions;
  twoOnOne?: boolean;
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
  outputDimensions?: ExactDimensions;
  exceededMaxWarning: boolean;
  belowMinWarning: boolean;
}

export interface PortalPreset {
  id: string;
  label: string;
  description: string;
  format: OutputFormat;
  maxSizeValue: string;
  maxSizeUnit: SizeUnit;
  minSizeValue?: string;
  minSizeUnit?: SizeUnit;
  exactDimensions?: { width: string; height: string };
  twoOnOne?: boolean;
}
