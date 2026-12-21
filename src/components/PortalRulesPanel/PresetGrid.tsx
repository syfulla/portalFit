"use client";

import type { JSX } from "react";
import type { PortalPreset } from "@/types/portalfit";
import { PORTAL_PRESETS } from "@/lib/constants";

export interface PresetGridProps {
  activePresetId: string | null;
  onApplyPreset: (preset: PortalPreset) => void;
}

export function PresetGrid({
  activePresetId,
  onApplyPreset,
}: PresetGridProps): JSX.Element {
  return (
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
  );
}
