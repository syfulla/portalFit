"use client";

import { useState, type JSX } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { CompressionResult } from "@/types/portalfit";
import { formatBytes } from "@/lib/ingest";

export interface ResultPanelProps {
  result: CompressionResult;
  onDownload: () => void;
}

const MIN_ZOOM = 100;
const MAX_ZOOM = 300;
const ZOOM_STEP = 50;

export function ResultPanel({
  result,
  onDownload,
}: ResultPanelProps): JSX.Element {
  const [zoomPercent, setZoomPercent] = useState(100);
  const [expanded, setExpanded] = useState(false);

  const fillPercent = Math.min(
    100,
    Math.round((result.bytes / result.targetMaxBytes) * 100)
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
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
        <div className="flex flex-wrap items-baseline justify-between gap-2">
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
          {result.outputDimensions
            ? ` • ${result.outputDimensions.width}×${result.outputDimensions.height} px`
            : ""}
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

      {/* Zoomable Output Preview */}
      <div className="rounded-lg border border-slate-200 bg-slate-100 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 py-1.5">
          <span className="text-[11px] font-medium text-slate-500">
            Preview ({zoomPercent}%)
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setZoomPercent((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP))
              }
              disabled={zoomPercent <= MIN_ZOOM}
              aria-label="Zoom out"
              title="Zoom out"
              className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomPercent(MIN_ZOOM)}
              disabled={zoomPercent === MIN_ZOOM}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() =>
                setZoomPercent((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP))
              }
              disabled={zoomPercent >= MAX_ZOOM}
              aria-label="Zoom in"
              title="Zoom in"
              className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? "Collapse preview" : "Expand preview"}
              title={expanded ? "Collapse preview" : "Expand preview"}
              className="rounded p-1 text-slate-600 hover:bg-slate-100 cursor-pointer ml-1"
            >
              {expanded ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div
          className={`overflow-auto bg-slate-100 ${
            expanded ? "h-96" : "h-64"
          }`}
        >
          {result.format === "jpg" ? (
            <div className="min-h-full min-w-full flex items-center justify-center p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={result.url}
                alt="Compressed JPG preview"
                style={{ width: `${zoomPercent}%`, maxWidth: "none" }}
                className="object-contain transition-all duration-150"
              />
            </div>
          ) : (
            <iframe
              src={result.url}
              title="Compressed PDF preview"
              style={{
                width: `${zoomPercent}%`,
                height: `${zoomPercent}%`,
              }}
              className="min-h-full min-w-full bg-white"
            />
          )}
        </div>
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
