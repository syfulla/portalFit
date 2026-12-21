"use client";

import type { JSX } from "react";
import type { SizeUnit } from "@/types/portalfit";

export interface SizeLimitInputProps {
  id?: string;
  label?: string;
  value: string;
  onValueChange: (value: string) => void;
  unit: SizeUnit;
  onUnitChange: (unit: SizeUnit) => void;
  min?: string;
  placeholder?: string;
}

export function SizeLimitInput({
  id,
  label,
  value,
  onValueChange,
  unit,
  onUnitChange,
  min = "1",
  placeholder,
}: SizeLimitInputProps): JSX.Element {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-slate-700 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          type="number"
          min={min}
          step="any"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          placeholder={placeholder}
        />
        <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 shrink-0">
          {(["KB", "MB"] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => onUnitChange(u)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                unit === u
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
