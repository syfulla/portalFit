import type { JSX } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { Header } from "@/components/Header/Header";
import {
  FAQ_ITEMS,
  FaqAccordion,
  SeoInfoSection,
} from "@/components/SeoInfoSection/SeoInfoSection";
import { DISCLAIMER_TEXT } from "@/lib/constants";
import { SITE_URL, buildFaqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About & FAQ",
  description:
    "How FitForPortal compresses PDFs and photos in your browser without server uploads, plus answers to frequently asked questions.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/about`,
    siteName: "FitForPortal",
    title: "About & FAQ | FitForPortal",
    description:
      "How FitForPortal compresses PDFs and photos in your browser without server uploads, plus answers to frequently asked questions.",
    locale: "en_US",
  },
};

export default function AboutPage(): JSX.Element {
  const faqJsonLd = buildFaqJsonLd(FAQ_ITEMS);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Header activeSlug="about" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              About FitForPortal &amp; FAQ
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              How in-browser binary-search compression works and answers to
              common portal questions.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Compressor</span>
          </Link>
        </div>

        <SeoInfoSection />

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <FaqAccordion />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 flex justify-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            <span>{DISCLAIMER_TEXT}</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
