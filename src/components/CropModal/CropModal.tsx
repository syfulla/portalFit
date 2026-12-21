"use client";

import { useState, type JSX } from "react";
import { X, Crop, RotateCcw } from "lucide-react";
import type { NormalizedCrop, QueueItem } from "@/types/portalfit";

export interface CropModalProps {
  item: QueueItem;
  onSave: (id: string, crop: NormalizedCrop | undefined) => void;
  onClose: () => void;
}

const DEFAULT_CROP: NormalizedCrop = { x: 0, y: 0, width: 1, height: 1 };

export function CropModal({
  item,
  onSave,
  onClose,
}: CropModalProps): JSX.Element {
  const [crop, setCrop] = useState<NormalizedCrop>(item.crop ?? DEFAULT_CROP);

  const setX = (nextX: number) => {
    const x = Math.max(0, Math.min(0.9, nextX));
    const width = Math.min(crop.width, 1 - x);
    setCrop({ ...crop, x, width: Math.max(0.1, width) });
  };

  const setY = (nextY: number) => {
    const y = Math.max(0, Math.min(0.9, nextY));
    const height = Math.min(crop.height, 1 - y);
    setCrop({ ...crop, y, height: Math.max(0.1, height) });
  };

  const setWidth = (nextW: number) => {
    const width = Math.max(0.1, Math.min(1 - crop.x, nextW));
    setCrop({ ...crop, width });
  };

  const setHeight = (nextH: number) => {
    const height = Math.max(0.1, Math.min(1 - crop.y, nextH));
    setCrop({ ...crop, height });
  };

  const applyAspectPreset = (ratio: number) => {
    const imgRatio = item.width / item.height;
    if (imgRatio > ratio) {
      const width = Math.max(0.1, Math.min(1, ratio / imgRatio));
      setCrop({
        x: Number(((1 - width) / 2).toFixed(3)),
        y: 0,
        width: Number(width.toFixed(3)),
        height: 1,
      });
    } else {
      const height = Math.max(0.1, Math.min(1, imgRatio / ratio));
      setCrop({
        x: 0,
        y: Number(((1 - height) / 2).toFixed(3)),
        width: 1,
        height: Number(height.toFixed(3)),
      });
    }
  };

  const isFullImage =
    crop.x === 0 && crop.y === 0 && crop.width === 1 && crop.height === 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Crop className="h-4 w-4 text-indigo-600" />
            <h2
              id="crop-modal-title"
              className="text-sm font-semibold text-slate-900 truncate max-w-xs"
            >
              Crop: {item.sourceName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close crop dialog"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Preview with crop overlay */}
          <div className="relative mx-auto flex max-h-64 w-fit items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.previewUrl}
              alt={item.sourceName}
              className="max-h-64 w-auto object-contain select-none"
            />
            <div
              className="pointer-events-none absolute border-2 border-indigo-400 bg-indigo-500/15 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]"
              style={{
                left: `${crop.x * 100}%`,
                top: `${crop.y * 100}%`,
                width: `${crop.width * 100}%`,
                height: `${crop.height * 100}%`,
              }}
            />
          </div>

          {/* Quick crop presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1">
              Quick crop:
            </span>
            <button
              type="button"
              onClick={() => setCrop(DEFAULT_CROP)}
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Full
            </button>
            <button
              type="button"
              onClick={() => applyAspectPreset(1)}
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              1:1 Square
            </button>
            <button
              type="button"
              onClick={() => applyAspectPreset(1.586)}
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              ID Card
            </button>
            <button
              type="button"
              onClick={() =>
                setCrop({ x: 0.05, y: 0.05, width: 0.9, height: 0.9 })
              }
              className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Trim 5%
            </button>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="flex justify-between text-slate-600">
                <span>Left</span>
                <span>{Math.round(crop.x * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.01}
                value={crop.x}
                onChange={(e) => setX(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between text-slate-600">
                <span>Top</span>
                <span>{Math.round(crop.y * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.01}
                value={crop.y}
                onChange={(e) => setY(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between text-slate-600">
                <span>Width</span>
                <span>{Math.round(crop.width * 100)}%</span>
              </span>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.01}
                value={crop.width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between text-slate-600">
                <span>Height</span>
                <span>{Math.round(crop.height * 100)}%</span>
              </span>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.01}
                value={crop.height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3">
          <button
            type="button"
            onClick={() => setCrop(DEFAULT_CROP)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(item.id, isFullImage ? undefined : crop);
                onClose();
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Apply Crop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
