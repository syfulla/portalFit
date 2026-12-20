import {
  ACCEPTED_PDF_MIME_TYPE,
  HEIC_EXTENSIONS,
  IMAGE_EXTENSIONS,
  PDF_EXTENSIONS,
} from "./constants.ts";

export interface FileLike {
  name: string;
  type: string;
}

export function hasExtension(
  filename: string,
  extensions: readonly string[]
): boolean {
  const lower = filename.toLowerCase();
  return extensions.some((ext) => lower.endsWith(ext));
}

export function isHeicFile(file: FileLike): boolean {
  return (
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    hasExtension(file.name, HEIC_EXTENSIONS)
  );
}

export function isPdfFile(file: FileLike): boolean {
  return (
    file.type === ACCEPTED_PDF_MIME_TYPE ||
    hasExtension(file.name, PDF_EXTENSIONS)
  );
}

export function isSupportedImage(file: FileLike): boolean {
  return (
    file.type.startsWith("image/") ||
    hasExtension(file.name, IMAGE_EXTENSIONS)
  );
}
