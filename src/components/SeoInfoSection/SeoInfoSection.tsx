import type { JSX } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/types/portalfit";

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Do my files ever leave my device?",
    answer:
      "No. All PDF rendering, HEIC conversion, and image compression run locally in your browser using HTML5 Canvas, pdf.js, and pdf-lib. Nothing is uploaded to any server.",
  },
  {
    question: "How does PortalFit hit a strict KB or MB limit?",
    answer:
      "It binary-searches JPEG quality from 95% down to 15% and steps down resolution (150 → 110 → 85 DPI) only when needed, packing the highest quality result that stays under your limit.",
  },
  {
    question: "Is there any watermark, login, or page limit?",
    answer:
      "No login, no watermarks, and no server-side limits. You can compress and download as many files as your browser can hold.",
  },
] as const;

export function SeoInfoSection(): JSX.Element {
  return (
    <section
      aria-labelledby="about-portalfit"
      className="mx-auto w-full max-w-6xl border-t border-slate-200 px-4 py-10 sm:px-6"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 items-start">
        <div className="space-y-3">
          <h2
            id="about-portalfit"
            className="text-base font-semibold text-slate-900"
          >
            Built for Strict Government, Visa, University &amp; Job Portals
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Many application portals reject uploads that exceed an exact KB or
            MB threshold—such as PDFs under 500 KB, scanned forms under 2 MB, or
            ID photos under 200 KB. PortalFit uses an in-browser binary-search
            compressor to hit your target size as closely as possible without
            going over, keeping text and details sharp.
          </p>
          <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
            <li>
              Combine mixed JPG, PNG, WebP, HEIC photos, and PDF pages into one
              ordered PDF.
            </li>
            <li>
              Reorder pages, rotate sideways scans 90°, crop, and apply Clean
              Scan before compressing.
            </li>
            <li>
              Optional minimum file size support for portals that enforce a
              range (e.g., 50 KB – 200 KB).
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {FAQ_ITEMS.map((item) => (
              <details key={item.question} className="group px-4 py-3 text-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-slate-600 leading-relaxed">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
