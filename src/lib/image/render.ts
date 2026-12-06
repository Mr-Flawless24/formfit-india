import type { EditorSettings, FitMode, RotationDeg } from "../types";
import { findPresetById } from "../presets";

export interface RenderGeometryInput {
  srcWidth: number;
  srcHeight: number;
  dstWidth: number;
  dstHeight: number;
  fitMode: FitMode;
  rotation: RotationDeg;
  zoom: number;
  panX: number; // -1 .. 1
  panY: number; // -1 .. 1
}

export interface RenderGeometry {
  dstWidth: number;
  dstHeight: number;
  drawWidth: number;
  drawHeight: number;
  centerX: number;
  centerY: number;
  scale: number;
}

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function computeTargetDimensions(
  sourceWidth: number,
  sourceHeight: number,
  settings: Pick<EditorSettings, "mode" | "presetId" | "width" | "height" | "rotation">
): { width: number; height: number } {
  const safeW = Math.max(16, Math.round(clamp(settings.width, 16, 4096)));
  const safeH = Math.max(16, Math.round(clamp(settings.height, 16, 4096)));

  const preset = findPresetById(settings.presetId);
  const keepAspect = settings.mode === "compress" && preset?.keepAspectRatio;
  if (!keepAspect || sourceWidth <= 0 || sourceHeight <= 0) {
    return { width: safeW, height: safeH };
  }

  const rotated = settings.rotation === 90 || settings.rotation === 270;
  const effW = rotated ? sourceHeight : sourceWidth;
  const effH = rotated ? sourceWidth : sourceHeight;
  const scale = Math.min(1, safeW / effW, safeH / effH);

  return {
    width: Math.max(16, Math.round(effW * scale)),
    height: Math.max(16, Math.round(effH * scale)),
  };
}

export function computeRenderGeometry(input: RenderGeometryInput): RenderGeometry {
  const dstWidth = Math.max(1, Math.round(input.dstWidth));
  const dstHeight = Math.max(1, Math.round(input.dstHeight));
  const rotated = input.rotation === 90 || input.rotation === 270;

  const effSrcW = Math.max(1, rotated ? input.srcHeight : input.srcWidth);
  const effSrcH = Math.max(1, rotated ? input.srcWidth : input.srcHeight);

  const baseScale =
    input.fitMode === "crop"
      ? Math.max(dstWidth / effSrcW, dstHeight / effSrcH)
      : Math.min(dstWidth / effSrcW, dstHeight / effSrcH);

  const zoom = clamp(input.zoom, 0.5, 4.0);
  const scale = baseScale * zoom;

  // Unrotated source dimensions scaled to destination
  const drawWidth = input.srcWidth * scale;
  const drawHeight = input.srcHeight * scale;

  const renderedW = effSrcW * scale;
  const renderedH = effSrcH * scale;

  // Pan range allows moving across overflow plus gentle margin in fit mode
  const maxShiftX = Math.max(dstWidth * 0.45, Math.abs(renderedW - dstWidth) / 2);
  const maxShiftY = Math.max(dstHeight * 0.45, Math.abs(renderedH - dstHeight) / 2);

  const panX = clamp(input.panX, -1, 1);
  const panY = clamp(input.panY, -1, 1);

  return {
    dstWidth,
    dstHeight,
    drawWidth,
    drawHeight,
    centerX: dstWidth / 2 + panX * maxShiftX,
    centerY: dstHeight / 2 + panY * maxShiftY,
    scale,
  };
}

export function resolveBackgroundColor(
  paddingColor: string,
  format: EditorSettings["format"],
  forceFlatten = false
): string | null {
  if (format === "image/jpeg" || forceFlatten) {
    return paddingColor === "transparent" ? "#FFFFFF" : paddingColor;
  }
  return paddingColor === "transparent" ? null : paddingColor;
}

/**
 * Enhances photographed paper signatures: whitens light gray paper noise
 * while deepening dark ink strokes.
 */
export function enhanceSignaturePixels(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 10) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (lum > 188) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else if (lum < 140) {
      const factor = 0.68;
      data[i] = Math.round(r * factor);
      data[i + 1] = Math.round(g * factor);
      data[i + 2] = Math.round(b * factor);
    }
  }
}

export function enhanceImagePixels(data: Uint8ClampedArray): void {
  // Subtle S-curve contrast + vibrancy lift without blowing out white backgrounds
  const contrast = 1.14;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 10) continue;
    const r = clamp((data[i] - 128) * contrast + 131, 0, 255);
    const g = clamp((data[i + 1] - 128) * contrast + 131, 0, 255);
    const b = clamp((data[i + 2] - 128) * contrast + 131, 0, 255);
    const avg = (r + g + b) / 3;
    data[i] = Math.round(clamp(avg + (r - avg) * 1.1, 0, 255));
    data[i + 1] = Math.round(clamp(avg + (g - avg) * 1.1, 0, 255));
    data[i + 2] = Math.round(clamp(avg + (b - avg) * 1.1, 0, 255));
  }
}

export function renderSourceToCanvas(
  source: HTMLCanvasElement,
  settings: EditorSettings,
  options?: { forceFlatten?: boolean }
): HTMLCanvasElement {
  const { width: dstWidth, height: dstHeight } = computeTargetDimensions(
    source.width,
    source.height,
    settings
  );

  const canvas = document.createElement("canvas");
  canvas.width = dstWidth;
  canvas.height = dstHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("2D canvas context unavailable in this browser.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const bg = resolveBackgroundColor(
    settings.paddingColor,
    settings.format,
    options?.forceFlatten ?? false
  );
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, dstWidth, dstHeight);
  } else {
    ctx.clearRect(0, 0, dstWidth, dstHeight);
  }

  const geom = computeRenderGeometry({
    srcWidth: source.width,
    srcHeight: source.height,
    dstWidth,
    dstHeight,
    fitMode: settings.fitMode,
    rotation: settings.rotation,
    zoom: settings.zoom,
    panX: settings.panX,
    panY: settings.panY,
  });

  ctx.save();
  ctx.translate(geom.centerX, geom.centerY);
  ctx.rotate((settings.rotation * Math.PI) / 180);
  ctx.drawImage(
    source,
    -geom.drawWidth / 2,
    -geom.drawHeight / 2,
    geom.drawWidth,
    geom.drawHeight
  );
  ctx.restore();

  if (settings.enhanceSignatureInk) {
    const imgData = ctx.getImageData(0, 0, dstWidth, dstHeight);
    enhanceSignaturePixels(imgData.data);
    ctx.putImageData(imgData, 0, 0);
  } else if (settings.enhanceImage) {
    const imgData = ctx.getImageData(0, 0, dstWidth, dstHeight);
    enhanceImagePixels(imgData.data);
    ctx.putImageData(imgData, 0, 0);
  }

  return canvas;
}
