"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CompressionResult,
  NormalizedCrop,
  OutputFormat,
  PortalPreset,
  QueueItem,
  RotationAngle,
  SizeUnit,
} from "@/types/portalfit";
import { ingestFiles } from "@/lib/ingest";
import { compressQueue } from "@/lib/compress";
import {
  DEFAULT_MAX_SIZE_UNIT,
  DEFAULT_MAX_SIZE_VALUE,
  DEFAULT_MIN_SIZE_UNIT,
  DEFAULT_OUTPUT_FORMAT,
  OUTPUT_FILENAME_PREFIX,
  PORTAL_PRESETS,
  UNSUPPORTED_FILES_HINT,
} from "@/lib/constants";

export interface UsePortalFitReturn {
  items: QueueItem[];
  totalQueueBytes: number;
  isIngesting: boolean;
  ingestMessage: string | null;
  error: string | null;
  activePresetId: string | null;
  applyPreset: (preset: PortalPreset) => void;
  format: OutputFormat;
  setFormat: (next: OutputFormat) => void;
  maxSizeValue: string;
  setMaxSizeValue: (next: string) => void;
  maxSizeUnit: SizeUnit;
  setMaxSizeUnit: (next: SizeUnit) => void;
  showMinSize: boolean;
  toggleMinSize: () => void;
  minSizeValue: string;
  setMinSizeValue: (next: string) => void;
  minSizeUnit: SizeUnit;
  setMinSizeUnit: (next: SizeUnit) => void;
  targetWidthPx: string;
  setTargetWidthPx: (next: string) => void;
  targetHeightPx: string;
  setTargetHeightPx: (next: string) => void;
  twoOnOne: boolean;
  setTwoOnOne: (next: boolean) => void;
  croppingItem: QueueItem | null;
  openCrop: (id: string) => void;
  closeCrop: () => void;
  isCompressing: boolean;
  compressMessage: string | null;
  result: CompressionResult | null;
  handleFilesSelected: (files: File[]) => Promise<void>;
  handleMove: (fromIndex: number, toIndex: number) => void;
  handleRotate: (id: string) => void;
  handleToggleCleanScan: (id: string) => void;
  handleSaveCrop: (id: string, crop: NormalizedCrop | undefined) => void;
  handleDelete: (id: string) => void;
  handleClearAll: () => void;
  handleCompress: () => Promise<void>;
  handleDownload: () => void;
}

