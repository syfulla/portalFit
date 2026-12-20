"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CompressionResult,
  OutputFormat,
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
  UNSUPPORTED_FILES_HINT,
} from "@/lib/constants";

export function usePortalFit() {
  const [items, setItems] = useState<QueueItem[]>([]);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestMessage, setIngestMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Portal rules state
  const [format, setFormat] = useState<OutputFormat>(DEFAULT_OUTPUT_FORMAT);
  const [maxSizeValue, setMaxSizeValue] = useState<string>(DEFAULT_MAX_SIZE_VALUE);
  const [maxSizeUnit, setMaxSizeUnit] = useState<SizeUnit>(DEFAULT_MAX_SIZE_UNIT);
  const [showMinSize, setShowMinSize] = useState(false);
  const [minSizeValue, setMinSizeValue] = useState<string>("");
  const [minSizeUnit, setMinSizeUnit] = useState<SizeUnit>(DEFAULT_MIN_SIZE_UNIT);

  // Compression state
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressMessage, setCompressMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CompressionResult | null>(null);

  // Track object URLs for cleanup on unmount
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

  const handleDelete = useCallback(
    (id: string) => {
      setItems((prev) => {
        const target = prev.find((i) => i.id === id);
        if (target) URL.revokeObjectURL(target.previewUrl);
        return prev.filter((i) => i.id !== id);
      });
      clearResult();
    },
    [clearResult]
  );

  const handleClearAll = useCallback(() => {
    for (const item of items) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setItems([]);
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

  return {
    items,
    totalQueueBytes,
    isIngesting,
    ingestMessage,
    error,
    format,
    setFormat: (next: OutputFormat) => {
      setFormat(next);
      clearResult();
    },
    maxSizeValue,
    setMaxSizeValue: (next: string) => {
      setMaxSizeValue(next);
      clearResult();
    },
    maxSizeUnit,
    setMaxSizeUnit: (next: SizeUnit) => {
      setMaxSizeUnit(next);
      clearResult();
    },
    showMinSize,
    toggleMinSize: () => setShowMinSize((prev) => !prev),
    minSizeValue,
    setMinSizeValue: (next: string) => {
      setMinSizeValue(next);
      clearResult();
    },
    minSizeUnit,
    setMinSizeUnit: (next: SizeUnit) => {
      setMinSizeUnit(next);
      clearResult();
    },
    isCompressing,
    compressMessage,
    result,
    handleFilesSelected,
    handleMove,
    handleRotate,
    handleDelete,
    handleClearAll,
    handleCompress,
    handleDownload,
  };
}
