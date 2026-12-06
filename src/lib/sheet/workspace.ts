import { clamp } from "../image/render";
import type { OutputFormat } from "../types";

export type SheetImageRole = "passport_photo" | "signature" | "document" | "other";

export interface SheetLayer {
  id: string;
  label: string;
  fileName: string;
  role: SheetImageRole;
  detectedReason: string;
  sourceWidth: number;
  sourceHeight: number;
  hasTransparency: boolean;
  x: number; // px on canvas (top-left)
  y: number;
  width: number;
  height: number;
  rotation: 0 | 90 | 180 | 270;
  fitMode?: "contain" | "cover";
  enhance?: boolean;
}

export interface SheetExportSettings {
  canvasWidth: number; // default 1280 (16:9)
  canvasHeight: number; // default 720 (16:9)
  backgroundColor: string;
  format: OutputFormat;
  maxKb: number;
}

export const DEFAULT_SHEET_EXPORT: SheetExportSettings = {
  canvasWidth: 1280,
  canvasHeight: 720,
  backgroundColor: "#FFFFFF",
  format: "image/jpeg",
  maxKb: 200,
};

/**
 * Pure heuristic classifier determining whether an uploaded image is a
 * passport photo, signature, document scan, or generic image so the workspace
 * and AI agent know where to place it automatically.
 */
export function classifySheetImage(params: {
  width: number;
  height: number;
  hasTransparency: boolean;
  fileName?: string;
  darkPixelRatio?: number;
  brightPixelRatio?: number;
}): { role: SheetImageRole; reason: string } {
  const { width, height, hasTransparency, fileName = "", darkPixelRatio, brightPixelRatio } =
    params;
  const lowName = fileName.toLowerCase();
  const aspect = width / Math.max(1, height);

  if (
    lowName.includes("sign") ||
    lowName.includes("sig") ||
    lowName.includes("autograph")
  ) {
    return {
      role: "signature",
      reason: "Filename and proportions indicate a signature strip.",
    };
  }

  if (
    lowName.includes("photo") ||
    lowName.includes("passport") ||
    lowName.includes("portrait") ||
    lowName.includes("face")
  ) {
    return {
      role: "passport_photo",
      reason: "Filename and portrait dimensions indicate a passport photo.",
    };
  }

  // Transparent wide strip is almost always a digital signature
  if (hasTransparency && aspect >= 1.5) {
    return {
      role: "signature",
      reason: "Wide aspect ratio with transparent alpha matches a signature.",
    };
  }

  // High-brightness white paper with sparse dark ink strokes
  if (
    aspect >= 1.75 &&
    brightPixelRatio !== undefined &&
    darkPixelRatio !== undefined &&
    brightPixelRatio > 0.65 &&
    darkPixelRatio > 0.005 &&
    darkPixelRatio < 0.35
  ) {
    return {
      role: "signature",
      reason: "Wide white-paper strip with dark ink strokes matches a signature.",
    };
  }

  if (aspect >= 1.9 && height <= 450) {
    return {
      role: "signature",
      reason: "Wide horizontal strip aspect ratio matches a signature.",
    };
  }

  if (aspect >= 0.62 && aspect <= 1.18) {
    return {
      role: "passport_photo",
      reason: "Portrait/square aspect ratio matches a passport photograph.",
    };
  }

  if (width >= 900 && height >= 700) {
    return {
      role: "document",
      reason: "Large dimensions match a full document or certificate scan.",
    };
  }

  return {
    role: "other",
    reason: "General image classified by pixel aspect ratio.",
  };
}

