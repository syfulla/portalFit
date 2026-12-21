import { PDFDocument } from "pdf-lib";
import {
  CompressionResult,
  CompressionTarget,
  ExactDimensions,
  QueueItem,
} from "@/types/portalfit";
import { toBytes } from "@/lib/format";
import { PDF_BASE_DPI } from "@/lib/constants";
import { findBestFitCandidate } from "@/lib/sizeSearch";
import {
  applyCleanScanPixels,
  computeCoverRect,
  pairForTwoOnOne,
  resolveCropRect,
} from "@/lib/imageTransforms";
import type {
  CompressWorkerRequest,
  CompressWorkerResponse,
} from "@/workers/compress.worker";

const BASE_DPI = PDF_BASE_DPI;
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;
const TWO_ON_ONE_MARGIN_PT = 28;
const TWO_ON_ONE_GAP_PT = 20;

interface LoadedSource {
  item: QueueItem;
  bitmap: ImageBitmap;
}

async function renderToJpegBytes(
  bitmap: ImageBitmap,
  item: QueueItem,
  scale: number,
  quality: number,
  exactDimensions?: ExactDimensions
): Promise<Uint8Array> {
  const cropRect = resolveCropRect(bitmap.width, bitmap.height, item.crop);
  const isSwapped = item.rotation === 90 || item.rotation === 270;

  // First render cropped + rotated image at scaled resolution
  const rotatedW = Math.max(
    1,
    Math.round((isSwapped ? cropRect.sh : cropRect.sw) * scale)
  );
  const rotatedH = Math.max(
    1,
    Math.round((isSwapped ? cropRect.sw : cropRect.sh) * scale)
  );

  const workCanvas = document.createElement("canvas");
  workCanvas.width = rotatedW;
  workCanvas.height = rotatedH;

  const workCtx = workCanvas.getContext("2d");
  if (!workCtx) {
    throw new Error("Could not acquire 2D canvas context");
  }

  workCtx.fillStyle = "#ffffff";
  workCtx.fillRect(0, 0, rotatedW, rotatedH);

  workCtx.save();
  workCtx.translate(rotatedW / 2, rotatedH / 2);
  workCtx.rotate((item.rotation * Math.PI) / 180);

  const drawW = Math.max(1, Math.round(cropRect.sw * scale));
  const drawH = Math.max(1, Math.round(cropRect.sh * scale));
  workCtx.drawImage(
    bitmap,
    cropRect.sx,
    cropRect.sy,
    cropRect.sw,
    cropRect.sh,
    -drawW / 2,
    -drawH / 2,
    drawW,
    drawH
  );
  workCtx.restore();

  if (item.cleanScan) {
    const imgData = workCtx.getImageData(0, 0, rotatedW, rotatedH);
    applyCleanScanPixels(imgData.data);
    workCtx.putImageData(imgData, 0, 0);
  }

  let outputCanvas = workCanvas;

  if (exactDimensions) {
    const cover = computeCoverRect(
      rotatedW,
      rotatedH,
      exactDimensions.width,
      exactDimensions.height
    );
    const resizedCanvas = document.createElement("canvas");
    resizedCanvas.width = exactDimensions.width;
    resizedCanvas.height = exactDimensions.height;
    const resizedCtx = resizedCanvas.getContext("2d");
    if (!resizedCtx) {
      throw new Error("Could not acquire 2D canvas context");
    }
    resizedCtx.fillStyle = "#ffffff";
    resizedCtx.fillRect(0, 0, exactDimensions.width, exactDimensions.height);
    resizedCtx.drawImage(
      workCanvas,
      cover.sx,
      cover.sy,
      cover.sw,
      cover.sh,
      0,
      0,
      exactDimensions.width,
      exactDimensions.height
    );
    outputCanvas = resizedCanvas;
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    outputCanvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas JPEG encoding failed"))),
      "image/jpeg",
      quality
    );
  });

  const buffer = await blob.arrayBuffer();
  return new Uint8Array(buffer);
}

