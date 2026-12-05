import type { FeasibilityReport, OutputFormat } from "../types";
import { parseImageDimensionsFromBytes } from "./validate";

export interface BinarySearchResult {
  bytes: Uint8Array;
  quality: number;
  iterations: number;
  hitTarget: boolean;
}

export type ByteEncodeFn = (quality: number) => Promise<Uint8Array>;

/**
 * Pure binary-search quality solver for lossy formats (JPEG / WebP).
 * Finds the highest quality in [0.05, 0.98] whose output fits <= maxBytes
 * (and >= minBytes when possible).
 */
export async function binarySearchQuality(
  encodeAtQuality: ByteEncodeFn,
  minBytes: number,
  maxBytes: number,
  steps = 10
): Promise<BinarySearchResult> {
  if (maxBytes <= 0) {
    const bytes = await encodeAtQuality(0.92);
    return {
      bytes,
      quality: 0.92,
      iterations: 1,
      hitTarget: bytes.length >= minBytes,
    };
  }

  let iterations = 0;

  // Fast path: check high quality first
  const highQ = 0.96;
  const highBytes = await encodeAtQuality(highQ);
  iterations++;

  if (highBytes.length <= maxBytes) {
    if (highBytes.length >= minBytes) {
      return { bytes: highBytes, quality: highQ, iterations, hitTarget: true };
    }
    // Try max quality 0.99 to see if we can reach minBytes
    const maxBytesTry = await encodeAtQuality(0.99);
    iterations++;
    return {
      bytes: maxBytesTry.length <= maxBytes ? maxBytesTry : highBytes,
      quality: maxBytesTry.length <= maxBytes ? 0.99 : highQ,
      iterations,
      hitTarget:
        (maxBytesTry.length <= maxBytes ? maxBytesTry.length : highBytes.length) >= minBytes,
    };
  }

  let low = 0.05;
  let high = highQ;
  let bestBytes: Uint8Array | null = null;
  let bestQuality = low;

  for (let i = 0; i < steps; i++) {
    const mid = Math.round(((low + high) / 2) * 1000) / 1000;
    const candidate = await encodeAtQuality(mid);
    iterations++;

    if (candidate.length <= maxBytes) {
      bestBytes = candidate;
      bestQuality = mid;
      low = mid;
      // Stop early if comfortably inside [minBytes, maxBytes] and close to ceiling
      if (candidate.length >= minBytes && candidate.length >= maxBytes * 0.94) {
        break;
      }
    } else {
      high = mid;
    }
  }

  if (!bestBytes) {
    const minCandidate = await encodeAtQuality(0.05);
    iterations++;
    return {
      bytes: minCandidate,
      quality: 0.05,
      iterations,
      hitTarget: minCandidate.length <= maxBytes && minCandidate.length >= minBytes,
    };
  }

  return {
    bytes: bestBytes,
    quality: bestQuality,
    iterations,
    hitTarget: bestBytes.length <= maxBytes && bestBytes.length >= minBytes,
  };
}

/**
 * Reduces distinct color levels per RGB channel to shrink lossless PNG size
 * while preserving alpha transparency.
 */
export function quantizeRgbaBuffer(
  src: Uint8ClampedArray,
  levelsPerChannel: number
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  const step = 255 / Math.max(1, levelsPerChannel - 1);
  for (let i = 0; i < src.length; i += 4) {
    out[i] = Math.round(Math.round(src[i] / step) * step);
    out[i + 1] = Math.round(Math.round(src[i + 1] / step) * step);
    out[i + 2] = Math.round(Math.round(src[i + 2] / step) * step);
    out[i + 3] = src[i + 3] > 240 ? 255 : src[i + 3] < 15 ? 0 : Math.round(src[i + 3] / 16) * 16;
  }
  return out;
}

export function buildFeasibilityReport(params: {
  bytes: Uint8Array;
  expectedFormat: OutputFormat;
  expectedWidth: number;
  expectedHeight: number;
  minKb: number;
  maxKb: number;
  pngQuantized?: boolean;
}): FeasibilityReport {
  const { bytes, expectedFormat, expectedWidth, expectedHeight, minKb, maxKb, pngQuantized } =
    params;

  const parsed = parseImageDimensionsFromBytes(bytes);
  const kb = bytes.length / 1024;
  const kbLabel = `${kb.toFixed(1)} KB`;

  if (parsed.format !== expectedFormat) {
    return {
      status: "format_mismatch",
      feasible: false,
      headline: `Browser could not encode ${expectedFormat.replace("image/", "").toUpperCase()}`,
      detail: `Encoded output header was ${parsed.format} instead of ${expectedFormat}.`,
      suggestion: "Switch output format to JPEG or PNG.",
    };
  }

  if (
    parsed.width !== null &&
    parsed.height !== null &&
    (parsed.width !== expectedWidth || parsed.height !== expectedHeight)
  ) {
    return {
      status: "dimension_mismatch",
      feasible: false,
      headline: "Output dimensions mismatch",
      detail: `Expected ${expectedWidth} × ${expectedHeight} px, got ${parsed.width} × ${parsed.height} px.`,
    };
  }

  if (maxKb > 0 && kb > maxKb) {
    if (expectedFormat === "image/png") {
      return {
        status: "png_lossless_exceeds",
        feasible: false,
        headline: `PNG is ${kbLabel} (exceeds ${maxKb} KB limit)`,
        detail: `Lossless PNG at ${expectedWidth} × ${expectedHeight} px cannot compress below ${kbLabel} even after color quantization.`,
        suggestion: "Switch format to JPEG or WebP, or reduce pixel dimensions.",
      };
    }
    return {
      status: "above_max",
      feasible: false,
      headline: `Smallest size is ${kbLabel} (exceeds ${maxKb} KB limit)`,
      detail: `Even at minimum quality (5%), ${expectedWidth} × ${expectedHeight} px holds too much detail to fit under ${maxKb} KB.`,
      suggestion: "Reduce pixel width/height or increase the Max KB allowance.",
    };
  }

  if (minKb > 0 && kb < minKb) {
    return {
      status: "below_min",
      feasible: false,
      headline: `Output is ${kbLabel} (below ${minKb} KB minimum)`,
      detail: `Even at maximum quality, this image at ${expectedWidth} × ${expectedHeight} px contains too little visual detail to reach ${minKb} KB.`,
      suggestion:
        "Use a higher-resolution preset, switch from blank padding to Crop-to-Fill, or check if the portal accepts files slightly under minimum.",
    };
  }

  if (pngQuantized) {
    return {
      status: "png_quantized",
      feasible: true,
      headline: `Verified ${kbLabel} PNG (palette-optimized)`,
      detail: `Verified ${expectedWidth} × ${expectedHeight} px PNG within ${minKb > 0 ? `${minKb}–` : "≤ "}${maxKb} KB.`,
    };
  }

  const rangeText =
    maxKb > 0
      ? minKb > 0
        ? `within ${minKb}–${maxKb} KB`
        : `under ${maxKb} KB`
      : "at high quality";

  return {
    status: "exact",
    feasible: true,
    headline: `Ready: ${expectedWidth} × ${expectedHeight} px • ${kbLabel}`,
    detail: `Verified ${parsed.format.replace("image/", "").toUpperCase()} header, dimensions, and size (${rangeText}).`,
  };
}