export function computeInitialLayerPlacement(params: {
  role: SheetImageRole;
  sourceWidth: number;
  sourceHeight: number;
  canvasWidth: number;
  canvasHeight: number;
  existingLayers: SheetLayer[];
}): { x: number; y: number; width: number; height: number } {
  const { role, sourceWidth, sourceHeight, canvasWidth, canvasHeight, existingLayers } = params;
  const aspect = sourceWidth / Math.max(1, sourceHeight);

  if (role === "passport_photo") {
    const h = Math.round(canvasHeight * 0.44); // ~317 px on 720p
    const w = Math.round(clamp(h * aspect, 120, canvasWidth * 0.45));
    return {
      x: Math.round((canvasWidth - w) / 2),
      y: Math.round(canvasHeight * 0.12),
      width: w,
      height: h,
    };
  }

  if (role === "signature") {
    const photoLayer = existingLayers.find((l) => l.role === "passport_photo");
    const w = Math.round(
      photoLayer ? Math.max(photoLayer.width * 1.15, 280) : canvasWidth * 0.28
    );
    const h = Math.round(clamp(w / Math.max(0.4, aspect), 48, canvasHeight * 0.22));
    if (photoLayer) {
      return {
        x: Math.round(
          clamp(
            photoLayer.x + (photoLayer.width - w) / 2,
            16,
            canvasWidth - w - 16
          )
        ),
        y: Math.round(
          clamp(photoLayer.y + photoLayer.height + 24, 16, canvasHeight - h - 16)
        ),
        width: w,
        height: h,
      };
    }
    return {
      x: Math.round((canvasWidth - w) / 2),
      y: Math.round(canvasHeight * 0.64),
      width: w,
      height: h,
    };
  }

  // Document or generic image
  const maxW = canvasWidth * 0.42;
  const maxH = canvasHeight * 0.65;
  const scale = Math.min(maxW / Math.max(1, sourceWidth), maxH / Math.max(1, sourceHeight), 1);
  const w = Math.max(80, Math.round(sourceWidth * scale));
  const h = Math.max(60, Math.round(sourceHeight * scale));
  const offset = (existingLayers.length % 4) * 28;
  return {
    x: Math.round(clamp(80 + offset, 16, canvasWidth - w - 16)),
    y: Math.round(clamp(80 + offset, 16, canvasHeight - h - 16)),
    width: w,
    height: h,
  };
}

export function arrangeSheetLayers(
  layers: SheetLayer[],
  layout: "photo_with_signature_below" | "side_by_side" | "center_all" | "vertical_stack",
  canvasWidth: number,
  canvasHeight: number
): SheetLayer[] {
  if (layers.length === 0) return layers;

  if (layout === "vertical_stack" || layout === "photo_with_signature_below") {
    const primary =
      layers.find((l) => l.role === "passport_photo") ??
      layers.find((l) => l.role !== "signature") ??
      layers[0];
    const secondary =
      layers.find((l) => l.role === "signature" && l.id !== primary.id) ??
      layers.find((l) => l.id !== primary.id);

    if (primary && secondary && layers.length <= 2) {
      const gap = 24;
      const totalH = primary.height + gap + secondary.height;
      // Scale down proportionally if the pair is taller than vertical/horizontal canvas bounds
      const maxUsableH = Math.max(120, canvasHeight - 40);
      const scale = totalH > maxUsableH ? maxUsableH / totalH : 1;
      const pW = Math.max(48, Math.round(primary.width * scale));
      const pH = Math.max(48, Math.round(primary.height * scale));
      const sW = Math.max(48, Math.round(secondary.width * scale));
      const sH = Math.max(32, Math.round(secondary.height * scale));
      const topY = Math.max(16, Math.round((canvasHeight - (pH + gap + sH)) / 2));

      return layers.map((l) => {
        if (l.id === primary.id) {
          return clampLayerToCanvas(
            { ...l, width: pW, height: pH, x: Math.round((canvasWidth - pW) / 2), y: topY },
            canvasWidth,
            canvasHeight
          );
        }
        if (l.id === secondary.id) {
          return clampLayerToCanvas(
            {
              ...l,
              width: sW,
              height: sH,
              x: Math.round((canvasWidth - sW) / 2),
              y: topY + pH + gap,
            },
            canvasWidth,
            canvasHeight
          );
        }
        return l;
      });
    }

    // General multi-layer vertical stack (N layers ordered primary first)
    const ordered = [primary, ...layers.filter((l) => l.id !== primary.id)];
    const gap = 20;
    const rawTotalH =
      ordered.reduce((sum, l) => sum + l.height, 0) + gap * Math.max(0, ordered.length - 1);
    const scale = rawTotalH > canvasHeight - 36 ? (canvasHeight - 36) / Math.max(1, rawTotalH) : 1;
    let cursorY = Math.max(18, Math.round((canvasHeight - rawTotalH * scale) / 2));
    const mapById = new Map<string, SheetLayer>();
    for (const l of ordered) {
      const w = Math.max(48, Math.round(l.width * scale));
      const h = Math.max(32, Math.round(l.height * scale));
      mapById.set(
        l.id,
        clampLayerToCanvas(
          { ...l, width: w, height: h, x: Math.round((canvasWidth - w) / 2), y: cursorY },
          canvasWidth,
          canvasHeight
        )
      );
      cursorY += h + gap;
    }
    return layers.map((l) => mapById.get(l.id) ?? l);
  }

  if (layout === "side_by_side") {
    const gap = 36;
    const totalW =
      layers.reduce((acc, l) => acc + l.width, 0) + gap * Math.max(0, layers.length - 1);
    let cursorX = Math.max(20, Math.round((canvasWidth - totalW) / 2));
    return layers.map((l) => {
      const next = {
        ...l,
        x: Math.min(canvasWidth - l.width - 16, cursorX),
        y: Math.round((canvasHeight - l.height) / 2),
      };
      cursorX += l.width + gap;
      return next;
    });
  }

  // center_all
  return layers.map((l) => ({
    ...l,
    x: Math.round((canvasWidth - l.width) / 2),
    y: Math.round((canvasHeight - l.height) / 2),
  }));
}

