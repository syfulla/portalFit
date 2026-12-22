import type { OutputFormat, PortalPreset, SizeUnit } from "../types/portalfit.ts";

export const APP_NAME = "FitForPortal";
export const APP_TAGLINE =
  "Exact-size PDF & photo compressor for strict upload portals";
export const PRIVACY_BADGE_TEXT =
  "100% in-browser — your files never leave your device.";
export const DISCLAIMER_TEXT =
  "Runs 100% locally in your browser — please preview your compressed file to confirm readability before submitting.";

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
export const OUTPUT_FILENAME_PREFIX = "fitforportal-output";

export const PORTAL_PRESETS: readonly PortalPreset[] = [
  {
    id: "pdf-2mb",
    label: "Doc PDF < 2 MB",
    description: "Standard portal document",
    format: "pdf",
    maxSizeValue: "2",
    maxSizeUnit: "MB",
  },
  {
    id: "pdf-500kb",
    label: "Doc PDF < 500 KB",
    description: "Strict portal document",
    format: "pdf",
    maxSizeValue: "500",
    maxSizeUnit: "KB",
  },
  {
    id: "passport-600",
    label: "Passport Photo",
    description: "JPG 600×600px, < 200 KB",
    format: "jpg",
    maxSizeValue: "200",
    maxSizeUnit: "KB",
    exactDimensions: { width: "600", height: "600" },
  },
  {
    id: "id-2on1",
    label: "ID Front + Back",
    description: "2-on-1 PDF page, < 1 MB",
    format: "pdf",
    maxSizeValue: "1",
    maxSizeUnit: "MB",
    twoOnOne: true,
  },
];

export const EXTRA_TOOL_PRESETS: readonly PortalPreset[] = [
  {
    id: "jpg-200kb",
    label: "JPG < 200 KB",
    description: "Compressed JPG under 200 KB",
    format: "jpg",
    maxSizeValue: "200",
    maxSizeUnit: "KB",
  },
  {
    id: "jpg-to-pdf",
    label: "JPG to PDF",
    description: "Convert images to PDF < 500 KB",
    format: "pdf",
    maxSizeValue: "500",
    maxSizeUnit: "KB",
  },
];

export const ALL_PRESETS: readonly PortalPreset[] = [
  ...PORTAL_PRESETS,
  ...EXTRA_TOOL_PRESETS,
];
