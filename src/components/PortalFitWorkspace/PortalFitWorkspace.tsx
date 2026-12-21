"use client";

import type { JSX } from "react";
import { AlertTriangle } from "lucide-react";
import { Header } from "@/components/Header/Header";
import { Dropzone } from "@/components/Dropzone/Dropzone";
import { PageQueue } from "@/components/PageQueue/PageQueue";
import { PortalRulesPanel } from "@/components/PortalRulesPanel/PortalRulesPanel";
import { ResultPanel } from "@/components/ResultPanel/ResultPanel";
import { SeoInfoSection } from "@/components/SeoInfoSection/SeoInfoSection";
import { CropModal } from "@/components/CropModal/CropModal";
import { usePortalFit } from "@/hooks/usePortalFit";
import { DISCLAIMER_TEXT } from "@/lib/constants";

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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header activeSlug={activeSlug} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {heading ? (
          <div className="mb-5">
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
          <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="space-y-4 lg:col-span-7">
            <Dropzone
              onFilesSelected={handleFilesSelected}
              isProcessing={isIngesting}
              statusMessage={ingestMessage}
              compact={items.length > 0}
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
      </main>

      {croppingItem && (
        <CropModal
          item={croppingItem}
          onSave={handleSaveCrop}
          onClose={closeCrop}
        />
      )}

      <SeoInfoSection />

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 text-center text-xs text-slate-500">
          {DISCLAIMER_TEXT}
        </div>
      </footer>
    </div>
  );
}
