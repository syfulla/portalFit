import { PDFDocument } from "pdf-lib";
import {
  CompressionResult,
  CompressionTarget,
  QueueItem,
  RotationAngle,
} from "@/types/portalfit";
import { toBytes } from "@/lib/format";
import { PDF_BASE_DPI } from "@/lib/constants";
import { findBestFitCandidate } from "@/lib/sizeSearch";

const BASE_DPI = PDF_BASE_DPI;

interface LoadedSource {
  item: QueueItem;
  bitmap: ImageBitmap;
}

async function renderToJpegBytes(
  bitmap: ImageBitmap,
  rotation: RotationAngle,
  scale: number,
  quality: number
): Promise<Uint8Array> {
  const isSwapped = rotation === 90 || rotation === 270;
  const srcW = bitmap.width;
  const srcH = bitmap.height;

  const targetW = Math.max(1, Math.round((isSwapped ? srcH : srcW) * scale));
  const targetH = Math.max(1, Math.round((isSwapped ? srcW : srcH) * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire 2D canvas context");
  }

  // White background for transparent PNGs or rotated edges
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetW, targetH);

  ctx.save();
  ctx.translate(targetW / 2, targetH / 2);
  ctx.rotate((rotation * Math.PI) / 180);

  const drawW = Math.max(1, Math.round(srcW * scale));
  const drawH = Math.max(1, Math.round(srcH * scale));
  ctx.drawImage(bitmap, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas JPEG encoding failed"))),
      "image/jpeg",
      quality
    );
  });

  const buffer = await blob.arrayBuffer();
  return new Uint8Array(buffer);
}

async function buildOutputBlob(
  sources: LoadedSource[],
  format: "pdf" | "jpg",
  dpi: number,
  quality: number
): Promise<{ blob: Blob; bytes: number }> {
  const scale = dpi / BASE_DPI;

  if (format === "jpg") {
    const first = sources[0];
    const jpegBytes = await renderToJpegBytes(
      first.bitmap,
      first.item.rotation,
      scale,
      quality
    );
    const copy = new Uint8Array(jpegBytes);
    const blob = new Blob([copy], { type: "image/jpeg" });
    return { blob, bytes: blob.size };
  }

  const pdfDoc = await PDFDocument.create();
  for (const { item, bitmap } of sources) {
    const jpegBytes = await renderToJpegBytes(
      bitmap,
      item.rotation,
      scale,
      quality
    );
    const embeddedImage = await pdfDoc.embedJpg(jpegBytes);
    const page = pdfDoc.addPage([embeddedImage.width, embeddedImage.height]);
    page.drawImage(embeddedImage, {
      x: 0,
      y: 0,
      width: embeddedImage.width,
      height: embeddedImage.height,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const copy = new Uint8Array(pdfBytes);
  const blob = new Blob([copy], { type: "application/pdf" });
  return { blob, bytes: blob.size };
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
          target.format,
          dpi,
          quality
        );
        return { payload: blob, bytes };
      },
    });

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
      pageCount: activeItems.length,
      exceededMaxWarning: match.exceededMaxWarning,
      belowMinWarning: match.belowMinWarning,
    };
  } finally {
    for (const source of sources) {
      source.bitmap.close();
    }
  }
}