function drawFittedInSlot(
  page: ReturnType<PDFDocument["addPage"]>,
  embeddedImage: Awaited<ReturnType<PDFDocument["embedJpg"]>>,
  slotX: number,
  slotY: number,
  slotW: number,
  slotH: number
) {
  const ratio = Math.min(
    slotW / embeddedImage.width,
    slotH / embeddedImage.height
  );
  const drawW = embeddedImage.width * ratio;
  const drawH = embeddedImage.height * ratio;
  const x = slotX + (slotW - drawW) / 2;
  const y = slotY + (slotH - drawH) / 2;

  page.drawImage(embeddedImage, { x, y, width: drawW, height: drawH });
}

async function buildOutputBlob(
  sources: LoadedSource[],
  target: CompressionTarget,
  dpi: number,
  quality: number
): Promise<{ blob: Blob; bytes: number }> {
  const scale = dpi / BASE_DPI;

  if (target.format === "jpg") {
    const first = sources[0];
    const jpegBytes = await renderToJpegBytes(
      first.bitmap,
      first.item,
      scale,
      quality,
      target.exactDimensions
    );
    const copy = new Uint8Array(jpegBytes);
    const blob = new Blob([copy], { type: "image/jpeg" });
    return { blob, bytes: blob.size };
  }

  const pdfDoc = await PDFDocument.create();

  if (target.twoOnOne && sources.length >= 2) {
    const pairs = pairForTwoOnOne(sources);
    const slotW = A4_WIDTH_PT - TWO_ON_ONE_MARGIN_PT * 2;
    const slotH =
      (A4_HEIGHT_PT - TWO_ON_ONE_MARGIN_PT * 2 - TWO_ON_ONE_GAP_PT) / 2;

    for (const [topSource, bottomSource] of pairs) {
      const page = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
      const topBytes = await renderToJpegBytes(
        topSource.bitmap,
        topSource.item,
        scale,
        quality
      );
      const topImg = await pdfDoc.embedJpg(topBytes);
      drawFittedInSlot(
        page,
        topImg,
        TWO_ON_ONE_MARGIN_PT,
        TWO_ON_ONE_MARGIN_PT + slotH + TWO_ON_ONE_GAP_PT,
        slotW,
        slotH
      );

      if (bottomSource) {
        const bottomBytes = await renderToJpegBytes(
          bottomSource.bitmap,
          bottomSource.item,
          scale,
          quality
        );
        const bottomImg = await pdfDoc.embedJpg(bottomBytes);
        drawFittedInSlot(
          page,
          bottomImg,
          TWO_ON_ONE_MARGIN_PT,
          TWO_ON_ONE_MARGIN_PT,
          slotW,
          slotH
        );
      }
    }
  } else {
    for (const { item, bitmap } of sources) {
      const jpegBytes = await renderToJpegBytes(bitmap, item, scale, quality);
      const embeddedImage = await pdfDoc.embedJpg(jpegBytes);
      const page = pdfDoc.addPage([embeddedImage.width, embeddedImage.height]);
      page.drawImage(embeddedImage, {
        x: 0,
        y: 0,
        width: embeddedImage.width,
        height: embeddedImage.height,
      });
    }
  }

  const pdfBytes = await pdfDoc.save();
  const copy = new Uint8Array(pdfBytes);
  const blob = new Blob([copy], { type: "application/pdf" });
  return { blob, bytes: blob.size };
}

