import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://portalfit.app";

const title = "PortalFit — Exact-Size PDF & Photo Compressor (100% In-Browser)";
const description =
  "Compress photos and PDFs to target strict KB/MB portal upload limits in your browser. Supports JPG, PNG, WebP, HEIC, and multi-page PDFs with zero server uploads and no watermarks.";

export const defaultMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: "%s | PortalFit",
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

export const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "PortalFit",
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
    "Page reordering, 90-degree rotation, and PDF merging",
  ],
};