export function clampLayerToCanvas(
  layer: SheetLayer,
  canvasWidth: number,
  canvasHeight: number
): SheetLayer {
  const width = Math.round(clamp(layer.width, 24, canvasWidth));
  const height = Math.round(clamp(layer.height, 24, canvasHeight));
  const x = Math.round(clamp(layer.x, 0, Math.max(0, canvasWidth - width)));
  const y = Math.round(clamp(layer.y, 0, Math.max(0, canvasHeight - height)));
  return { ...layer, width, height, x, y };
}

export function resolveSheetTargetLayers(
  layers: SheetLayer[],
  target: string,
  selectedId: string | null
): Set<string> {
  const t = target.trim().toLowerCase();
  if (t === "all") return new Set(layers.map((l) => l.id));
  if (t === "selected") {
    return selectedId ? new Set([selectedId]) : layers[0] ? new Set([layers[0].id]) : new Set();
  }
  if (t === "passport_photo" || t === "photo") {
    return new Set(layers.filter((l) => l.role === "passport_photo").map((l) => l.id));
  }
  if (t === "signature" || t === "sig") {
    return new Set(layers.filter((l) => l.role === "signature").map((l) => l.id));
  }
  if (t === "document") {
    return new Set(layers.filter((l) => l.role === "document").map((l) => l.id));
  }
  if (t === "top" || t === "top_layer" || t === "first" || t === "upper") {
    const sorted = [...layers].sort((a, b) => a.y - b.y);
    return sorted[0] ? new Set([sorted[0].id]) : new Set();
  }
  if (t === "bottom" || t === "bottom_layer" || t === "last" || t === "second" || t === "lower") {
    const sorted = [...layers].sort((a, b) => b.y + b.height - (a.y + a.height));
    return sorted[0] ? new Set([sorted[0].id]) : new Set();
  }
  if (t === "left" || t === "left_layer") {
    const sorted = [...layers].sort((a, b) => a.x - b.x);
    return sorted[0] ? new Set([sorted[0].id]) : new Set();
  }
  if (t === "right" || t === "right_layer") {
    const sorted = [...layers].sort((a, b) => b.x + b.width - (a.x + a.width));
    return sorted[0] ? new Set([sorted[0].id]) : new Set();
  }
  return new Set(layers.filter((l) => l.id === target).map((l) => l.id));
}

