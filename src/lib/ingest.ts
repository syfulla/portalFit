import type {
  IngestResult,
  ProgressCallback,
  QueueItem,
} from "@/types/portalfit";
import { PDF_BASE_DPI, PDF_POINTS_PER_INCH, PDF_WORKER_SRC } from "@/lib/constants";
import { isHeicFile, isPdfFile, isSupportedImage } from "@/lib/fileTypes";

export { formatBytes, toBytes } from "@/lib/format";

interface ImageDimensions {
  width: number;
  height: number;
  url: string;
}

function getImageDimensions(blob: Blob): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight, url });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to decode image"));
    };
    img.src = url;
  });
}

async function ingestImageFile(file: File): Promise<QueueItem> {
  let workingBlob: Blob = file;

  if (isHeicFile(file)) {
    const heic2any = (await import("heic2any")).default;
    const converted = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.95,
    });
    workingBlob = Array.isArray(converted) ? converted[0] : converted;
  }

  const { width, height, url } = await getImageDimensions(workingBlob);

  return {
    id: crypto.randomUUID(),
    sourceName: file.name,
    sourceType: "image",
    originalBytes: file.size,
    rotation: 0,
    cleanScan: false,
    width,
    height,
    blob: workingBlob,
    previewUrl: url,
  };
}

async function ingestPdfFile(
  file: File,
  onProgress?: ProgressCallback
): Promise<QueueItem[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;
  const approxBytesPerPage = Math.max(1, Math.round(file.size / pageCount));
  const items: QueueItem[] = [];
  const scale = PDF_BASE_DPI / PDF_POINTS_PER_INCH;

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    onProgress?.(
      `Extracting page ${pageNum} of ${pageCount} from ${file.name}...`
    );
    await new Promise((resolve) => setTimeout(resolve, 0));

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not acquire 2D canvas context");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    }).promise;

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Failed to render PDF page"))),
        "image/png"
      );
    });

    const previewUrl = URL.createObjectURL(blob);
    items.push({
      id: crypto.randomUUID(),
      sourceName: file.name,
      sourceType: "pdf-page",
      pageIndex: pageNum,
      originalBytes: approxBytesPerPage,
      rotation: 0,
      cleanScan: false,
      width: canvas.width,
      height: canvas.height,
      blob,
      previewUrl,
    });
  }

  return items;
}

export async function ingestFiles(
  files: File[],
  onProgress?: ProgressCallback
): Promise<IngestResult> {
  const items: QueueItem[] = [];
  const skipped: string[] = [];

  for (const file of files) {
    if (isPdfFile(file)) {
      onProgress?.(`Opening ${file.name}...`);
      const pdfItems = await ingestPdfFile(file, onProgress);
      items.push(...pdfItems);
    } else if (isSupportedImage(file)) {
      onProgress?.(
        isHeicFile(file)
          ? `Converting HEIC photo ${file.name}...`
          : `Loading ${file.name}...`
      );
      const imgItem = await ingestImageFile(file);
      items.push(imgItem);
    } else {
      skipped.push(file.name);
    }
  }

  return { items, skipped };
}
