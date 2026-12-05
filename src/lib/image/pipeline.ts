import type { DecodedImageMeta, EditorSettings, ExifOrientation, ProcessedOutput } from "../types";
import { getExifCanvasTransform, getOrientedDimensions, parseExifOrientation } from "./exif";
import { binarySearchQuality, buildFeasibilityReport, quantizeRgbaBuffer } from "./encode";
import { renderSourceToCanvas } from "./render";
import { parseImageDimensionsFromBytes, validateImageBytes } from "./validate";

export interface DecodedSource {
  canvas: HTMLCanvasElement;
  meta: DecodedImageMeta;
}

async function canvasToBytes(
  canvas: HTMLCanvasElement,
  format: string,
  quality?: number
): Promise<{ blob: Blob; bytes: Uint8Array }> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (!b) reject(new Error(`Failed to encode canvas as ${format}.`));
        else resolve(b);
      },
      format,
      quality
    );
  });
  const buf = await blob.arrayBuffer();
  return { blob, bytes: new Uint8Array(buf) };
}

function detectCanvasTransparency(ctx: CanvasRenderingContext2D, w: number, h: number): boolean {
  const stepX = Math.max(1, Math.floor(w / 64));
  const stepY = Math.max(1, Math.floor(h / 64));
  const data = ctx.getImageData(0, 0, w, h).data;
  for (let y = 0; y < h; y += stepY) {
    for (let x = 0; x < w; x += stepX) {
      const a = data[(y * w + x) * 4 + 3];
      if (a < 250) return true;
    }
  }
  return false;
}

async function decodeToOrientedCanvas(
  blob: Blob,
  exifOrientation: ExifOrientation
): Promise<{ canvas: HTMLCanvasElement; rawWidth: number; rawHeight: number }> {
  // Prefer createImageBitmap with imageOrientation: "none" so we apply EXIF exactly once.
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(blob, { imageOrientation: "none" });
      const rawW = bitmap.width;
      const rawH = bitmap.height;
      const oriented = getOrientedDimensions(rawW, rawH, exifOrientation);
      const canvas = document.createElement("canvas");
      canvas.width = oriented.width;
      canvas.height = oriented.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("2D context unavailable.");
      const [a, b, c, d, e, f] = getExifCanvasTransform(rawW, rawH, exifOrientation);
      ctx.setTransform(a, b, c, d, e, f);
      ctx.drawImage(bitmap, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      bitmap.close();
      return { canvas, rawWidth: rawW, rawHeight: rawH };
    } catch {
      // Fallback below for older browsers that reject imageOrientation option
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image pixels."));
      el.src = url;
    });
    const rawW = img.naturalWidth;
    const rawH = img.naturalHeight;
    const canvas = document.createElement("canvas");
    canvas.width = rawW;
    canvas.height = rawH;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("2D context unavailable.");
    // HTMLImageElement in modern browsers auto-applies EXIF orientation; draw directly
    ctx.drawImage(img, 0, 0);
    return { canvas, rawWidth: rawW, rawHeight: rawH };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function decodeImageInput(
  fileOrBlob: Blob,
  fileName = "image"
): Promise<{ ok: true; source: DecodedSource; warning?: string } | { ok: false; message: string }> {
  const buf = await fileOrBlob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const validation = validateImageBytes(bytes, fileName);

  if (!validation.ok) {
    return { ok: false, message: validation.message };
  }

  const exifOrientation: ExifOrientation =
    validation.detectedFormat === "image/jpeg" ? parseExifOrientation(bytes) : 1;

  const cleanBlob = new Blob([bytes], { type: validation.detectedFormat });
  try {
    const { canvas, rawWidth, rawHeight } = await decodeToOrientedCanvas(
      cleanBlob,
      exifOrientation
    );
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const hasTransparency =
      ctx && (validation.detectedFormat === "image/png" || validation.detectedFormat === "image/webp")
        ? detectCanvasTransparency(ctx, canvas.width, canvas.height)
        : false;

    return {
      ok: true,
      warning: validation.warning,
      source: {
        canvas,
        meta: {
          naturalWidth: rawWidth,
          naturalHeight: rawHeight,
          orientedWidth: canvas.width,
          orientedHeight: canvas.height,
          exifOrientation,
          detectedFormat: validation.detectedFormat,
          hasTransparency,
          fileName,
          sourceBytes: bytes.length,
        },
      },
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "The file header matched an image, but the pixel stream could not be decoded.",
    };
  }
}

export async function processImageOutput(
  source: DecodedSource,
  settings: EditorSettings
): Promise<ProcessedOutput> {
  const renderedCanvas = renderSourceToCanvas(source.canvas, settings);
  const width = renderedCanvas.width;
  const height = renderedCanvas.height;
  const minBytes = Math.max(0, Math.round(settings.minKb * 1024));
  const maxBytes = Math.max(0, Math.round(settings.maxKb * 1024));

  let finalBlob: Blob;
  let finalBytes: Uint8Array;
  let qualityUsed: number | null = null;
  let iterations = 1;
  let pngQuantized = false;

  if (settings.format === "image/png") {
    const initial = await canvasToBytes(renderedCanvas, "image/png");
    finalBlob = initial.blob;
    finalBytes = initial.bytes;

    if (maxBytes > 0 && finalBytes.length > maxBytes) {
      const ctx = renderedCanvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        const baseImgData = ctx.getImageData(0, 0, width, height);
        const levelsToTry = [32, 16, 8, 4];
        for (const levels of levelsToTry) {
          iterations++;
          const qCanvas = document.createElement("canvas");
          qCanvas.width = width;
          qCanvas.height = height;
          const qCtx = qCanvas.getContext("2d");
          if (!qCtx) break;
          const quantized = quantizeRgbaBuffer(baseImgData.data, levels);
          const nextData = new ImageData(new Uint8ClampedArray(quantized), width, height);
          qCtx.putImageData(nextData, 0, 0);
          const attempt = await canvasToBytes(qCanvas, "image/png");
          finalBlob = attempt.blob;
          finalBytes = attempt.bytes;
          pngQuantized = true;
          if (finalBytes.length <= maxBytes) break;
        }
      }
    }
  } else {
    const blobByQuality = new Map<number, Blob>();
    const result = await binarySearchQuality(
      async (q) => {
        const encoded = await canvasToBytes(renderedCanvas, settings.format, q);
        blobByQuality.set(q, encoded.blob);
        return encoded.bytes;
      },
      minBytes,
      maxBytes
    );
    finalBytes = result.bytes;
    const matchedBlob = blobByQuality.get(result.quality);
    finalBlob =
      matchedBlob && matchedBlob.size === finalBytes.length
        ? matchedBlob
        : new Blob([new Uint8Array(finalBytes)], { type: settings.format });
    qualityUsed = result.quality;
    iterations = result.iterations;
  }

  const parsed = parseImageDimensionsFromBytes(finalBytes);
  const feasibility = buildFeasibilityReport({
    bytes: finalBytes,
    expectedFormat: settings.format,
    expectedWidth: width,
    expectedHeight: height,
    minKb: settings.minKb,
    maxKb: settings.maxKb,
    pngQuantized,
  });

  const url = URL.createObjectURL(finalBlob);

  return {
    blob: finalBlob,
    url,
    bytes: finalBytes,
    byteLength: finalBytes.length,
    kb: Math.round((finalBytes.length / 1024) * 10) / 10,
    width,
    height,
    format: settings.format,
    qualityUsed,
    iterations,
    verifiedFormat: parsed.format,
    verifiedWidth: parsed.width,
    verifiedHeight: parsed.height,
    feasibility,
  };
}