export function usePortalFit(initialPresetId?: string): UsePortalFitReturn {
  const initialPreset = initialPresetId
    ? PORTAL_PRESETS.find((p) => p.id === initialPresetId)
    : undefined;

  const [items, setItems] = useState<QueueItem[]>([]);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestMessage, setIngestMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [croppingItemId, setCroppingItemId] = useState<string | null>(null);

  // Portal rules state
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialPreset?.id ?? null
  );
  const [format, setFormat] = useState<OutputFormat>(
    initialPreset?.format ?? DEFAULT_OUTPUT_FORMAT
  );
  const [maxSizeValue, setMaxSizeValue] = useState<string>(
    initialPreset?.maxSizeValue ?? DEFAULT_MAX_SIZE_VALUE
  );
  const [maxSizeUnit, setMaxSizeUnit] = useState<SizeUnit>(
    initialPreset?.maxSizeUnit ?? DEFAULT_MAX_SIZE_UNIT
  );
  const [showMinSize, setShowMinSize] = useState(
    Boolean(initialPreset?.minSizeValue)
  );
  const [minSizeValue, setMinSizeValue] = useState<string>(
    initialPreset?.minSizeValue ?? ""
  );
  const [minSizeUnit, setMinSizeUnit] = useState<SizeUnit>(
    initialPreset?.minSizeUnit ?? DEFAULT_MIN_SIZE_UNIT
  );
  const [targetWidthPx, setTargetWidthPx] = useState<string>(
    initialPreset?.exactDimensions?.width ?? ""
  );
  const [targetHeightPx, setTargetHeightPx] = useState<string>(
    initialPreset?.exactDimensions?.height ?? ""
  );
  const [twoOnOne, setTwoOnOne] = useState(Boolean(initialPreset?.twoOnOne));

  // Compression state
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressMessage, setCompressMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CompressionResult | null>(null);

  const itemsRef = useRef<QueueItem[]>([]);
  const resultUrlRef = useRef<string | null>(null);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    resultUrlRef.current = result?.url ?? null;
  }, [result]);

  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
      if (resultUrlRef.current) {
        URL.revokeObjectURL(resultUrlRef.current);
      }
    };
  }, []);

  const clearResult = useCallback(() => {
    setResult((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return null;
    });
  }, []);

  const applyPreset = useCallback(
    (preset: PortalPreset) => {
      setActivePresetId(preset.id);
      setFormat(preset.format);
      setMaxSizeValue(preset.maxSizeValue);
      setMaxSizeUnit(preset.maxSizeUnit);
      if (preset.minSizeValue) {
        setShowMinSize(true);
        setMinSizeValue(preset.minSizeValue);
        setMinSizeUnit(preset.minSizeUnit ?? "KB");
      } else {
        setShowMinSize(false);
        setMinSizeValue("");
      }
      if (preset.exactDimensions) {
        setTargetWidthPx(preset.exactDimensions.width);
        setTargetHeightPx(preset.exactDimensions.height);
      } else {
        setTargetWidthPx("");
        setTargetHeightPx("");
      }
      setTwoOnOne(Boolean(preset.twoOnOne));
      setError(null);
      clearResult();
    },
    [clearResult]
  );

  const handleFilesSelected = useCallback(
    async (files: File[]) => {
      setError(null);
      setIsIngesting(true);
      setIngestMessage("Reading files...");
      try {
        const { items: newItems, skipped } = await ingestFiles(files, (msg) =>
          setIngestMessage(msg)
        );
        if (newItems.length > 0) {
          setItems((prev) => [...prev, ...newItems]);
          clearResult();
        }
        if (skipped.length > 0) {
          setError(
            `Skipped unsupported file(s): ${skipped.join(", ")}. ${UNSUPPORTED_FILES_HINT}`
          );
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to process selected files."
        );
      } finally {
        setIsIngesting(false);
        setIngestMessage(null);
      }
    },
    [clearResult]
  );

  const handleMove = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (toIndex < 0 || toIndex >= items.length || fromIndex === toIndex) {
        return;
      }
      setItems((prev) => {
        const next = [...prev];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return next;
      });
      clearResult();
    },
    [items.length, clearResult]
  );

  const handleRotate = useCallback(
    (id: string) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                rotation: ((item.rotation + 90) % 360) as RotationAngle,
              }
            : item
        )
      );
      clearResult();
    },
    [clearResult]
  );

  const handleToggleCleanScan = useCallback(
    (id: string) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, cleanScan: !item.cleanScan } : item
        )
      );
      clearResult();
    },
    [clearResult]
  );

  const handleSaveCrop = useCallback(
    (id: string, crop: NormalizedCrop | undefined) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, crop } : item))
      );
      clearResult();
    },
    [clearResult]
  );

  const handleDelete = useCallback(
    (id: string) => {
      setItems((prev) => {
        const target = prev.find((i) => i.id === id);
        if (target) URL.revokeObjectURL(target.previewUrl);
        return prev.filter((i) => i.id !== id);
      });
      if (croppingItemId === id) setCroppingItemId(null);
      clearResult();
    },
    [clearResult, croppingItemId]
  );

  const handleClearAll = useCallback(() => {
    for (const item of items) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setItems([]);
    setCroppingItemId(null);
    clearResult();
    setError(null);
  }, [items, clearResult]);

  const handleCompress = useCallback(async () => {
    setError(null);
    const parsedMax = Number(maxSizeValue);
    if (!Number.isFinite(parsedMax) || parsedMax <= 0) {
      setError("Please enter a valid maximum file size greater than 0.");
      return;
    }

    const parsedMin =
      showMinSize && minSizeValue.trim() !== ""
        ? Number(minSizeValue)
        : undefined;
    if (
      parsedMin !== undefined &&
      (!Number.isFinite(parsedMin) || parsedMin < 0)
    ) {
      setError("Please enter a valid minimum file size.");
      return;
    }

    let exactDimensions: { width: number; height: number } | undefined;
    if (
      format === "jpg" &&
      (targetWidthPx.trim() !== "" || targetHeightPx.trim() !== "")
    ) {
      const w = Math.round(Number(targetWidthPx));
      const h = Math.round(Number(targetHeightPx));
      if (!Number.isFinite(w) || !Number.isFinite(h) || w < 10 || h < 10) {
        setError("Enter both width and height (at least 10 px) for JPG resize.");
        return;
      }
      exactDimensions = { width: w, height: h };
    }

    clearResult();
    setIsCompressing(true);
    setCompressMessage("Starting compression...");
    try {
      const compressed = await compressQueue(
        items,
        {
          format,
          maxSizeValue: parsedMax,
          maxSizeUnit,
          minSizeValue: parsedMin,
          minSizeUnit,
          exactDimensions,
          twoOnOne: format === "pdf" && twoOnOne,
        },
        (msg) => setCompressMessage(msg)
      );
      setResult(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compression failed.");
    } finally {
      setIsCompressing(false);
      setCompressMessage(null);
    }
  }, [
    clearResult,
    format,
    items,
    maxSizeUnit,
    maxSizeValue,
    minSizeUnit,
    minSizeValue,
    showMinSize,
    targetHeightPx,
    targetWidthPx,
    twoOnOne,
  ]);

  const handleDownload = useCallback(() => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result.url;
    a.download = `${OUTPUT_FILENAME_PREFIX}.${result.format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [result]);

  const totalQueueBytes = items.reduce((sum, i) => sum + i.originalBytes, 0);
  const croppingItem = items.find((i) => i.id === croppingItemId) ?? null;

  return {
    items,
    totalQueueBytes,
    isIngesting,
    ingestMessage,
    error,
    activePresetId,
    applyPreset,
    format,
    setFormat: (next: OutputFormat) => {
      setActivePresetId(null);
      setFormat(next);
      clearResult();
    },
    maxSizeValue,
    setMaxSizeValue: (next: string) => {
      setActivePresetId(null);
      setMaxSizeValue(next);
      clearResult();
    },
    maxSizeUnit,
    setMaxSizeUnit: (next: SizeUnit) => {
      setActivePresetId(null);
      setMaxSizeUnit(next);
      clearResult();
    },
    showMinSize,
    toggleMinSize: () => setShowMinSize((prev) => !prev),
    minSizeValue,
    setMinSizeValue: (next: string) => {
      setActivePresetId(null);
      setMinSizeValue(next);
      clearResult();
    },
    minSizeUnit,
    setMinSizeUnit: (next: SizeUnit) => {
      setActivePresetId(null);
      setMinSizeUnit(next);
      clearResult();
    },
    targetWidthPx,
    setTargetWidthPx: (next: string) => {
      setActivePresetId(null);
      setTargetWidthPx(next);
      clearResult();
    },
    targetHeightPx,
    setTargetHeightPx: (next: string) => {
      setActivePresetId(null);
      setTargetHeightPx(next);
      clearResult();
    },
    twoOnOne,
    setTwoOnOne: (next: boolean) => {
      setActivePresetId(null);
      setTwoOnOne(next);
      clearResult();
    },
    croppingItem,
    openCrop: (id: string) => setCroppingItemId(id),
    closeCrop: () => setCroppingItemId(null),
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
  };
}
