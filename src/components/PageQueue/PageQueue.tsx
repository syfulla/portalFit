"use client";

import { useState, type JSX } from "react";
import {
  ArrowUp,
  ArrowDown,
  RotateCw,
  Trash2,
  GripVertical,
  FileText,
  Image as ImageIcon,
  Wand2,
  Crop,
} from "lucide-react";
import { QueueItem } from "@/types/portalfit";
import { formatBytes } from "@/lib/ingest";

export interface PageQueueProps {
  items: QueueItem[];
  onMove: (fromIndex: number, toIndex: number) => void;
  onRotate: (id: string) => void;
  onToggleCleanScan: (id: string) => void;
  onOpenCrop: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function PageQueue({
  items,
  onMove,
  onRotate,
  onToggleCleanScan,
  onOpenCrop,
  onDelete,
  onClearAll,
}: PageQueueProps): JSX.Element | null {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== index) {
      setOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, toIndex: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== toIndex) {
      onMove(dragIndex, toIndex);
    }
    setDragIndex(null);
    setOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-slate-800">Page Queue</h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        </div>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
        >
          Clear all
        </button>
      </div>

      <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
        {items.map((item, index) => {
          const isSwapped = item.rotation === 90 || item.rotation === 270;
          const displayW = isSwapped ? item.height : item.width;
          const displayH = isSwapped ? item.width : item.height;

          return (
            <div
              key={item.id}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={`flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 px-3 py-2.5 transition-colors ${
                dragIndex === index
                  ? "opacity-50 bg-slate-50"
                  : overIndex === index
                  ? "bg-indigo-50/70"
                  : "hover:bg-slate-50/70"
              }`}
            >
              <div
                className="text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing shrink-0"
                title="Drag to reorder"
              >
                <GripVertical className="h-4 w-4" />
              </div>

              <span className="w-5 text-center text-xs font-semibold text-slate-400 shrink-0">
                {index + 1}
              </span>

              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.sourceName}
                  className="max-h-full max-w-full object-contain transition-transform duration-150"
                  style={{
                    transform: `rotate(${item.rotation}deg)`,
                    filter: item.cleanScan
                      ? "contrast(1.25) brightness(1.12)"
                      : undefined,
                  }}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {item.sourceType === "pdf-page" ? (
                    <FileText className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                  ) : (
                    <ImageIcon className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                  )}
                  <p className="truncate text-sm font-medium text-slate-800">
                    {item.sourceName}
                  </p>
                  {item.pageIndex !== undefined && (
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                      p.{item.pageIndex}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {displayW} × {displayH} px • ~{formatBytes(item.originalBytes)}
                  {item.rotation !== 0 ? ` • ${item.rotation}°` : ""}
                  {item.cleanScan ? " • Clean Scan" : ""}
                  {item.crop ? " • Cropped" : ""}
                </p>
              </div>

              <div className="flex w-full sm:w-auto items-center justify-end gap-1 pt-1.5 sm:pt-0 border-t border-slate-100/80 sm:border-t-0 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleCleanScan(item.id)}
                  title="Clean Scan (brighten paper & boost text contrast)"
                  aria-pressed={item.cleanScan}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    item.cleanScan
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  }`}
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clean</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCrop(item.id)}
                  title="Crop"
                  className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                    item.crop
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                  }`}
                >
                  <Crop className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onMove(index, index - 1)}
                  disabled={index === 0}
                  title="Move up"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onMove(index, index + 1)}
                  disabled={index === items.length - 1}
                  title="Move down"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onRotate(item.id)}
                  title="Rotate 90° clockwise"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  title="Remove item"
                  className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