function compressWithWorker(
  items: QueueItem[],
  target: CompressionTarget,
  onProgress?: (message: string) => void
): Promise<CompressionResult> {
  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(
        new URL("../workers/compress.worker.ts", import.meta.url),
        { type: "module" }
      );
    } catch (err) {
      reject(err);
      return;
    }

    worker.onmessage = (event: MessageEvent<CompressWorkerResponse>) => {
      const data = event.data;
      if (data.type === "progress") {
        onProgress?.(data.message);
        return;
      }
      if (data.type === "error") {
        worker.terminate();
        reject(new Error(data.message));
        return;
      }

      worker.terminate();
      const blob = new Blob([data.buffer], { type: data.mimeType });
      const url = URL.createObjectURL(blob);
      resolve({
        blob,
        url,
        bytes: data.bytes,
        originalTotalBytes: data.originalTotalBytes,
        targetMaxBytes: data.targetMaxBytes,
        targetMinBytes: data.targetMinBytes,
        format: target.format,
        dpiUsed: data.dpiUsed,
        qualityUsed: data.qualityUsed,
        pageCount: data.pageCount,
        outputDimensions: data.outputDimensions,
        exceededMaxWarning: data.exceededMaxWarning,
        belowMinWarning: data.belowMinWarning,
      });
    };

    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message || "Compression worker failed."));
    };

    const request: CompressWorkerRequest = {
      items: items.map((item) => ({
        blob: item.blob,
        rotation: item.rotation,
        cleanScan: item.cleanScan,
        crop: item.crop,
        originalBytes: item.originalBytes,
      })),
      target,
    };

    worker.postMessage(request);
  });
}

export async function compressQueue(
  items: QueueItem[],
  target: CompressionTarget,
  onProgress?: (message: string) => void
): Promise<CompressionResult> {
  if (items.length === 0) {
    throw new Error("Add at least one image or PDF page first.");
  }

  const targetMaxBytes = toBytes(target.maxSizeValue, target.maxSizeUnit);
  if (targetMaxBytes <= 0) {
    throw new Error("Target max file size must be greater than 0.");
  }

  const targetMinBytes =
    target.minSizeValue && target.minSizeValue > 0
      ? toBytes(target.minSizeValue, target.minSizeUnit)
      : undefined;

  if (targetMinBytes !== undefined && targetMinBytes > targetMaxBytes) {
    throw new Error("Minimum file size cannot exceed maximum file size.");
  }

  if (
    typeof Worker !== "undefined" &&
    typeof OffscreenCanvas !== "undefined"
  ) {
    try {
      return await compressWithWorker(items, target, onProgress);
    } catch {
      // Fall back to main-thread canvas compression if worker fails to load
    }
  }

  const activeItems = target.format === "jpg" ? [items[0]] : items;
  const originalTotalBytes = activeItems.reduce(
    (sum, item) => sum + item.originalBytes,
    0
  );

  onProgress?.("Preparing pages...");
  const sources: LoadedSource[] = await Promise.all(
    activeItems.map(async (item) => ({
      item,
      bitmap: await createImageBitmap(item.blob),
    }))
  );

  try {
    const match = await findBestFitCandidate<Blob>({
      targetMaxBytes,
      targetMinBytes,
      onProgress,
      encodeAt: async (dpi, quality) => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        const { blob, bytes } = await buildOutputBlob(
          sources,
          target,
          dpi,
          quality
        );
        return { payload: blob, bytes };
      },
    });

    const outputPageCount =
      target.format === "pdf" && target.twoOnOne && activeItems.length >= 2
        ? Math.ceil(activeItems.length / 2)
        : activeItems.length;

    const url = URL.createObjectURL(match.payload);
    return {
      blob: match.payload,
      url,
      bytes: match.bytes,
      originalTotalBytes,
      targetMaxBytes,
      targetMinBytes,
      format: target.format,
      dpiUsed: match.dpiUsed,
      qualityUsed: match.qualityUsed,
      pageCount: outputPageCount,
      outputDimensions:
        target.format === "jpg" ? target.exactDimensions : undefined,
      exceededMaxWarning: match.exceededMaxWarning,
      belowMinWarning: match.belowMinWarning,
    };
  } finally {
    for (const source of sources) {
      source.bitmap.close();
    }
  }
}
