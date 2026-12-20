import type { OutputFormat, SizeUnit } from "../types/portalfit.ts";

export const APP_NAME = "PortalFit";
export const APP_TAGLINE =
  "Exact-size PDF & photo compressor for strict upload portals";
export const PRIVACY_BADGE_TEXT =
  "100% in-browser — your files never leave your device.";
export const DISCLAIMER_TEXT =
  "PortalFit is provided as-is without warranty. Always preview your compressed file to verify text legibility and portal requirements before submitting official documents.";

export const ACCEPTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export const ACCEPTED_PDF_MIME_TYPE = "application/pdf";

export const HEIC_EXTENSIONS = [".heic", ".heif"] as const;
export const IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ...HEIC_EXTENSIONS,
] as const;
export const PDF_EXTENSIONS = [".pdf"] as const;

export const ACCEPTED_FILE_INPUT = [
  ...ACCEPTED_IMAGE_MIME_TYPES,
  ACCEPTED_PDF_MIME_TYPE,
  ...IMAGE_EXTENSIONS,
  ...PDF_EXTENSIONS,
].join(",");

export const SUPPORTED_FORMATS_LABEL =
  "Supports JPG, PNG, WebP, HEIC (iOS/Apple), and multi-page PDF";
export const UNSUPPORTED_FILES_HINT = "Use JPG, PNG, WebP, HEIC, or PDF.";

export const PDF_WORKER_SRC = "/pdf.worker.min.mjs";
export const PDF_BASE_DPI = 150;
export const PDF_POINTS_PER_INCH = 72;

export const DPI_STEPS = [150, 110, 85] as const;
export const MIN_JPEG_QUALITY = 0.15;
export const MAX_JPEG_QUALITY = 0.95;
export const BINARY_SEARCH_STEPS = 8;

export const DEFAULT_OUTPUT_FORMAT: OutputFormat = "pdf";
export const DEFAULT_MAX_SIZE_VALUE = "500";
export const DEFAULT_MAX_SIZE_UNIT: SizeUnit = "KB";
export const DEFAULT_MIN_SIZE_UNIT: SizeUnit = "KB";
export const OUTPUT_FILENAME_PREFIX = "portalfit-output";
