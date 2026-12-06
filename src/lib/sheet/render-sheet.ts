import { binarySearchQuality, buildFeasibilityReport, quantizeRgbaBuffer } from "../image/encode";
import { parseImageDimensionsFromBytes } from "../image/validate";
import type { ProcessedOutput } from "../types";
import type { SheetExportSettings, SheetLayer } from "./workspace";

export function analyzeCanvasTone(canvas: HTMLCanvasElement): {
  darkPixelRatio: number;
  brightPixelRatio: number;
} {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { darkPixelRatio: 0, brightPixelRatio: 0 };

  const w = canvas.width;
  const h = canvas.height;
  const data = ctx.getImageData(0, 0, w, h).data;
  const stepX = Math.max(1, Math.floor(w / 64));
  const stepY = Math.max(1, Math.floor(h / 64));

  let sampled = 0;
  let dark = 0;
  let bright = 0;

  for (let y = 0; y < h; y += stepY) {
    for (let x = 0; x < w; x += stepX) {
      const i = (y * w + x) * 4;
      const a = data[i + 3];
      if (a < 20) continue;
      sampled++;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (lum < 110) dark++;
      else if (lum > 215) bright++;
    }
  }

  if (sampled === 0) return { darkPixelRatio: 0, brightPixelRatio: 0 };
  return {
    darkPixelRatio: dark / sampled,
    brightPixelRatio: bright / sampled,
  };
}

export function drawSheetToCanvas(
  layers: SheetLayer[],
  sourceCanvases: Map<string, HTMLCanvasElement>,
  settings: SheetExportSettings
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = settings.canvasWidth;
  canvas.height = settings.canvasHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas context unavailable.");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (settings.format === "image/jpeg" || settings.backgroundColor !== "transparent") {
    ctx.fillStyle =
      settings.backgroundColor === "transparent" ? "#FFFFFF" : settings.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  for (const layer of layers) {
    const src = sourceCanvases.get(layer.id);
    if (!src) continue;
    ctx.save();
    ctx.translate(layer.x + layer.width / 2, layer.y + layer.height / 2);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    const drawW = layer.rotation === 90 || layer.rotation === 270 ? layer.height : layer.width;
    const drawH = layer.rotation === 90 || layer.rotation === 270 ? layer.width : layer.height;
    ctx.drawImage(src, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  return canvas;
}

async function canvasToBlobBytes(
  canvas: HTMLCanvasElement,
  format: string,
  quality?: number
): Promise<{ blob: Blob; bytes: Uint8Array }> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (!b) reject(new Error(`Failed to encode ${format}.`));
        else resolve(b);
      },
      format,
      quality
    );
  });
  const buf = await blob.arrayBuffer();
  return { blob, bytes: new Uint8Array(buf) };
}

export async function exportSheetOutput(
  layers: SheetLayer[],
  sourceCanvases: Map<string, HTMLCanvasElement>,
  settings: SheetExportSettings
): Promise<ProcessedOutput> {
  const canvas = drawSheetToCanvas(layers, sourceCanvases, settings);
  const maxBytes = Math.max(0, Math.round(settings.maxKb * 1024));

  let finalBlob: Blob;
  let finalBytes: Uint8Array;
  let qualityUsed: number | null = null;
  let iterations = 1;
  let pngQuantized = false;

  if (settings.format === "image/png") {
    const init = await canvasToBlobBytes(canvas, "image/png");
    finalBlob = init.blob;
    finalBytes = init.bytes;

    if (maxBytes > 0 && finalBytes.length > maxBytes) {
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        const base = ctx.getImageData(0, 0, canvas.width, canvas.height);
        for (const levels of [32, 16, 8, 4]) {
          iterations++;
          const qCanvas = document.createElement("canvas");
          qCanvas.width = canvas.width;
          qCanvas.height = canvas.height;
          const qCtx = qCanvas.getContext("2d");
          if (!qCtx) break;
          const quantized = quantizeRgbaBuffer(base.data, levels);
          qCtx.putImageData(
            new ImageData(new Uint8ClampedArray(quantized), canvas.width, canvas.height),
            0,
            0
          );
          const attempt = await canvasToBlobBytes(qCanvas, "image/png");
          finalBlob = attempt.blob;
          finalBytes = attempt.bytes;
          pngQuantized = true;
          if (finalBytes.length <= maxBytes) break;
        }
      }
    }
  } else {
    const blobs = new Map<number, Blob>();
    const res = await binarySearchQuality(
      async (q) => {
        const enc = await canvasToBlobBytes(canvas, settings.format, q);
        blobs.set(q, enc.blob);
        return enc.bytes;
      },
      0,
      maxBytes
    );
    finalBytes = res.bytes;
    const match = blobs.get(res.quality);
    finalBlob =
      match && match.size === finalBytes.length
        ? match
        : new Blob([new Uint8Array(finalBytes)], { type: settings.format });
    qualityUsed = res.quality;
    iterations = res.iterations;
  }

  const parsed = parseImageDimensionsFromBytes(finalBytes);
  const feasibility = buildFeasibilityReport({
    bytes: finalBytes,
    expectedFormat: settings.format,
    expectedWidth: canvas.width,
    expectedHeight: canvas.height,
    minKb: 0,
    maxKb: settings.maxKb,
    pngQuantized,
  });

  return {
    blob: finalBlob,
    url: URL.createObjectURL(finalBlob),
    bytes: finalBytes,
    byteLength: finalBytes.length,
    kb: Math.round((finalBytes.length / 1024) * 10) / 10,
    width: canvas.width,
    height: canvas.height,
    format: settings.format,
    qualityUsed,
    iterations,
    verifiedFormat: parsed.format,
    verifiedWidth: parsed.width,
    verifiedHeight: parsed.height,
    feasibility,
  };
}