export function fitSheetLayerToCanvas(
  layer: SheetLayer,
  canvasWidth: number,
  canvasHeight: number,
  mode: "maximize" | "fill" | "fill_remaining" | "minimize" | "scale_up" | "scale_down" | "aspect_16_9",
  factor?: number,
  otherLayers: SheetLayer[] = []
): SheetLayer {
  const effW = Math.max(1, layer.rotation === 90 || layer.rotation === 270 ? layer.sourceHeight : layer.sourceWidth);
  const effH = Math.max(1, layer.rotation === 90 || layer.rotation === 270 ? layer.sourceWidth : layer.sourceHeight);

  if (mode === "fill_remaining") {
    if (otherLayers.length === 0) {
      const marginScale = Math.min((canvasWidth * 0.96) / effW, (canvasHeight * 0.96) / effH);
      const width = Math.max(48, Math.round(effW * marginScale));
      const height = Math.max(48, Math.round(effH * marginScale));
      return clampLayerToCanvas(
        {
          ...layer,
          width,
          height,
          x: Math.round((canvasWidth - width) / 2),
          y: Math.round((canvasHeight - height) / 2),
          fitMode: "contain",
        },
        canvasWidth,
        canvasHeight
      );
    }

    const otherMinX = Math.min(...otherLayers.map((o) => o.x));
    const otherMinY = Math.min(...otherLayers.map((o) => o.y));
    const otherMaxX = Math.max(...otherLayers.map((o) => o.x + o.width));
    const otherMaxY = Math.max(...otherLayers.map((o) => o.y + o.height));

    const layerCx = layer.x + layer.width / 2;
    const layerCy = layer.y + layer.height / 2;
    const otherCx = (otherMinX + otherMaxX) / 2;
    const otherCy = (otherMinY + otherMaxY) / 2;

    let rx = 0;
    let ry = 0;
    let rw = canvasWidth;
    let rh = canvasHeight;

    const dx = layerCx - otherCx;
    const dy = layerCy - otherCy;
    if (Math.abs(dy) >= Math.abs(dx)) {
      if (dy >= 0) {
        ry = Math.min(canvasHeight - 48, otherMaxY);
        rh = Math.max(48, canvasHeight - ry);
      } else {
        ry = 0;
        rh = Math.max(48, otherMinY);
      }
    } else if (dx >= 0) {
      rx = Math.min(canvasWidth - 48, otherMaxX);
      rw = Math.max(48, canvasWidth - rx);
    } else {
      rx = 0;
      rw = Math.max(48, otherMinX);
    }

    const scale = Math.min(rw / effW, rh / effH);
    const width = Math.max(48, Math.round(effW * scale));
    const height = Math.max(48, Math.round(effH * scale));
    return clampLayerToCanvas(
      {
        ...layer,
        width,
        height,
        x: rx + Math.round((rw - width) / 2),
        y: ry + Math.round((rh - height) / 2),
        fitMode: "contain",
      },
      canvasWidth,
      canvasHeight
    );
  }

  if (mode === "fill" || mode === "aspect_16_9") {
    return clampLayerToCanvas(
      {
        ...layer,
        x: 0,
        y: 0,
        width: canvasWidth,
        height: canvasHeight,
        fitMode: "cover",
      },
      canvasWidth,
      canvasHeight
    );
  }

  if (mode === "maximize") {
    const marginScale = Math.min((canvasWidth * 0.92) / effW, (canvasHeight * 0.92) / effH);
    const width = Math.max(48, Math.round(effW * marginScale));
    const height = Math.max(48, Math.round(effH * marginScale));
    return clampLayerToCanvas(
      {
        ...layer,
        width,
        height,
        x: Math.round((canvasWidth - width) / 2),
        y: Math.round((canvasHeight - height) / 2),
        fitMode: "contain",
      },
      canvasWidth,
      canvasHeight
    );
  }

  if (mode === "minimize") {
    const miniScale = Math.min((canvasWidth * 0.3) / effW, (canvasHeight * 0.3) / effH);
    const width = Math.max(48, Math.round(effW * miniScale));
    const height = Math.max(36, Math.round(effH * miniScale));
    return clampLayerToCanvas(
      {
        ...layer,
        width,
        height,
        x: Math.round((canvasWidth - width) / 2),
        y: Math.round((canvasHeight - height) / 2),
        fitMode: "contain",
      },
      canvasWidth,
      canvasHeight
    );
  }

  const mult = clamp(
    factor ?? (mode === "scale_up" ? 1.35 : 0.7),
    0.25,
    3.0
  );
  const nextW = Math.round(clamp(layer.width * mult, 40, canvasWidth));
  const nextH = Math.round(clamp(layer.height * mult, 32, canvasHeight));
  const cx = layer.x + layer.width / 2;
  const cy = layer.y + layer.height / 2;
  return clampLayerToCanvas(
    {
      ...layer,
      width: nextW,
      height: nextH,
      x: Math.round(cx - nextW / 2),
      y: Math.round(cy - nextH / 2),
    },
    canvasWidth,
    canvasHeight
  );
}

export function stepWorkspaceResolution(
  currentW: number,
  currentH: number,
  direction: "increase" | "decrease"
): { canvasWidth: number; canvasHeight: number } {
  const isVertical = currentH > currentW;
  const ladder = isVertical
    ? [
        [360, 640],
        [540, 960],
        [720, 1280],
        [1080, 1920],
        [1440, 2560],
      ]
    : [
        [640, 360],
        [960, 540],
        [1280, 720],
        [1920, 1080],
        [2560, 1440],
      ];

  let nearestIdx = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < ladder.length; i++) {
    const diff = Math.abs(ladder[i][0] - currentW) + Math.abs(ladder[i][1] - currentH);
    if (diff < bestDiff) {
      bestDiff = diff;
      nearestIdx = i;
    }
  }

  const nextIdx =
    direction === "increase"
      ? Math.min(ladder.length - 1, nearestIdx + 1)
      : Math.max(0, nearestIdx - 1);
  return {
    canvasWidth: ladder[nextIdx][0],
    canvasHeight: ladder[nextIdx][1],
  };
}
