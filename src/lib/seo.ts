import type { Metadata } from "next";
import type { FaqItem, WebAppJsonLd } from "@/types/portalfit";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://fitforportal.com";

const title = "FitForPortal — Exact-Size PDF & Photo Compressor (100% In-Browser)";
const description =
  "Compress photos and PDFs to target strict KB/MB portal upload limits in your browser. Supports JPG, PNG, WebP, HEIC, and multi-page PDFs with zero server uploads and no watermarks.";

export interface PresetPageConfig {
  slug: string;
  presetId: string;
  navLabel: string;
  h1: string;
  subtitle: string;
  title: string;
  description: string;
  keywords: string[];
}

export const PRESET_PAGES: readonly PresetPageConfig[] = [
  {
    slug: "compress-pdf-under-2mb",
    presetId: "pdf-2mb",
    navLabel: "PDF < 2 MB",
    h1: "Compress PDF Under 2 MB",
    subtitle:
      "Fit multi-page documents and scans under a strict 2 MB portal limit — 100% in your browser.",
    title: "Compress PDF Under 2 MB (Free, No Upload)",
    description:
      "Reduce PDF file size under 2 MB without uploading to a server. Combine images, HEIC photos, and PDF pages in your browser with zero watermarks.",
    keywords: [
      "compress PDF under 2MB",
      "reduce PDF size to 2MB",
      "PDF compressor 2MB limit",
      "no upload PDF compressor",
    ],
  },
  {
    slug: "compress-pdf-under-500kb",
    presetId: "pdf-500kb",
    navLabel: "PDF < 500 KB",
    h1: "Compress PDF Under 500 KB",
    subtitle:
      "Hit strict 500 KB document upload limits using binary-search compression and Clean Scan.",
    title: "Compress PDF Under 500 KB (100% In-Browser)",
    description:
      "Compress any PDF or scanned document under 500 KB locally in your browser. Clean Scan enhances text readability while staying under the limit.",
    keywords: [
      "compress PDF under 500KB",
      "reduce PDF below 500KB",
      "500KB PDF compressor",
      "client-side PDF reducer",
    ],
  },
  {
    slug: "passport-photo-resizer",
    presetId: "passport-600",
    navLabel: "Passport 600×600",
    h1: "Passport & Visa Photo Resizer (600×600 px, < 200 KB)",
    subtitle:
      "Resize and compress passport or visa headshots to exact 600×600 pixels under 200 KB — zero uploads.",
    title: "Passport Photo Resizer 600×600 px Under 200 KB",
    description:
      "Crop, resize to exact 600×600 px, and compress passport or visa photos under 200 KB in your browser. Supports JPG, PNG, WebP, and iPhone HEIC.",
    keywords: [
      "passport photo resizer 600x600",
      "compress passport photo under 200KB",
      "visa photo 600x600 converter",
      "DS-160 photo resizer",
    ],
  },
  {
    slug: "id-card-front-back-pdf",
    presetId: "id-2on1",
    navLabel: "ID Front + Back",
    h1: "Combine ID Card Front & Back Into 1 PDF Page",
    subtitle:
      "Place front and back ID photos onto a single A4 PDF page under 1 MB — 100% private.",
    title: "ID Card Front & Back on 1 PDF Page Under 1 MB",
    description:
      "Merge front and back photos of your ID card onto one PDF page under 1 MB locally in your browser. No server uploads, no watermarks.",
    keywords: [
      "ID card front and back on one page PDF",
      "merge ID front back PDF",
      "2 on 1 PDF ID card",
      "ID PDF under 1MB",
    ],
  },
  {
    slug: "compress-jpg-under-200kb",
    presetId: "jpg-200kb",
    navLabel: "JPG < 200 KB",
    h1: "Compress JPG Under 200 KB",
    subtitle:
      "Shrink JPG, PNG, WebP, or HEIC photos to stay under a strict 200 KB limit — 100% in your browser.",
    title: "Compress JPG Under 200 KB (No Upload, Exact Size)",
    description:
      "Compress any photo under 200 KB locally in your browser. Supports JPG, PNG, WebP, and HEIC with binary-search quality targeting and zero watermarks.",
    keywords: [
      "compress jpg under 200kb",
      "compress image to 200kb",
      "reduce jpg size under 200kb",
      "no upload image compressor",
    ],
  },
  {
    slug: "jpg-to-pdf",
    presetId: "jpg-to-pdf",
    navLabel: "JPG to PDF",
    h1: "Convert JPG to PDF Under 500 KB",
    subtitle:
      "Turn one or more JPG, PNG, or HEIC photos into a single size-fitted PDF in seconds.",
    title: "Convert JPG to PDF Under 500 KB (Free, In-Browser)",
    description:
      "Convert JPG, PNG, WebP, and HEIC images into a combined PDF under 500 KB without uploading files to any server. Reorder, rotate, and Clean Scan included.",
    keywords: [
      "convert jpg to pdf under 500kb",
      "jpg to pdf compressor",
      "combine images to pdf under 500kb",
      "client-side jpg to pdf",
    ],
  },
];

export function getPresetPageBySlug(
  slug: string
): PresetPageConfig | undefined {
  return PRESET_PAGES.find((page) => page.slug === slug);
}

export function getPresetPageMetadata(config: PresetPageConfig): Metadata {
  const url = `${SITE_URL}/${config.slug}`;
  return {
    title: config.title,
    description: config.description,
    keywords: config.keywords,
    alternates: {
      canonical: `/${config.slug}`,
    },
    openGraph: {
      type: "website",
      url,
      siteName: "FitForPortal",
      title: config.title,
      description: config.description,
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: config.title,
      description: config.description,
    },
  };
}

export const defaultMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s | FitForPortal",
  },
  description,
  keywords: [
    "compress PDF under 500KB",
    "compress PDF under 200KB",
    "exact size image compressor",
    "passport photo compressor",
    "HEIC to JPG compressor",
    "client-side PDF compressor",
    "portal upload size reducer",
    "no upload PDF compressor",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "PortalFit",
    title,
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const webAppJsonLd: WebAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "FitForPortal",
  url: SITE_URL,
  description,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript and HTML5 Canvas",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "Exact KB and MB file size targeting via binary search",
    "100% client-side processing with zero server uploads",
    "Supports JPG, PNG, WebP, HEIC, and multi-page PDF",
    "Clean Scan filter, manual crop, exact pixel resize, and 2-on-1 ID layout",
  ],
};

export function buildFaqJsonLd(items: readonly FaqItem[]): {
  "@context": "https://schema.org";
  "@type": "FAQPage";
  mainEntity: Array<{
    "@type": "Question";
    name: string;
    acceptedAnswer: {
      "@type": "Answer";
      text: string;
    };
  }>;
} {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
