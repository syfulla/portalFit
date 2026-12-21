"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { Upload, FilePlus2, Clipboard, Loader2 } from "lucide-react";
import {
  ACCEPTED_FILE_INPUT,
  SUPPORTED_FORMATS_LABEL,
} from "@/lib/constants";

export interface DropzoneProps {
  onFilesSelected: (files: File[]) => void;
  isProcessing: boolean;
  statusMessage?: string | null;
  compact?: boolean;
}

export function Dropzone({
  onFilesSelected,
  isProcessing,
  statusMessage,
  compact = false,
}: DropzoneProps): JSX.Element {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (isProcessing) return;
      const items = e.clipboardData?.items;
      if (!items) return;

      const files: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === "file") {
          const file = item.getAsFile();
          if (file) files.push(file);
        }
      }

      if (files.length > 0) {
        e.preventDefault();
        onFilesSelected(files);
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [onFilesSelected, isProcessing]);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isProcessing) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isProcessing) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      onFilesSelected(files);
    }
    e.target.value = "";
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => !isProcessing && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !isProcessing) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`relative rounded-xl border-2 border-dashed transition-all cursor-pointer select-none ${
        compact ? "px-4 py-3.5" : "px-6 py-10"
      } ${
        isDragging
          ? "border-indigo-500 bg-indigo-50/70"
          : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50/80"
      } ${isProcessing ? "opacity-60 cursor-wait" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_FILE_INPUT}
        onChange={handleFileChange}
        className="hidden"
        disabled={isProcessing}
      />

      <div
        className={`flex ${
          compact
            ? "flex-row items-center justify-between gap-3"
            : "flex-col items-center text-center gap-3"
        }`}
      >
        <div
          className={`flex items-center ${compact ? "gap-3" : "flex-col gap-2.5"}`}
        >
          <div
            className={`flex items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ${
              compact ? "h-9 w-9 shrink-0" : "h-12 w-12"
            }`}
          >
            {isProcessing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : compact ? (
              <FilePlus2 className="h-5 w-5" />
            ) : (
              <Upload className="h-6 w-6" />
            )}
          </div>
          <div>
            <p
              className={`font-semibold text-slate-800 ${
                compact ? "text-sm" : "text-base"
              }`}
            >
              {isProcessing && statusMessage
                ? statusMessage
                : compact
                ? "Add more files or PDFs"
                : "Drop photos or PDFs here, or click to browse"}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {SUPPORTED_FORMATS_LABEL}
            </p>
          </div>
        </div>

        <div
          className={`${
            compact ? "hidden sm:inline-flex" : "inline-flex"
          } items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 shrink-0`}
        >
          <Clipboard className="h-3.5 w-3.5" />
          <span>Ctrl+V paste</span>
        </div>
      </div>
    </div>
  );
}
