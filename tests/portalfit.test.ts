import test from "node:test";
import assert from "node:assert/strict";
import { formatBytes, toBytes } from "../src/lib/format.ts";
import {
  hasExtension,
  isHeicFile,
  isPdfFile,
  isSupportedImage,
} from "../src/lib/fileTypes.ts";
import { findBestFitCandidate } from "../src/lib/sizeSearch.ts";
import {
  applyCleanScanPixels,
  computeCoverRect,
  pairForTwoOnOne,
  resolveCropRect,
} from "../src/lib/imageTransforms.ts";
import { PORTAL_PRESETS } from "../src/lib/constants.ts";

test("toBytes converts KB and MB accurately and guards invalid inputs", () => {
  assert.equal(toBytes(200, "KB"), 200 * 1024);
  assert.equal(toBytes(1.5, "KB"), Math.round(1.5 * 1024));
  assert.equal(toBytes(2, "MB"), 2 * 1024 * 1024);
  assert.equal(toBytes(0.5, "MB"), 512 * 1024);
  assert.equal(toBytes(0, "KB"), 0);
  assert.equal(toBytes(-10, "MB"), 0);
  assert.equal(toBytes(Number.NaN, "KB"), 0);
  assert.equal(toBytes(Number.POSITIVE_INFINITY, "MB"), 0);
});

test("formatBytes formats B, KB, and MB cleanly", () => {
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(1024), "1.0 KB");
  assert.equal(formatBytes(188 * 1024), "188 KB");
  assert.equal(formatBytes(1024 * 1024), "1.00 MB");
  assert.equal(formatBytes(2.5 * 1024 * 1024), "2.50 MB");
});

test("file type helpers detect PDF, HEIC, and supported images", () => {
  assert.equal(hasExtension("PHOTO.HEIC", [".heic", ".heif"]), true);
  assert.equal(isHeicFile({ name: "IMG_1234.HEIC", type: "" }), true);
  assert.equal(isHeicFile({ name: "photo", type: "image/heif" }), true);
  assert.equal(isHeicFile({ name: "doc.pdf", type: "application/pdf" }), false);

  assert.equal(isPdfFile({ name: "form.PDF", type: "" }), true);
  assert.equal(isPdfFile({ name: "form", type: "application/pdf" }), true);
  assert.equal(isPdfFile({ name: "pic.jpg", type: "image/jpeg" }), false);

  assert.equal(isSupportedImage({ name: "scan.png", type: "image/png" }), true);
  assert.equal(isSupportedImage({ name: "scan.WEBP", type: "" }), true);
  assert.equal(isSupportedImage({ name: "IMG_1.heic", type: "" }), true);
  assert.equal(
    isSupportedImage({
      name: "malware.exe",
      type: "application/x-msdownload",
    }),
    false
  );
  assert.equal(isSupportedImage({ name: "resume.docx", type: "" }), false);
});

test("findBestFitCandidate returns max quality at 150 DPI when already under limit", async () => {
  const result = await findBestFitCandidate({
    targetMaxBytes: 500_000,
    encodeAt: async (dpi, quality) => ({
      payload: `${dpi}-${quality}`,
      bytes: Math.round(dpi * 1000 + quality * 100_000),
    }),
  });

  assert.equal(result.dpiUsed, 150);
  assert.equal(result.qualityUsed, 0.95);
  assert.equal(result.exceededMaxWarning, false);
  assert.equal(result.belowMinWarning, false);
  assert.ok(result.bytes <= 500_000);
});

test("findBestFitCandidate binary-searches quality to stay under targetMaxBytes", async () => {
  // At 150 DPI: bytes = 50_000 + quality * 400_000
  // For targetMaxBytes = 250_000 -> ideal quality is ~0.50
  const result = await findBestFitCandidate({
    targetMaxBytes: 250_000,
    encodeAt: async (dpi, quality) => ({
      payload: { dpi, quality },
      bytes: Math.round((dpi / 150) * (50_000 + quality * 400_000)),
    }),
  });

  assert.equal(result.dpiUsed, 150);
  assert.equal(result.exceededMaxWarning, false);
  assert.ok(result.bytes <= 250_000);
  assert.ok(result.bytes >= 245_000, `Expected close to 250_000, got ${result.bytes}`);
});

