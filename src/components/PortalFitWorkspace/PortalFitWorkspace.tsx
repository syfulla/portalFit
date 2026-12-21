"use client";

import type { JSX } from "react";
import Link from "next/link";
import { AlertTriangle, Info } from "lucide-react";
import { Header } from "@/components/Header/Header";
import { Dropzone } from "@/components/Dropzone/Dropzone";
import { PageQueue } from "@/components/PageQueue/PageQueue";
import { PortalRulesPanel } from "@/components/PortalRulesPanel/PortalRulesPanel";
import { ResultPanel } from "@/components/ResultPanel/ResultPanel";
import { CropModal } from "@/components/CropModal/CropModal";
import { usePortalFit } from "@/hooks/usePortalFit";
import { DISCLAIMER_TEXT, PORTAL_PRESETS } from "@/lib/constants";

export interface PortalFitWorkspaceProps {
  initialPresetId?: string;
  activeSlug?: string;
  heading?: string;
  subheading?: string;
}

export function PortalFitWorkspace({
  initialPresetId,
  activeSlug,
  heading,
  subheading,
}: PortalFitWorkspaceProps): JSX.Element {
  const {
    items,
    totalQueueBytes,
    isIngesting,
    ingestMessage,
    error,
    activePresetId,
    applyPreset,
    format,
    setFormat,
    maxSizeValue,
    setMaxSizeValue,
    maxSizeUnit,
    setMaxSizeUnit,
    showMinSize,
    toggleMinSize,
    minSizeValue,
    setMinSizeValue,
    minSizeUnit,
    setMinSizeUnit,
    targetWidthPx,
    setTargetWidthPx,
    targetHeightPx,
    setTargetHeightPx,
    twoOnOne,
    setTwoOnOne,
    croppingItem,
    openCrop,
    closeCrop,
    isCompressing,
    compressMessage,
    result,
    handleFilesSelected,
    handleMove,
    handleRotate,
    handleToggleCleanScan,
    handleSaveCrop,
    handleDelete,
    handleClearAll,
    handleCompress,
    handleDownload,
  } = usePortalFit(initialPresetId);

  const isEmpty = items.length === 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header activeSlug={activeSlug} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {heading ? (
          <div className={`mb-5 ${isEmpty ? "mx-auto max-w-2xl text-center" : ""}`}>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {heading}
            </h1>
            {subheading && (
              <p className="mt-1 text-sm text-slate-600">{subheading}</p>
            )}
          </div>
        ) : (
          <h1 className="sr-only">
            PortalFit — Exact-Size PDF &amp; Photo Compressor
          </h1>
        )}

        {error && (
          <div
            className={`mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 ${isEmpty ? "mx-auto max-w-2xl" : ""
              }`}
          >
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isEmpty ? (
          <div className="mx-auto max-w-2xl space-y-5 py-2">
            <Dropzone
              onFilesSelected={handleFilesSelected}
              isProcessing={isIngesting}
              statusMessage={ingestMessage}
              compact={false}
            />

            {!activeSlug && (
              <div className="space-y-2 text-center">
                <p className="text-xs font-medium text-slate-500">
                  Optional quick preset (or drop files first):
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {PORTAL_PRESETS.map((preset) => {
                    const isActive = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${isActive
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                          }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <div className="space-y-4 lg:col-span-7">
              <Dropzone
                onFilesSelected={handleFilesSelected}
                isProcessing={isIngesting}
                statusMessage={ingestMessage}
                compact={true}
              />

              <PageQueue
                items={items}
                onMove={handleMove}
                onRotate={handleRotate}
                onToggleCleanScan={handleToggleCleanScan}
                onOpenCrop={openCrop}
                onDelete={handleDelete}
                onClearAll={handleClearAll}
              />
            </div>

            <div className="space-y-4 lg:col-span-5">
              <PortalRulesPanel
                hidePresets={Boolean(activeSlug)}
                activePresetId={activePresetId}
                onApplyPreset={applyPreset}
                format={format}
                onFormatChange={setFormat}
                maxSizeValue={maxSizeValue}
                onMaxSizeValueChange={setMaxSizeValue}
                maxSizeUnit={maxSizeUnit}
                onMaxSizeUnitChange={setMaxSizeUnit}
                showMinSize={showMinSize}
                onToggleMinSize={toggleMinSize}
                minSizeValue={minSizeValue}
                onMinSizeValueChange={setMinSizeValue}
                minSizeUnit={minSizeUnit}
                onMinSizeUnitChange={setMinSizeUnit}
                targetWidthPx={targetWidthPx}
                onTargetWidthPxChange={setTargetWidthPx}
                targetHeightPx={targetHeightPx}
                onTargetHeightPxChange={setTargetHeightPx}
                twoOnOne={twoOnOne}
                onTwoOnOneChange={setTwoOnOne}
                itemCount={items.length}
                totalQueueBytes={totalQueueBytes}
                isCompressing={isCompressing}
                isIngesting={isIngesting}
                compressMessage={compressMessage}
                onCompress={handleCompress}
              />

              {result && (
                <ResultPanel result={result} onDownload={handleDownload} />
              )}
            </div>
          </div>
        )}
      </main>

      {croppingItem && (
        <CropModal
          item={croppingItem}
          onSave={handleSaveCrop}
          onClose={closeCrop}
        />
      )}

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            <span>{DISCLAIMER_TEXT}</span>
          </p>
          <Link
            href="/about"
            className="text-xs font-medium text-slate-500 hover:text-indigo-600 transition-colors"
          >
            About &amp; FAQ →
          </Link>
        </div>
      </footer>
    </div>
  );
}
