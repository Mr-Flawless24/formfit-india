import type { EditorMode, EditorSettings, FitMode, OutputFormat, RotationDeg } from "./types";
import { findPresetById, getDefaultSettingsForMode } from "./presets";
import { clamp } from "./image/render";

export const SHARE_PARAM_VERSION = "1";

const VALID_MODES: readonly EditorMode[] = ["photo", "signature", "compress"];
const VALID_FITS: readonly FitMode[] = ["crop", "fit"];
const VALID_ROTATIONS: readonly RotationDeg[] = [0, 90, 180, 270];

function formatToShort(fmt: OutputFormat): string {
  switch (fmt) {
    case "image/webp":
      return "webp";
    case "image/png":
      return "png";
    case "image/jpeg":
    default:
      return "jpeg";
  }
}

function shortToFormat(val: string | null): OutputFormat | null {
  switch (val?.toLowerCase()) {
    case "jpeg":
    case "jpg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    case "png":
      return "image/png";
    default:
      return null;
  }
}

export function isValidHexColor(val: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(val);
}

/**
 * Serializes settings-only parameters (zero image data, zero PII) into a
 * versioned query string for shareable links.
 */
export function encodeShareParams(settings: EditorSettings): string {
  const params = new URLSearchParams();
  params.set("v", SHARE_PARAM_VERSION);
  params.set("m", settings.mode);
  params.set("p", settings.presetId);
  params.set("w", String(Math.round(clamp(settings.width, 16, 4096))));
  params.set("h", String(Math.round(clamp(settings.height, 16, 4096))));
  params.set("fit", settings.fitMode);
  params.set("fmt", formatToShort(settings.format));
  params.set("min", String(Math.round(clamp(settings.minKb, 0, 10000))));
  params.set("max", String(Math.round(clamp(settings.maxKb, 0, 10000))));
  params.set(
    "bg",
    settings.paddingColor === "transparent"
      ? "transparent"
      : isValidHexColor(settings.paddingColor)
      ? settings.paddingColor.toUpperCase()
      : "#FFFFFF"
  );
  params.set("rot", String(VALID_ROTATIONS.includes(settings.rotation) ? settings.rotation : 0));
  params.set("z", String(Math.round(clamp(settings.zoom, 0.5, 4.0) * 100) / 100));
  params.set("px", String(Math.round(clamp(settings.panX, -1, 1) * 100) / 100));
  params.set("py", String(Math.round(clamp(settings.panY, -1, 1) * 100) / 100));
  if (settings.enhanceSignatureInk) {
    params.set("ink", "1");
  }
  return params.toString();
}

export interface ShareDecodeResult {
  hasShareParams: boolean;
  settings: EditorSettings;
  warnings: string[];
}

export function decodeShareParams(
  input: string | URLSearchParams,
  fallbackMode: EditorMode = "photo"
): ShareDecodeResult {
  const params =
    typeof input === "string"
      ? new URLSearchParams(input.startsWith("?") ? input.slice(1) : input)
      : input;

  const warnings: string[] = [];
  const version = params.get("v");

  if (!version) {
    return {
      hasShareParams: false,
      settings: getDefaultSettingsForMode(fallbackMode),
      warnings,
    };
  }

  if (version !== SHARE_PARAM_VERSION) {
    warnings.push(`Unsupported share link version "${version}"; loaded defaults.`);
    return {
      hasShareParams: false,
      settings: getDefaultSettingsForMode(fallbackMode),
      warnings,
    };
  }

  const rawMode = params.get("m") as EditorMode | null;
  const mode: EditorMode =
    rawMode && VALID_MODES.includes(rawMode) ? rawMode : fallbackMode;
  if (rawMode && !VALID_MODES.includes(rawMode)) {
    warnings.push(`Ignored invalid mode "${rawMode}".`);
  }

  const rawPreset = params.get("p");
  const matchedPreset = rawPreset ? findPresetById(rawPreset) : undefined;
  const base = getDefaultSettingsForMode(
    mode,
    matchedPreset && matchedPreset.mode === mode ? matchedPreset.id : undefined
  );
  if (rawPreset && (!matchedPreset || matchedPreset.mode !== mode)) {
    warnings.push(`Unknown preset "${rawPreset}" for mode "${mode}"; using default preset.`);
  }

  const parseIntParam = (key: string, min: number, max: number, current: number): number => {
    const raw = params.get(key);
    if (raw === null) return current;
    const n = Number(raw);
    if (!Number.isFinite(n)) {
      warnings.push(`Invalid numeric param "${key}".`);
      return current;
    }
    return Math.round(clamp(n, min, max));
  };

  const parseFloatParam = (key: string, min: number, max: number, current: number): number => {
    const raw = params.get(key);
    if (raw === null) return current;
    const n = Number(raw);
    if (!Number.isFinite(n)) {
      warnings.push(`Invalid float param "${key}".`);
      return current;
    }
    return Math.round(clamp(n, min, max) * 100) / 100;
  };

  const width = parseIntParam("w", 16, 4096, base.width);
  const height = parseIntParam("h", 16, 4096, base.height);
  let minKb = parseIntParam("min", 0, 10000, base.minKb);
  const maxKb = parseIntParam("max", 0, 10000, base.maxKb);
  if (maxKb > 0 && minKb > maxKb) {
    warnings.push("Clamped min KB to max KB.");
    minKb = maxKb;
  }

  const rawFit = params.get("fit") as FitMode | null;
  const fitMode: FitMode = rawFit && VALID_FITS.includes(rawFit) ? rawFit : base.fitMode;

  const parsedFmt = shortToFormat(params.get("fmt"));
  const format: OutputFormat = parsedFmt ?? base.format;

  const rawBg = params.get("bg");
  let paddingColor = base.paddingColor;
  if (rawBg !== null) {
    if (rawBg === "transparent" || isValidHexColor(rawBg)) {
      paddingColor = rawBg === "transparent" ? "transparent" : rawBg.toUpperCase();
    } else {
      warnings.push("Ignored invalid background color.");
    }
  }

  const rawRot = params.get("rot");
  let rotation: RotationDeg = base.rotation;
  if (rawRot !== null) {
    const n = Number(rawRot) as RotationDeg;
    if (VALID_ROTATIONS.includes(n)) rotation = n;
    else warnings.push("Ignored invalid rotation.");
  }

  const zoom = parseFloatParam("z", 0.5, 4.0, base.zoom);
  const panX = parseFloatParam("px", -1, 1, base.panX);
  const panY = parseFloatParam("py", -1, 1, base.panY);
  const enhanceSignatureInk = params.get("ink") === "1";

  return {
    hasShareParams: true,
    settings: {
      ...base,
      mode,
      width,
      height,
      fitMode,
      format,
      minKb,
      maxKb,
      paddingColor,
      rotation,
      zoom,
      panX,
      panY,
      flattenPreview: mode === "signature" && format === "image/jpeg",
      enhanceSignatureInk,
    },
    warnings,
  };
}
