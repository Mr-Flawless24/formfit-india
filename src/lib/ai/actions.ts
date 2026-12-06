import { findPresetById } from "../presets";
import { clamp } from "../image/render";
import { isValidHexColor } from "../share";
import type { SheetImageRole, SheetLayer } from "../sheet/workspace";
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
          | "enhanceImage"
        >
      >;
    }
  | { type: "reset_framing" }
  | { type: "load_sample"; sample: "photo" | "signature" }
  | { type: "load_uploaded" }
  | { type: "toggle_inspect_100"; enabled: boolean }
  | { type: "trigger_download" }
  | { type: "navigate"; path: string }
  | {
      type: "sheet_add_sample";
      kind: "photo" | "signature" | "both";
      layout?: "photo_with_signature_below" | "side_by_side" | "vertical_stack";
    }
  | {
      type: "sheet_add_uploaded";
      layout?: "photo_with_signature_below" | "side_by_side" | "vertical_stack";
    }
  | {
      type: "sheet_update_layer";
      target: string;
      patch: {
        x?: number;
        y?: number;
        width?: number;
        height?: number;
        rotation?: RotationDeg;
        role?: SheetImageRole;
        label?: string;
        fitMode?: "contain" | "cover";
        enhance?: boolean;
      };
    }
  | {
      type: "sheet_fit_layer";
      target: string;
      mode: "maximize" | "fill" | "fill_remaining" | "minimize" | "scale_up" | "scale_down" | "aspect_16_9";
      factor?: number;
    }
  | { type: "sheet_undo" }
  | {
      type: "sheet_enhance";
      target: string;
      enhance: boolean;
    }
  | {
      type: "sheet_arrange";
      layout: "photo_with_signature_below" | "side_by_side" | "center_all" | "vertical_stack";
    }
  | { type: "sheet_remove_layer"; target: string }
  | {
      type: "sheet_export_settings";
      patch: {
        canvasWidth?: number;
        canvasHeight?: number;
        scale?: "increase" | "decrease";
        backgroundColor?: string;
        format?: OutputFormat;
        maxKb?: number;
      };
    }
  | { type: "sheet_download" };

export interface AgentLink {
  title: string;
  url: string;
}

