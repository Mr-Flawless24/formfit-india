import { describe, expect, it } from "vitest";
import {
  binarySearchQuality,
  buildFeasibilityReport,
  quantizeRgbaBuffer,
} from "../image/encode";
import {
  computeRenderGeometry,
  computeTargetDimensions,
  resolveBackgroundColor,
} from "../image/render";
import { getDefaultSettingsForMode } from "../presets";

function makeSyntheticJpeg(sizeBytes: number, width = 200, height = 230): Uint8Array {
  const buf = new Uint8Array(Math.max(sizeBytes, 26));
  buf.set([
    0xff, 0xd8,
    0xff, 0xc0, 0x00, 0x0b, 0x08,
    (height >> 8) & 0xff, height & 0xff,
    (width >> 8) & 0xff, width & 0xff,
    0x03, 0x01, 0x11, 0x00,
  ]);
  buf[buf.length - 2] = 0xff;
  buf[buf.length - 1] = 0xd9;
  return buf;
}

function makeSyntheticPng(sizeBytes: number, width = 200, height = 230): Uint8Array {
  const buf = new Uint8Array(Math.max(sizeBytes, 32));
  buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  buf.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8);
  const view = new DataView(buf.buffer);
  view.setUint32(16, width, false);
  view.setUint32(20, height, false);
  return buf;
}

describe("render geometry", () => {
  it("computes crop-to-fill and fit-with-padding scales accurately", () => {
    const crop = computeRenderGeometry({
      srcWidth: 1000,
      srcHeight: 500,
      dstWidth: 200,
      dstHeight: 200,
      fitMode: "crop",
      rotation: 0,
      zoom: 1,
      panX: 0,
      panY: 0,
    });
    expect(crop.drawHeight).toBe(200);
    expect(crop.drawWidth).toBe(400);

    const fit = computeRenderGeometry({
      srcWidth: 1000,
      srcHeight: 500,
      dstWidth: 200,
      dstHeight: 200,
      fitMode: "fit",
      rotation: 0,
      zoom: 1,
      panX: 0,
      panY: 0,
    });
    expect(fit.drawWidth).toBe(200);
    expect(fit.drawHeight).toBe(100);
  });

  it("accounts for 90-degree rotation when fitting", () => {
    const rotated = computeRenderGeometry({
      srcWidth: 400,
      srcHeight: 200,
      dstWidth: 200,
      dstHeight: 400,
      fitMode: "crop",
      rotation: 90,
      zoom: 1,
      panX: 0,
      panY: 0,
    });
    // Effective rotated source is 200x400 matching 200x400 exactly -> scale = 1
    expect(rotated.scale).toBe(1);
  });

  it("preserves aspect ratio in compress presets", () => {
    const settings = getDefaultSettingsForMode("compress", "compress-under-100kb");
    const dims = computeTargetDimensions(2400, 1200, settings);
    expect(dims).toEqual({ width: 1200, height: 600 });
  });

  it("flattens transparent background to #FFFFFF for JPEG or preview flatten", () => {
    expect(resolveBackgroundColor("transparent", "image/jpeg", false)).toBe("#FFFFFF");
    expect(resolveBackgroundColor("transparent", "image/png", false)).toBeNull();
    expect(resolveBackgroundColor("transparent", "image/png", true)).toBe("#FFFFFF");
  });
});

describe("binarySearchQuality & feasibility", () => {
  it("finds highest quality within [minBytes, maxBytes]", async () => {
    const result = await binarySearchQuality(
      async (q) => makeSyntheticJpeg(Math.round(10_000 + q * 80_000)),
      20 * 1024,
      50 * 1024
    );
    expect(result.hitTarget).toBe(true);
    expect(result.bytes.length).toBeLessThanOrEqual(50 * 1024);
    expect(result.bytes.length).toBeGreaterThanOrEqual(20 * 1024);
  });

  it("reports above_max when even minimum quality exceeds ceiling", async () => {
    const result = await binarySearchQuality(
      async (q) => makeSyntheticJpeg(Math.round(60_000 + q * 40_000)),
      20 * 1024,
      50 * 1024
    );
    expect(result.hitTarget).toBe(false);
    expect(result.quality).toBe(0.05);

    const report = buildFeasibilityReport({
      bytes: result.bytes,
      expectedFormat: "image/jpeg",
      expectedWidth: 200,
      expectedHeight: 230,
      minKb: 20,
      maxKb: 50,
    });
    expect(report.feasible).toBe(false);
    expect(report.status).toBe("above_max");
  });

  it("reports below_min when even maximum quality is under floor", async () => {
    const result = await binarySearchQuality(
      async (q) => makeSyntheticJpeg(Math.round(4_000 + q * 4_000)),
      20 * 1024,
      50 * 1024
    );
    expect(result.hitTarget).toBe(false);

    const report = buildFeasibilityReport({
      bytes: result.bytes,
      expectedFormat: "image/jpeg",
      expectedWidth: 200,
      expectedHeight: 230,
      minKb: 20,
      maxKb: 50,
    });
    expect(report.feasible).toBe(false);
    expect(report.status).toBe("below_min");
  });

  it("quantizes RGBA pixels and reports lossless PNG feasibility accurately", () => {
    const raw = new Uint8ClampedArray([123, 47, 211, 255, 10, 240, 99, 0]);
    const q = quantizeRgbaBuffer(raw, 4);
    expect(q[3]).toBe(255);
    expect(q[7]).toBe(0);
    expect(q[0]).not.toBe(123);

    const bigPng = makeSyntheticPng(90 * 1024, 360, 120);
    const report = buildFeasibilityReport({
      bytes: bigPng,
      expectedFormat: "image/png",
      expectedWidth: 360,
      expectedHeight: 120,
      minKb: 0,
      maxKb: 50,
    });
    expect(report.feasible).toBe(false);
    expect(report.status).toBe("png_lossless_exceeds");
  });
});
