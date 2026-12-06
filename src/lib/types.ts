export type EditorMode = "photo" | "signature" | "compress";

export type FitMode = "crop" | "fit";

export type OutputFormat = "image/jpeg" | "image/webp" | "image/png";

export type RotationDeg = 0 | 90 | 180 | 270;

export type ExifOrientation = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type DetectedImageFormat =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "image/bmp"
  | "unknown";

export interface Preset {
  id: string;
  mode: EditorMode;
  label: string;
  subtitle: string;
  width: number;
  height: number;
  minKb: number;
  maxKb: number;
  format: OutputFormat;
  fitMode: FitMode;
  paddingColor: string;
  keepAspectRatio?: boolean;
  note: string;
}

export interface EditorSettings {
  mode: EditorMode;
  presetId: string;
  width: number;
  height: number;
  fitMode: FitMode;
  format: OutputFormat;
  minKb: number;
  maxKb: number;
  paddingColor: string; // Hex "#FFFFFF" or "transparent"
  rotation: RotationDeg;
  zoom: number; // 0.5 .. 4.0
  panX: number; // -1 .. 1
  panY: number; // -1 .. 1
  flattenPreview: boolean;
  enhanceSignatureInk: boolean;
  enhanceImage?: boolean;
}

export interface ValidationOk {
  ok: true;
  detectedFormat: Exclude<DetectedImageFormat, "unknown">;
  byteLength: number;
  warning?: string;
}

export interface ValidationError {
  ok: false;
  code:
    | "EMPTY_FILE"
    | "TOO_LARGE"
    | "UNSUPPORTED_MAGIC"
    | "CORRUPT_HEADER";
  message: string;
}

export type ValidationResult = ValidationOk | ValidationError;

export type FeasibilityStatus =
  | "exact"
  | "below_min"
  | "above_max"
  | "png_quantized"
  | "png_lossless_exceeds"
  | "format_mismatch"
  | "dimension_mismatch";

export interface FeasibilityReport {
  status: FeasibilityStatus;
  feasible: boolean;
  headline: string;
  detail: string;
  suggestion?: string;
}

export interface DecodedImageMeta {
  naturalWidth: number;
  naturalHeight: number;
  orientedWidth: number;
  orientedHeight: number;
  exifOrientation: ExifOrientation;
  detectedFormat: Exclude<DetectedImageFormat, "unknown">;
  hasTransparency: boolean;
  fileName: string;
  sourceBytes: number;
}

export interface ProcessedOutput {
  blob: Blob;
  url: string;
  bytes: Uint8Array;
  byteLength: number;
  kb: number;
  width: number;
  height: number;
  format: OutputFormat;
  qualityUsed: number | null;
  iterations: number;
  verifiedFormat: DetectedImageFormat;
  verifiedWidth: number | null;
  verifiedHeight: number | null;
  feasibility: FeasibilityReport;
}
