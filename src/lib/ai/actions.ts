import { findPresetById } from "../presets";
import { clamp } from "../image/render";
import { isValidHexColor } from "../share";
import type { EditorMode, EditorSettings, FitMode, OutputFormat, RotationDeg } from "../types";
import { ALLOWED_INTERNAL_ROUTES } from "./knowledge";

export type AgentAction =
  | { type: "set_mode"; mode: EditorMode }
  | { type: "apply_preset"; presetId: string }
  | {
      type: "update_settings";
      patch: Partial<
        Pick<
          EditorSettings,
          | "width"
          | "height"
          | "minKb"
          | "maxKb"
          | "format"
          | "fitMode"
          | "paddingColor"
          | "rotation"
          | "zoom"
          | "panX"
          | "panY"
          | "flattenPreview"
          | "enhanceSignatureInk"
        >
      >;
    }
  | { type: "reset_framing" }
  | { type: "load_sample"; sample: "photo" | "signature" }
  | { type: "toggle_inspect_100"; enabled: boolean }
  | { type: "trigger_download" }
  | { type: "navigate"; path: string };

export interface AgentLink {
  title: string;
  url: string;
}

export interface AgentContextSnapshot {
  route: string;
  hasSourceImage: boolean;
  sourceMeta?: {
    width: number;
    height: number;
    hasTransparency: boolean;
  };
  settings: EditorSettings;
  outputSummary?: {
    width: number;
    height: number;
    kb: number;
    feasible: boolean;
    headline: string;
  };
}

export interface AgentResponse {
  reply: string;
  actions: AgentAction[];
  links?: AgentLink[];
  source: "cloud" | "local";
  model: string;
}

const VALID_MODES = new Set<EditorMode>(["photo", "signature", "compress"]);
const VALID_FITS = new Set<FitMode>(["crop", "fit"]);
const VALID_ROTATIONS = new Set<RotationDeg>([0, 90, 180, 270]);

function normalizeFormat(fmt: unknown): OutputFormat | undefined {
  if (typeof fmt !== "string") return undefined;
  const low = fmt.toLowerCase().trim();
  if (low === "jpeg" || low === "jpg" || low === "image/jpeg") return "image/jpeg";
  if (low === "webp" || low === "image/webp") return "image/webp";
  if (low === "png" || low === "image/png") return "image/png";
  return undefined;
}

function normalizeRoute(path: unknown): string | null {
  if (typeof path !== "string") return null;
  let clean = path.trim();
  if (!clean.startsWith("/")) return null;
  if (clean !== "/" && !clean.endsWith("/")) clean += "/";
  return ALLOWED_INTERNAL_ROUTES.has(clean) ? clean : null;
}

export function sanitizeLinks(rawLinks: unknown): AgentLink[] {
  if (!Array.isArray(rawLinks)) return [];
  const safe: AgentLink[] = [];
  const seen = new Set<string>();

  for (const item of rawLinks) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.url !== "string" || typeof obj.title !== "string") continue;
    const url = obj.url.trim();
    const title = obj.title.trim().slice(0, 90);
    if (!title || seen.has(url)) continue;
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        seen.add(url);
        safe.push({ title, url: parsed.toString() });
      }
    } catch {
      // Ignore invalid URLs
    }
    if (safe.length >= 8) break;
  }

  return safe;
}

