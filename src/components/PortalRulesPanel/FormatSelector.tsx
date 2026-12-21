"use client";

import type { JSX } from "react";
import { FileText, Image as ImageIcon } from "lucide-react";
import type { OutputFormat } from "@/types/portalfit";

export interface FormatSelectorProps {
  format: OutputFormat;
  onFormatChange: (format: OutputFormat) => void;
  itemCount: number;
}

export function FormatSelector({
  format,
  onFormatChange,
  itemCount,
}: FormatSelectorProps): JSX.Element {
  return (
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
  );
}
