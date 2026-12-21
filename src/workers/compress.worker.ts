import { PDFDocument } from "pdf-lib";
import type {
  CompressionTarget,
  ExactDimensions,
  NormalizedCrop,
  RotationAngle,
} from "../types/portalfit";
import { PDF_BASE_DPI } from "../lib/constants";
import { toBytes } from "../lib/format";
import { findBestFitCandidate } from "../lib/sizeSearch";
import {
  applyCleanScanPixels,
  computeCoverRect,
  pairForTwoOnOne,
  resolveCropRect,
} from "../lib/imageTransforms";

export interface WorkerItemInput {
  blob: Blob;
  rotation: RotationAngle;
  cleanScan: boolean;
  crop?: NormalizedCrop;
  originalBytes: number;
}

export interface CompressWorkerRequest {
  items: WorkerItemInput[];
  target: CompressionTarget;
}

export type CompressWorkerResponse =
  | { type: "progress"; message: string }
  | {
      type: "done";
      buffer: ArrayBuffer;
      mimeType: string;
      bytes: number;
      originalTotalBytes: number;
      targetMaxBytes: number;
      targetMinBytes?: number;
      dpiUsed: number;
      qualityUsed: number;
      pageCount: number;
      outputDimensions?: ExactDimensions;
      exceededMaxWarning: boolean;
      belowMinWarning: boolean;
    }
  | { type: "error"; message: string };

const BASE_DPI = PDF_BASE_DPI;
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;
const TWO_ON_ONE_MARGIN_PT = 28;
const TWO_ON_ONE_GAP_PT = 20;

interface LoadedWorkerSource {
  item: WorkerItemInput;
  bitmap: ImageBitmap;
}

async function renderToJpegBytes(
  bitmap: ImageBitmap,
  item: WorkerItemInput,
  scale: number,
  quality: number,
  exactDimensions?: ExactDimensions
): Promise<Uint8Array> {
  const cropRect = resolveCropRect(bitmap.width, bitmap.height, item.crop);
  const isSwapped = item.rotation === 90 || item.rotation === 270;

  const rotatedW = Math.max(
    1,
    Math.round((isSwapped ? cropRect.sh : cropRect.sw) * scale)
  );
  const rotatedH = Math.max(
    1,
    Math.round((isSwapped ? cropRect.sw : cropRect.sh) * scale)
  );

  const workCanvas = new OffscreenCanvas(rotatedW, rotatedH);
  const workCtx = workCanvas.getContext("2d");
  if (!workCtx) {
    throw new Error("Could not acquire 2D OffscreenCanvas context");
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
    const resizedCanvas = new OffscreenCanvas(
      exactDimensions.width,
      exactDimensions.height
    );
    const resizedCtx = resizedCanvas.getContext("2d");
    if (!resizedCtx) {
      throw new Error("Could not acquire 2D OffscreenCanvas context");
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

  const blob = await outputCanvas.convertToBlob({
    type: "image/jpeg",
    quality,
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

async function buildOutputBytes(
  sources: LoadedWorkerSource[],
  target: CompressionTarget,
  dpi: number,
  quality: number
): Promise<{ bytes: Uint8Array; mimeType: string }> {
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
    return { bytes: jpegBytes, mimeType: "image/jpeg" };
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
  return { bytes: pdfBytes, mimeType: "application/pdf" };
}

self.onmessage = async (event: MessageEvent<CompressWorkerRequest>) => {
  const { items, target } = event.data;
  const targetMaxBytes = toBytes(target.maxSizeValue, target.maxSizeUnit);
  const targetMinBytes =
    target.minSizeValue && target.minSizeValue > 0
      ? toBytes(target.minSizeValue, target.minSizeUnit)
      : undefined;

  const activeItems = target.format === "jpg" ? [items[0]] : items;
  const originalTotalBytes = activeItems.reduce(
    (sum, item) => sum + item.originalBytes,
    0
  );

  self.postMessage({
    type: "progress",
    message: "Preparing pages in background...",
  } satisfies CompressWorkerResponse);

  const sources: LoadedWorkerSource[] = await Promise.all(
    activeItems.map(async (item) => ({
      item,
      bitmap: await createImageBitmap(item.blob),
    }))
  );

  try {
    const match = await findBestFitCandidate<{
      bytes: Uint8Array;
      mimeType: string;
    }>({
      targetMaxBytes,
      targetMinBytes,
      onProgress: (message) =>
        self.postMessage({
          type: "progress",
          message,
        } satisfies CompressWorkerResponse),
      encodeAt: async (dpi, quality) => {
        const result = await buildOutputBytes(sources, target, dpi, quality);
        return { payload: result, bytes: result.bytes.byteLength };
      },
    });

    const outputPageCount =
      target.format === "pdf" && target.twoOnOne && activeItems.length >= 2
        ? Math.ceil(activeItems.length / 2)
        : activeItems.length;

    const copy = new Uint8Array(match.payload.bytes);
    const buffer = copy.buffer;

    const response: CompressWorkerResponse = {
      type: "done",
      buffer,
      mimeType: match.payload.mimeType,
      bytes: match.bytes,
      originalTotalBytes,
      targetMaxBytes,
      targetMinBytes,
      dpiUsed: match.dpiUsed,
      qualityUsed: match.qualityUsed,
      pageCount: outputPageCount,
      outputDimensions:
        target.format === "jpg" ? target.exactDimensions : undefined,
      exceededMaxWarning: match.exceededMaxWarning,
      belowMinWarning: match.belowMinWarning,
    };

    (
      self as unknown as {
        postMessage: (
          message: CompressWorkerResponse,
          transfer: Transferable[]
        ) => void;
      }
    ).postMessage(response, [buffer]);
  } catch (err) {
    self.postMessage({
      type: "error",
      message: err instanceof Error ? err.message : "Compression failed.",
    } satisfies CompressWorkerResponse);
  } finally {
    for (const source of sources) {
      source.bitmap.close();
    }
  }
};