test("findBestFitCandidate steps down DPI when min quality still exceeds targetMaxBytes", async () => {
  // 150 DPI min (0.15) = 300_000 (> 200_000)
  // 110 DPI min (0.15) = 150_000 (<= 200_000), max (0.95) = 350_000
  const result = await findBestFitCandidate({
    targetMaxBytes: 200_000,
    encodeAt: async (dpi, quality) => {
      if (dpi === 150) {
        return { payload: dpi, bytes: Math.round(250_000 + quality * 300_000) };
      }
      return { payload: dpi, bytes: Math.round(112_500 + quality * 250_000) };
    },
  });

  assert.equal(result.dpiUsed, 110);
  assert.equal(result.exceededMaxWarning, false);
  assert.ok(result.bytes <= 200_000);
});

test("findBestFitCandidate sets exceededMaxWarning when even 85 DPI @ 0.15 exceeds limit", async () => {
  const result = await findBestFitCandidate({
    targetMaxBytes: 50_000,
    encodeAt: async (dpi, quality) => ({
      payload: dpi,
      bytes: Math.round(dpi * 1000 + quality * 100_000),
    }),
  });

  assert.equal(result.dpiUsed, 85);
  assert.equal(result.qualityUsed, 0.15);
  assert.equal(result.exceededMaxWarning, true);
  assert.equal(result.belowMinWarning, false);
});

test("findBestFitCandidate sets belowMinWarning when max quality output is under targetMinBytes", async () => {
  const progressMessages: string[] = [];
  const result = await findBestFitCandidate({
    targetMaxBytes: 200_000,
    targetMinBytes: 100_000,
    onProgress: (msg) => progressMessages.push(msg),
    encodeAt: async (dpi, quality) => ({
      payload: dpi,
      bytes: Math.round(20_000 + quality * 30_000),
    }),
  });

  assert.equal(result.dpiUsed, 150);
  assert.equal(result.exceededMaxWarning, false);
  assert.equal(result.belowMinWarning, true);
  assert.ok(progressMessages.length > 0);
});

test("applyCleanScanPixels brightens paper background and keeps dark ink dark", () => {
  // Pixel 0: shadowed off-white paper (190, 190, 190, 255)
  // Pixel 1: dark ink text (35, 35, 35, 255)
  const pixels = new Uint8ClampedArray([190, 190, 190, 255, 35, 35, 35, 255]);
  applyCleanScanPixels(pixels);

  assert.ok(pixels[0] >= 240, `Expected paper lifted >= 240, got ${pixels[0]}`);
  assert.ok(pixels[4] <= 40, `Expected dark ink <= 40, got ${pixels[4]}`);
  assert.equal(pixels[3], 255);
  assert.equal(pixels[7], 255);
});

test("resolveCropRect and computeCoverRect calculate accurate pixel regions", () => {
  assert.deepEqual(resolveCropRect(1000, 800), {
    sx: 0,
    sy: 0,
    sw: 1000,
    sh: 800,
  });

  assert.deepEqual(
    resolveCropRect(1000, 800, { x: 0.1, y: 0.25, width: 0.5, height: 0.5 }),
    { sx: 100, sy: 200, sw: 500, sh: 400 }
  );

  // Landscape 1200x800 cropped to 1:1 square (600x600)
  assert.deepEqual(computeCoverRect(1200, 800, 600, 600), {
    sx: 200,
    sy: 0,
    sw: 800,
    sh: 800,
  });
});

test("pairForTwoOnOne pairs items 2 per page and handles odd counts", () => {
  assert.deepEqual(pairForTwoOnOne(["front", "back", "extra"]), [
    ["front", "back"],
    ["extra", null],
  ]);
});

test("PORTAL_PRESETS includes all 4 expected quick presets", () => {
  assert.equal(PORTAL_PRESETS.length, 4);
  const passport = PORTAL_PRESETS.find((p) => p.id === "passport-600");
  assert.ok(passport);
  assert.equal(passport.format, "jpg");
  assert.deepEqual(passport.exactDimensions, { width: "600", height: "600" });

  const idCard = PORTAL_PRESETS.find((p) => p.id === "id-2on1");
  assert.ok(idCard);
  assert.equal(idCard.format, "pdf");
  assert.equal(idCard.twoOnOne, true);
});
