"use client";

import { FileText, Image as ImageIcon, Loader2, Sparkles } from "lucide-react";
import { OutputFormat, SizeUnit } from "@/types/portalfit";
import { formatBytes, toBytes } from "@/lib/ingest";

interface PortalRulesPanelProps {
  format: OutputFormat;
  onFormatChange: (format: OutputFormat) => void;
  maxSizeValue: string;
  onMaxSizeValueChange: (value: string) => void;
  maxSizeUnit: SizeUnit;
  onMaxSizeUnitChange: (unit: SizeUnit) => void;
  showMinSize: boolean;
  onToggleMinSize: () => void;
  minSizeValue: string;
  onMinSizeValueChange: (value: string) => void;
  minSizeUnit: SizeUnit;
  onMinSizeUnitChange: (unit: SizeUnit) => void;
  itemCount: number;
  totalQueueBytes: number;
  isCompressing: boolean;
  isIngesting: boolean;
  compressMessage: string | null;
  onCompress: () => void;
}

export function PortalRulesPanel({
  format,
  onFormatChange,
  maxSizeValue,
  onMaxSizeValueChange,
  maxSizeUnit,
  onMaxSizeUnitChange,
  showMinSize,
  onToggleMinSize,
  minSizeValue,
  onMinSizeValueChange,
  minSizeUnit,
  onMinSizeUnitChange,
  itemCount,
  totalQueueBytes,
  isCompressing,
  isIngesting,
  compressMessage,
  onCompress,
}: PortalRulesPanelProps) {
  const parsedMaxBytes = toBytes(Number(maxSizeValue) || 0, maxSizeUnit);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-slate-800">Portal Rules</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Set the exact format and file size limit required by your upload
          portal.
        </p>
      </div>

      {/* Output Format */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1.5">
          Output Format
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onFormatChange("pdf")}
            className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
              format === "pdf"
                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={() => onFormatChange("jpg")}
            className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
              format === "jpg"
                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>JPG</span>
          </button>
        </div>
        {format === "jpg" && itemCount > 1 && (
          <p className="mt-1.5 text-xs text-amber-700">
            JPG outputs only the first item in your queue. Switch to PDF to
            combine all {itemCount} items.
          </p>
        )}
      </div>

      {/* Max File Size */}
      <div>
        <label
          htmlFor="max-size-input"
          className="block text-xs font-medium text-slate-700 mb-1.5"
        >
          Maximum File Size
        </label>
        <div className="flex gap-2">
          <input
            id="max-size-input"
            type="number"
            min="1"
            step="any"
            value={maxSizeValue}
            onChange={(e) => onMaxSizeValueChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            placeholder="e.g. 500"
          />
          <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 shrink-0">
            {(["KB", "MB"] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => onMaxSizeUnitChange(unit)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  maxSizeUnit === unit
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Optional Min File Size */}
      <div>
        <button
          type="button"
          onClick={onToggleMinSize}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
        >
          {showMinSize
            ? "− Hide minimum file size"
            : "+ Set optional minimum file size (e.g. 50 KB – 200 KB)"}
        </button>

        {showMinSize && (
          <div className="mt-2 flex gap-2">
            <input
              type="number"
              min="0"
              step="any"
              value={minSizeValue}
              onChange={(e) => onMinSizeValueChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="Min size (optional)"
            />
            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 shrink-0">
              {(["KB", "MB"] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => onMinSizeUnitChange(unit)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    minSizeUnit === unit
                      ? "bg-white text-indigo-700 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Compress CTA */}
      <button
        type="button"
        onClick={onCompress}
        disabled={itemCount === 0 || isCompressing || isIngesting}
        className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        {isCompressing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{compressMessage || "Compressing..."}</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>
              Fit &amp; Compress
              {itemCount > 0 && parsedMaxBytes > 0
                ? ` (${formatBytes(totalQueueBytes)} → ≤ ${maxSizeValue} ${maxSizeUnit})`
                : ""}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
