import type { JSX } from "react";
import { ChevronDown, Files, Gauge, Wand2 } from "lucide-react";
import type { FaqItem } from "@/types/portalfit";

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "Do my files ever leave my device?",
    answer:
      "No. All PDF rendering, HEIC conversion, and image compression run locally in your browser using HTML5 Canvas, pdf.js, and pdf-lib. Nothing is uploaded to any server.",
  },
  {
    question: "How does FitForPortal hit a strict KB or MB limit?",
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
      className="w-full"
    >
      <div className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2
            id="about-portalfit"
            className="text-base font-semibold text-slate-900"
          >
            Built for Strict Government, Visa, University &amp; Job Portals
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Hit exact KB or MB upload thresholds—such as PDFs under 500 KB,
            scanned forms under 2 MB, or ID photos under 200 KB—using
            in-browser binary-search compression that keeps text crisp.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Files className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              Mix Photos &amp; PDFs
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Combine JPG, PNG, WebP, HEIC photos, and PDF pages into one
              ordered PDF or single JPG.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Wand2 className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              Clean Scan &amp; Crop
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Reorder pages, rotate sideways scans 90°, crop edges, and apply
              Clean Scan to boost text contrast.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Gauge className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              Exact KB/MB Ranges
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Target strict maximum limits or min–max ranges (e.g., 50 KB – 200
              KB) and exact pixel dimensions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqAccordion(): JSX.Element {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-800">
        Frequently Asked Questions
      </h2>
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/50">
        {FAQ_ITEMS.map((item) => (
          <details key={item.question} className="group px-4 py-3 text-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-slate-600 leading-relaxed">{item.answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
