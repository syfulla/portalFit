"use client";

import type { JSX } from "react";
import {
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  Sparkles,
} from "lucide-react";
import type { OutputFormat, PortalPreset, SizeUnit } from "@/types/portalfit";
import { formatBytes, toBytes } from "@/lib/ingest";
import { PORTAL_PRESETS } from "@/lib/constants";

export interface PortalRulesPanelProps {
  activePresetId: string | null;
  onApplyPreset: (preset: PortalPreset) => void;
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
  targetWidthPx: string;
  onTargetWidthPxChange: (value: string) => void;
  targetHeightPx: string;
  onTargetHeightPxChange: (value: string) => void;
  twoOnOne: boolean;
  onTwoOnOneChange: (value: boolean) => void;
  itemCount: number;
  totalQueueBytes: number;
  isCompressing: boolean;
  isIngesting: boolean;
  compressMessage: string | null;
  onCompress: () => void;
}

export function PortalRulesPanel({
  activePresetId,
  onApplyPreset,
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
  targetWidthPx,
  onTargetWidthPxChange,
  targetHeightPx,
  onTargetHeightPxChange,
  twoOnOne,
  onTwoOnOneChange,
  itemCount,
  totalQueueBytes,
  isCompressing,
  isIngesting,
  compressMessage,
  onCompress,
}: PortalRulesPanelProps): JSX.Element {
  const parsedMaxBytes = toBytes(Number(maxSizeValue) || 0, maxSizeUnit);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
      <div>
        <h2 className="text-sm font-semibold text-slate-800">Portal Rules</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pick a quick preset or set custom format and file size limits.
        </p>
      </div>

      {/* Quick Presets */}
      <div>
        <span className="block text-xs font-medium text-slate-700 mb-1.5">
          Quick Presets
        </span>
        <div className="grid grid-cols-2 gap-2">
          {PORTAL_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className={`rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  isActive
                    ? "border-indigo-600 bg-indigo-50/80 text-indigo-900"
                    : "border-slate-200 bg-slate-50/60 text-slate-800 hover:border-indigo-300 hover:bg-white"
                }`}
              >
                <div className="text-xs font-semibold leading-tight">
                  {preset.label}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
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

      {/* 2-on-1 Page Layout (PDF only) */}
      {format === "pdf" && (
        <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={twoOnOne}
            onChange={(e) => onTwoOnOneChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <div className="text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              <Layers className="h-3.5 w-3.5 text-indigo-600" />
              <span>2-on-1 Page Layout (ID Front + Back)</span>
            </div>
            <p className="text-slate-500 mt-0.5">
              Places two items per A4 page (e.g., ID front &amp; back on 1 page).
            </p>
          </div>
        </label>
      )}

      {/* Exact Pixel Dimensions (JPG only) */}
      {format === "jpg" && (
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Exact Dimensions (px, optional)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="10"
              placeholder="Width"
              aria-label="Width in pixels"
              value={targetWidthPx}
              onChange={(e) => onTargetWidthPxChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <span className="text-xs font-semibold text-slate-400">×</span>
            <input
              type="number"
              min="10"
              placeholder="Height"
              aria-label="Height in pixels"
              value={targetHeightPx}
              onChange={(e) => onTargetHeightPxChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <span className="text-xs font-medium text-slate-500 shrink-0">
              px
            </span>
          </div>
        </div>
      )}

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
