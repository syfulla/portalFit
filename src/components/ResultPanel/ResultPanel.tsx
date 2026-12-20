"use client";

import { AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { CompressionResult } from "@/types/portalfit";
import { formatBytes } from "@/lib/ingest";

interface ResultPanelProps {
  result: CompressionResult;
  onDownload: () => void;
}

export function ResultPanel({ result, onDownload }: ResultPanelProps) {
  const fillPercent = Math.min(
    100,
    Math.round((result.bytes / result.targetMaxBytes) * 100)
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">
          Compressed Result
        </h3>
        {result.exceededMaxWarning ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            Over limit
          </span>
        ) : result.belowMinWarning ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            Below min
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Fits limit
          </span>
        )}
      </div>

      {/* Before / After Comparison */}
      <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-slate-500">Size change</span>
          <p className="text-sm font-semibold text-slate-900">
            <span className="text-slate-500 font-normal">
              {formatBytes(result.originalTotalBytes)}
            </span>{" "}
            →{" "}
            <span
              className={
                result.exceededMaxWarning
                  ? "text-amber-700"
                  : "text-emerald-700"
              }
            >
              {formatBytes(result.bytes)}
            </span>{" "}
            <span className="text-xs font-normal text-slate-500">
              / {formatBytes(result.targetMaxBytes)} limit
            </span>
          </p>
        </div>

        {/* Progress / Fill Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full rounded-full transition-all ${
              result.exceededMaxWarning ? "bg-amber-500" : "bg-emerald-500"
            }`}
            style={{ width: `${fillPercent}%` }}
          />
        </div>

        <p className="text-[11px] text-slate-500">
          {result.dpiUsed} DPI • JPEG Quality{" "}
          {Math.round(result.qualityUsed * 100)}% • {result.pageCount}{" "}
          {result.pageCount === 1 ? "page" : "pages"}
        </p>
      </div>

      {result.exceededMaxWarning && (
        <p className="text-xs text-amber-700">
          Even at {result.dpiUsed} DPI and minimum quality, the output exceeded{" "}
          {formatBytes(result.targetMaxBytes)}. Try removing pages or raising
          the limit.
        </p>
      )}

      {result.belowMinWarning && result.targetMinBytes && (
        <p className="text-xs text-amber-700">
          At maximum quality ({result.dpiUsed} DPI), the output is{" "}
          {formatBytes(result.bytes)}, which is below your{" "}
          {formatBytes(result.targetMinBytes)} minimum.
        </p>
      )}

      {/* Output Preview */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
        {result.format === "jpg" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.url}
            alt="Compressed JPG preview"
            className="max-h-64 w-full object-contain mx-auto"
          />
        ) : (
          <iframe
            src={result.url}
            title="Compressed PDF preview"
            className="h-64 w-full bg-white"
          />
        )}
      </div>

      {/* One-click Download */}
      <button
        type="button"
        onClick={onDownload}
        className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 transition-colors cursor-pointer"
      >
        <Download className="h-4 w-4" />
        <span>
          Download {result.format.toUpperCase()} ({formatBytes(result.bytes)})
        </span>
      </button>
    </div>
  );
}
