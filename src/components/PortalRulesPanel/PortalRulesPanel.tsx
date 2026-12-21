"use client";

import type { JSX } from "react";
import { Loader2, Sparkles } from "lucide-react";
import type { OutputFormat, PortalPreset, SizeUnit } from "@/types/portalfit";
import { formatBytes, toBytes } from "@/lib/ingest";
import { PresetGrid } from "./PresetGrid";
import { FormatSelector } from "./FormatSelector";
import { SizeLimitInput } from "./SizeLimitInput";
import { MoreOptionsSection } from "./MoreOptionsSection";

export interface PortalRulesPanelProps {
  hidePresets?: boolean;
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
  hidePresets = false,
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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-slate-800">Portal Rules</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {hidePresets
            ? "Preset loaded. Adjust size or format below if needed."
            : "Pick a preset or set your exact format and size limit."}
        </p>
      </div>

      {!hidePresets && (
        <PresetGrid
          activePresetId={activePresetId}
          onApplyPreset={onApplyPreset}
        />
      )}

      <FormatSelector
        format={format}
        onFormatChange={onFormatChange}
        itemCount={itemCount}
      />

      <SizeLimitInput
        id="max-size-input"
        label="Maximum File Size"
        value={maxSizeValue}
        onValueChange={onMaxSizeValueChange}
        unit={maxSizeUnit}
        onUnitChange={onMaxSizeUnitChange}
        placeholder="e.g. 500"
      />

      <MoreOptionsSection
        format={format}
        twoOnOne={twoOnOne}
        onTwoOnOneChange={onTwoOnOneChange}
        targetWidthPx={targetWidthPx}
        onTargetWidthPxChange={onTargetWidthPxChange}
        targetHeightPx={targetHeightPx}
        onTargetHeightPxChange={onTargetHeightPxChange}
        showMinSize={showMinSize}
        onToggleMinSize={onToggleMinSize}
        minSizeValue={minSizeValue}
        onMinSizeValueChange={onMinSizeValueChange}
        minSizeUnit={minSizeUnit}
        onMinSizeUnitChange={onMinSizeUnitChange}
      />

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
