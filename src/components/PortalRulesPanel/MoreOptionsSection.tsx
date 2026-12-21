"use client";

import { useState, type JSX } from "react";
import { ChevronDown, Layers } from "lucide-react";
import type { OutputFormat, SizeUnit } from "@/types/portalfit";
import { SizeLimitInput } from "./SizeLimitInput";

export interface MoreOptionsSectionProps {
  format: OutputFormat;
  twoOnOne: boolean;
  onTwoOnOneChange: (value: boolean) => void;
  targetWidthPx: string;
  onTargetWidthPxChange: (value: string) => void;
  targetHeightPx: string;
  onTargetHeightPxChange: (value: string) => void;
  showMinSize: boolean;
  onToggleMinSize: () => void;
  minSizeValue: string;
  onMinSizeValueChange: (value: string) => void;
  minSizeUnit: SizeUnit;
  onMinSizeUnitChange: (unit: SizeUnit) => void;
}

export function MoreOptionsSection({
  format,
  twoOnOne,
  onTwoOnOneChange,
  targetWidthPx,
  onTargetWidthPxChange,
  targetHeightPx,
  onTargetHeightPxChange,
  showMinSize,
  onToggleMinSize,
  minSizeValue,
  onMinSizeValueChange,
  minSizeUnit,
  onMinSizeUnitChange,
}: MoreOptionsSectionProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);

  const hasActiveExtras =
    (format === "pdf" && twoOnOne) ||
    (format === "jpg" &&
      (targetWidthPx.trim() !== "" || targetHeightPx.trim() !== "")) ||
    (showMinSize && minSizeValue.trim() !== "");

  return (
    <div className="border-t border-slate-100 pt-3">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <span>More options{hasActiveExtras ? " (active)" : ""}</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="mt-3 space-y-3">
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
                  Places two items per A4 page (e.g., ID front &amp; back on 1
                  page).
                </p>
              </div>
            </label>
          )}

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
              <div className="mt-2">
                <SizeLimitInput
                  value={minSizeValue}
                  onValueChange={onMinSizeValueChange}
                  unit={minSizeUnit}
                  onUnitChange={onMinSizeUnitChange}
                  min="0"
                  placeholder="Min size (optional)"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