export interface SheetContextSnapshot {
  canvasWidth: number;
  canvasHeight: number;
  backgroundColor: string;
  format: OutputFormat;
  maxKb: number;
  selectedLayerId: string | null;
  layers: Array<
    Pick<
      SheetLayer,
      | "id"
      | "label"
      | "fileName"
      | "role"
      | "detectedReason"
      | "x"
      | "y"
      | "width"
      | "height"
      | "rotation"
    >
  >;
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
  sheetWorkspace?: SheetContextSnapshot;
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
const VALID_ROLES = new Set<SheetImageRole>([
  "passport_photo",
  "signature",
  "document",
  "other",
]);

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
      if (typeof p.enhanceImage === "boolean") {
        patch.enhanceImage = p.enhanceImage;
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

    if (type === "load_uploaded") {
      safe.push({ type: "load_uploaded" });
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
      continue;
    }

    if (
      type === "sheet_add_sample" &&
      (obj.kind === "photo" || obj.kind === "signature" || obj.kind === "both")
    ) {
      const layout =
        obj.layout === "photo_with_signature_below" ||
        obj.layout === "side_by_side" ||
        obj.layout === "vertical_stack"
          ? obj.layout
          : undefined;
      safe.push({ type: "sheet_add_sample", kind: obj.kind, layout });
      continue;
    }

    if (type === "sheet_add_uploaded") {
      const layout =
        obj.layout === "photo_with_signature_below" ||
        obj.layout === "side_by_side" ||
        obj.layout === "vertical_stack"
          ? obj.layout
          : "photo_with_signature_below";
      safe.push({ type: "sheet_add_uploaded", layout });
      continue;
    }

    if (
      type === "sheet_update_layer" &&
      typeof obj.target === "string" &&
      obj.patch &&
      typeof obj.patch === "object"
    ) {
      const p = obj.patch as Record<string, unknown>;
      const patch: Extract<AgentAction, { type: "sheet_update_layer" }>["patch"] = {};
      if (typeof p.x === "number" && Number.isFinite(p.x)) {
        patch.x = Math.round(clamp(p.x, 0, 3840));
      }
      if (typeof p.y === "number" && Number.isFinite(p.y)) {
        patch.y = Math.round(clamp(p.y, 0, 2160));
      }
      if (typeof p.width === "number" && Number.isFinite(p.width)) {
        patch.width = Math.round(clamp(p.width, 24, 3840));
      }
      if (typeof p.height === "number" && Number.isFinite(p.height)) {
        patch.height = Math.round(clamp(p.height, 24, 2160));
      }
      if (typeof p.rotation === "number" && VALID_ROTATIONS.has(p.rotation as RotationDeg)) {
        patch.rotation = p.rotation as RotationDeg;
      }
      if (typeof p.role === "string" && VALID_ROLES.has(p.role as SheetImageRole)) {
        patch.role = p.role as SheetImageRole;
      }
      if (typeof p.label === "string" && p.label.trim()) {
        patch.label = p.label.trim().slice(0, 60);
      }
      if (p.fitMode === "contain" || p.fitMode === "cover") {
        patch.fitMode = p.fitMode;
      }
      if (typeof p.enhance === "boolean") {
        patch.enhance = p.enhance;
      }
      if (Object.keys(patch).length > 0) {
        safe.push({
          type: "sheet_update_layer",
          target: obj.target.trim().slice(0, 60),
          patch,
        });
      }
      continue;
    }

    if (
      type === "sheet_fit_layer" &&
      typeof obj.target === "string" &&
      (obj.mode === "maximize" ||
        obj.mode === "fill" ||
        obj.mode === "fill_remaining" ||
        obj.mode === "minimize" ||
        obj.mode === "scale_up" ||
        obj.mode === "scale_down" ||
        obj.mode === "aspect_16_9")
    ) {
      safe.push({
        type: "sheet_fit_layer",
        target: obj.target.trim().slice(0, 60),
        mode: obj.mode,
        factor:
          typeof obj.factor === "number" && Number.isFinite(obj.factor)
            ? clamp(obj.factor, 0.25, 3.0)
            : undefined,
      });
      continue;
    }

    if (type === "sheet_undo") {
      safe.push({ type: "sheet_undo" });
      continue;
    }

    if (type === "sheet_enhance" && typeof obj.target === "string") {
      safe.push({
        type: "sheet_enhance",
        target: obj.target.trim().slice(0, 60),
        enhance: typeof obj.enhance === "boolean" ? obj.enhance : true,
      });
      continue;
    }

    if (
      type === "sheet_arrange" &&
      (obj.layout === "photo_with_signature_below" ||
        obj.layout === "side_by_side" ||
        obj.layout === "center_all" ||
        obj.layout === "vertical_stack")
    ) {
      safe.push({ type: "sheet_arrange", layout: obj.layout });
      continue;
    }

    if (type === "sheet_remove_layer" && typeof obj.target === "string") {
      safe.push({ type: "sheet_remove_layer", target: obj.target.trim().slice(0, 60) });
      continue;
    }

    if (type === "sheet_export_settings" && obj.patch && typeof obj.patch === "object") {
      const p = obj.patch as Record<string, unknown>;
      const patch: Extract<AgentAction, { type: "sheet_export_settings" }>["patch"] = {};
      if (typeof p.canvasWidth === "number" && Number.isFinite(p.canvasWidth)) {
        patch.canvasWidth = Math.round(clamp(p.canvasWidth, 320, 3840));
      }
      if (typeof p.canvasHeight === "number" && Number.isFinite(p.canvasHeight)) {
        patch.canvasHeight = Math.round(clamp(p.canvasHeight, 320, 2560));
      }
      if (p.scale === "increase" || p.scale === "decrease") {
        patch.scale = p.scale;
      }
      if (typeof p.maxKb === "number" && Number.isFinite(p.maxKb)) {
        patch.maxKb = Math.round(clamp(p.maxKb, 0, 10000));
      }
      const fmt = normalizeFormat(p.format);
      if (fmt) patch.format = fmt;
      if (typeof p.backgroundColor === "string") {
        if (p.backgroundColor === "transparent" || isValidHexColor(p.backgroundColor)) {
          patch.backgroundColor =
            p.backgroundColor === "transparent"
              ? "transparent"
              : p.backgroundColor.toUpperCase();
        }
      }
      if (Object.keys(patch).length > 0) {
        safe.push({ type: "sheet_export_settings", patch });
      }
      continue;
    }

    if (type === "sheet_download") {
      safe.push({ type: "sheet_download" });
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

function tryExtractPartialReply(text: string): string | null {
  const m = text.match(/"reply"\s*:\s*"((?:\\.|[^"\\])*)"/);
  if (!m) return null;
  try {
    const decoded = JSON.parse(`"${m[1]}"`) as string;
    return decoded.trim() || null;
  } catch {
    return m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"').trim() || null;
  }
}

function tryExtractPartialActions(text: string): AgentAction[] {
  const m = text.match(/"actions"\s*:\s*(\[[\s\S]*?\])/);
  if (!m) return [];
  try {
    return sanitizeActions(JSON.parse(m[1]));
  } catch {
    return [];
  }
}

function dedupeLinks(primary: AgentLink[], secondary: AgentLink[]): AgentLink[] {
  const out: AgentLink[] = [];
  const seen = new Set<string>();
  for (const item of [...primary, ...secondary]) {
    const key = item.url.replace(/\/+$/, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= 6) break;
  }
  return out;
}

/** Redacts accidental upstream model/provider names from visible assistant replies. */
export function stripModelBrandNames(text: string): string {
  return text.replace(
    /\b(?:deepseek(?:\s*v[\d.]+(?:\s*flash)?(?:-free)?)?|nemotron(?:\s*[\d.]+(?:\s*bolt)?)?|nvidia|sandbase|100milionseek|openai|chatgpt|anthropic|gemini|claude(?!\s+fable\s*5\.2))\b/gi,
    "claude fable5.2"
  );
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
        ? stripModelBrandNames(parsed.reply.trim())
        : "Updated your workspace settings.";
    const actions = sanitizeActions(parsed.actions);
    const parsedLinks = sanitizeLinks(parsed.links);
    const links = dedupeLinks(parsedLinks, sanitizeLinks(fallbackLinks));
    return { reply, actions, links, source, model };
  } catch {
    const recoveredReply = tryExtractPartialReply(trimmed);
    const recoveredActions = tryExtractPartialActions(trimmed);
    return {
      reply: stripModelBrandNames(
        recoveredReply ||
          trimmed ||
          "Could not parse assistant response."
      ),
      actions: recoveredActions,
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
    case "load_uploaded":
      return "Loaded uploaded image into editor";
    case "toggle_inspect_100":
      return action.enabled ? "Opened 100% Pixel Inspect" : "Exited 100% Pixel Inspect";
    case "trigger_download":
      return "Triggered verified download";
    case "navigate":
      return `Navigated → ${action.path}`;
    case "sheet_add_sample":
      return `Added ${action.kind} to workspace`;
    case "sheet_add_uploaded":
      return "Added uploaded images to canvas";
    case "sheet_update_layer":
      return `Updated ${action.target} (${Object.keys(action.patch).join(", ")})`;
    case "sheet_fit_layer":
      return `${action.mode === "minimize" ? "Minimized" : action.mode === "fill" ? "Filled canvas with" : action.mode === "fill_remaining" ? "Filled remaining space with" : action.mode === "maximize" ? "Maximized" : "Resized"} ${action.target}`;
    case "sheet_undo":
      return "Reverted previous workspace change";
    case "sheet_enhance":
      return `${action.enhance ? "Enhanced" : "Reset clarity on"} ${action.target}`;
    case "sheet_arrange":
      return `Arranged canvas (${action.layout})`;
    case "sheet_remove_layer":
      return `Removed ${action.target}`;
    case "sheet_export_settings":
      return `Updated workspace (${Object.keys(action.patch).join(", ")})`;
    case "sheet_download":
      return "Downloaded workspace image";
  }
}