export function sanitizeActions(rawActions: unknown): AgentAction[] {
  if (!Array.isArray(rawActions)) return [];
  const safe: AgentAction[] = [];

  for (const item of rawActions) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const type = obj.type;

    if (type === "set_mode" && typeof obj.mode === "string") {
      if (VALID_MODES.has(obj.mode as EditorMode)) {
        safe.push({ type: "set_mode", mode: obj.mode as EditorMode });
      }
      continue;
    }

    if (type === "apply_preset" && typeof obj.presetId === "string") {
      if (findPresetById(obj.presetId)) {
        safe.push({ type: "apply_preset", presetId: obj.presetId });
      }
      continue;
    }

    if (type === "update_settings" && obj.patch && typeof obj.patch === "object") {
      const p = obj.patch as Record<string, unknown>;
      const patch: Extract<AgentAction, { type: "update_settings" }>["patch"] = {};

      if (typeof p.width === "number" && Number.isFinite(p.width)) {
        patch.width = Math.round(clamp(p.width, 16, 4096));
      }
      if (typeof p.height === "number" && Number.isFinite(p.height)) {
        patch.height = Math.round(clamp(p.height, 16, 4096));
      }
      if (typeof p.minKb === "number" && Number.isFinite(p.minKb)) {
        patch.minKb = Math.round(clamp(p.minKb, 0, 10000));
      }
      if (typeof p.maxKb === "number" && Number.isFinite(p.maxKb)) {
        patch.maxKb = Math.round(clamp(p.maxKb, 0, 10000));
      }
      const fmt = normalizeFormat(p.format);
      if (fmt) patch.format = fmt;
      if (typeof p.fitMode === "string" && VALID_FITS.has(p.fitMode as FitMode)) {
        patch.fitMode = p.fitMode as FitMode;
      }
      if (typeof p.paddingColor === "string") {
        if (p.paddingColor === "transparent" || isValidHexColor(p.paddingColor)) {
          patch.paddingColor =
            p.paddingColor === "transparent" ? "transparent" : p.paddingColor.toUpperCase();
        }
      }
      if (typeof p.rotation === "number" && VALID_ROTATIONS.has(p.rotation as RotationDeg)) {
        patch.rotation = p.rotation as RotationDeg;
      }
      if (typeof p.zoom === "number" && Number.isFinite(p.zoom)) {
        patch.zoom = Math.round(clamp(p.zoom, 0.5, 4.0) * 100) / 100;
      }
      if (typeof p.panX === "number" && Number.isFinite(p.panX)) {
        patch.panX = Math.round(clamp(p.panX, -1, 1) * 1000) / 1000;
      }
      if (typeof p.panY === "number" && Number.isFinite(p.panY)) {
        patch.panY = Math.round(clamp(p.panY, -1, 1) * 1000) / 1000;
      }
      if (typeof p.flattenPreview === "boolean") {
        patch.flattenPreview = p.flattenPreview;
      }
      if (typeof p.enhanceSignatureInk === "boolean") {
        patch.enhanceSignatureInk = p.enhanceSignatureInk;
      }

      if (Object.keys(patch).length > 0) {
        safe.push({ type: "update_settings", patch });
      }
      continue;
    }

    if (type === "reset_framing") {
      safe.push({ type: "reset_framing" });
      continue;
    }

    if (type === "load_sample" && (obj.sample === "photo" || obj.sample === "signature")) {
      safe.push({ type: "load_sample", sample: obj.sample });
      continue;
    }

    if (type === "toggle_inspect_100" && typeof obj.enabled === "boolean") {
      safe.push({ type: "toggle_inspect_100", enabled: obj.enabled });
      continue;
    }

    if (type === "trigger_download") {
      safe.push({ type: "trigger_download" });
      continue;
    }

    if (type === "navigate") {
      const route = normalizeRoute(obj.path);
      if (route) safe.push({ type: "navigate", path: route });
    }
  }

  return safe;
}

function extractFirstJsonObject(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return text.slice(start, end + 1);
  }
  return text;
}

export function parseAgentJsonPayload(
  rawText: string,
  source: "cloud" | "local" = "cloud",
  model = "JOB AI",
  fallbackLinks: AgentLink[] = []
): AgentResponse {
  const trimmed = rawText.trim();
  const stripped = extractFirstJsonObject(
    trimmed
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim()
  );

  try {
    const parsed = JSON.parse(stripped) as {
      reply?: unknown;
      actions?: unknown;
      links?: unknown;
    };
    const reply =
      typeof parsed.reply === "string" && parsed.reply.trim()
        ? parsed.reply.trim()
        : "Updated your workspace settings.";
    const actions = sanitizeActions(parsed.actions);
    const parsedLinks = sanitizeLinks(parsed.links);
    const links = parsedLinks.length > 0 ? parsedLinks : sanitizeLinks(fallbackLinks);
    return { reply, actions, links, source, model };
  } catch {
    return {
      reply: trimmed || "Could not parse assistant response.",
      actions: [],
      links: sanitizeLinks(fallbackLinks),
      source,
      model,
    };
  }
}

export function describeAction(action: AgentAction): string {
  switch (action.type) {
    case "set_mode":
      return `Switched mode → ${action.mode}`;
    case "apply_preset": {
      const p = findPresetById(action.presetId);
      return `Preset → ${p ? p.label : action.presetId}`;
    }
    case "update_settings": {
      const keys = Object.keys(action.patch).join(", ");
      return `Updated ${keys}`;
    }
    case "reset_framing":
      return "Reset crop/zoom/rotation";
    case "load_sample":
      return `Loaded sample ${action.sample}`;
    case "toggle_inspect_100":
      return action.enabled ? "Opened 100% Pixel Inspect" : "Exited 100% Pixel Inspect";
    case "trigger_download":
      return "Triggered verified download";
    case "navigate":
      return `Navigated → ${action.path}`;
  }
}
