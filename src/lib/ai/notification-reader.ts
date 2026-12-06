import { clamp } from "../image/render";
import type { OutputFormat } from "../types";
import type { AgentAction, AgentLink } from "./actions";

export interface NotificationAttachment {
  id: string;
  fileName: string;
  kind: "image" | "pdf";
  dataUrl?: string;
  extractedText?: string;
  width?: number;
  height?: number;
  rawFile?: File;
}

function unescapePdfLiteral(str: string): string {
  return str
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\");
}

function extractTextOperators(content: string): string {
  const chunks: string[] = [];
  // Match simple `(text) Tj` / `(text) '` / `[ (text) -12 (more) ] TJ`
  const tjMatches = content.match(/\((?:\\.|[^\\()])*\)\s*(?:Tj|')/g) || [];
  for (const m of tjMatches) {
    const inner = m.replace(/\)\s*(?:Tj|')$/, "").slice(1);
    const decoded = unescapePdfLiteral(inner).trim();
    if (decoded) chunks.push(decoded);
  }

  const arrMatches = content.match(/\[(?:[\s\S]*?)\]\s*TJ/g) || [];
  for (const block of arrMatches) {
    const innerStrings = block.match(/\((?:\\.|[^\\()])*\)/g) || [];
    const line = innerStrings
      .map((s) => unescapePdfLiteral(s.slice(1, -1)))
      .join("")
      .trim();
    if (line) chunks.push(line);
  }

  return chunks.join(" ").replace(/\s+/g, " ").trim();
}

async function inflateDeflateBytes(compressed: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === "undefined") return null;
  for (const format of ["deflate", "deflate-raw"] as const) {
    try {
      const ds = new DecompressionStream(format);
      const stream = new Blob([new Uint8Array(compressed)]).stream().pipeThrough(ds);
      const ab = await new Response(stream).arrayBuffer();
      return new Uint8Array(ab);
    } catch {
      // Try next zlib framing
    }
  }
  return null;
}

/**
 * Lightweight zero-dependency PDF text extractor supporting uncompressed
 * content streams and FlateDecode streams in modern browsers & Node 18+.
 */
export async function extractTextFromPdfBytes(bytes: Uint8Array): Promise<string> {
  const latin1 = new TextDecoder("latin1").decode(bytes);
  const collected: string[] = [];

  // Extract from raw text blocks directly first
  const rawOps = extractTextOperators(latin1);
  if (rawOps.length > 10) collected.push(rawOps);

  // Locate stream ... endstream blocks for FlateDecode decompression
  let pos = 0;
  let inspected = 0;
  while (pos < latin1.length && inspected < 28) {
    const sIdx = latin1.indexOf("stream", pos);
    if (sIdx === -1) break;
    let dataStart = sIdx + 6;
    if (latin1[dataStart] === "\r" && latin1[dataStart + 1] === "\n") dataStart += 2;
    else if (latin1[dataStart] === "\n" || latin1[dataStart] === "\r") dataStart += 1;

    const eIdx = latin1.indexOf("endstream", dataStart);
    if (eIdx === -1) break;
    pos = eIdx + 9;
    inspected++;

    let dataEnd = eIdx;
    while (dataEnd > dataStart && (latin1[dataEnd - 1] === "\n" || latin1[dataEnd - 1] === "\r")) {
      dataEnd--;
    }
    const streamSlice = bytes.slice(dataStart, dataEnd);
    const headerWindow = latin1.slice(Math.max(0, sIdx - 180), sIdx);
    if (headerWindow.includes("/FlateDecode") && streamSlice.length > 8 && streamSlice.length < 2_000_000) {
      const inflated = await inflateDeflateBytes(streamSlice);
      if (inflated) {
        const text = new TextDecoder("latin1").decode(inflated);
        const extracted = extractTextOperators(text);
        if (extracted) collected.push(extracted);
      }
    }
  }

  return collected
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 6000);
}

function extractFirstEmbeddedJpeg(bytes: Uint8Array): Uint8Array | null {
  for (let i = 0; i < bytes.length - 4; i++) {
    if (bytes[i] === 0xff && bytes[i + 1] === 0xd8 && bytes[i + 2] === 0xff) {
      for (let j = i + 4; j < bytes.length - 1; j++) {
        if (bytes[j] === 0xff && bytes[j + 1] === 0xd9) {
          const slice = bytes.slice(i, j + 2);
          if (slice.length >= 2048 && slice.length <= 2_500_000) return slice;
          break;
        }
      }
    }
  }
  return null;
}

function downscaleCanvasToJpeg(
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  maxSide: number,
  quality: number
): { dataUrl: string; width: number; height: number } | null {
  const scale = Math.min(1, maxSide / Math.max(1, srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  return {
    dataUrl: canvas.toDataURL("image/jpeg", quality),
    width: srcW,
    height: srcH,
  };
}

/** Captures an active editor/workspace HTMLCanvasElement as a compact vision snapshot. */
export function canvasToSnapshotAttachment(
  canvas: HTMLCanvasElement,
  fileName: string,
  id: string,
  maxSide = 768
): NotificationAttachment | null {
  try {
    if (canvas.width <= 0 || canvas.height <= 0) return null;
    const encoded = downscaleCanvasToJpeg(canvas, canvas.width, canvas.height, maxSide, 0.78);
    if (!encoded || encoded.dataUrl.length > 650_000) return null;
    return {
      id,
      fileName,
      kind: "image",
      dataUrl: encoded.dataUrl,
      width: encoded.width,
      height: encoded.height,
    };
  } catch {
    return null;
  }
}

async function resizeBlobToJpegDataUrl(
  blob: Blob,
  maxSide = 960
): Promise<{ dataUrl: string; width: number; height: number }> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image preview."));
      el.src = url;
    });
    const encoded = downscaleCanvasToJpeg(img, img.naturalWidth, img.naturalHeight, maxSide, 0.84);
    if (!encoded) throw new Error("Canvas context unavailable.");
    return encoded;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepareNotificationAttachment(file: File): Promise<NotificationAttachment> {
  const id = `att-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (isPdf) {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const extractedText = await extractTextFromPdfBytes(bytes);
    let dataUrl: string | undefined;

    // For image-only scanned PDFs, extract embedded JPEG preview so Vision OCR still works
    if (extractedText.length < 40) {
      const jpegBytes = extractFirstEmbeddedJpeg(bytes);
      if (jpegBytes) {
        try {
          const rendered = await resizeBlobToJpegDataUrl(
            new Blob([new Uint8Array(jpegBytes)], { type: "image/jpeg" })
          );
          dataUrl = rendered.dataUrl;
        } catch {
          // Optional preview extraction best-effort
        }
      }
    }

    return {
      id,
      fileName: file.name,
      kind: "pdf",
      dataUrl,
      extractedText,
      rawFile: file,
    };
  }

  const rendered = await resizeBlobToJpegDataUrl(file);
  return {
    id,
    fileName: file.name || "uploaded-image.png",
    kind: "image",
    dataUrl: rendered.dataUrl,
    width: rendered.width,
    height: rendered.height,
    rawFile: file,
  };
}

export function analyzeNotificationRulesText(params: {
  text: string;
  fileName?: string;
  hasSourceImage: boolean;
  isSheetContext: boolean;
  sheetLayerCount?: number;
}): {
  reply: string;
  actions: AgentAction[];
  links: AgentLink[];
} {
  const combined = `${params.fileName || ""}\n${params.text}`.trim();
  const low = combined.toLowerCase();

  // Identify target type from notification rules
  const isSignatureDoc =
    /\bsignature\b/.test(low) && !/\bphotograph\b|\bpassport photo\b/.test(low);
  const isThumbDoc = /\b(left thumb|thumb impression)\b/.test(low) && !/\bphotograph\b/.test(low);

  // Extract pixel dimensions (e.g., 200x230, 200 × 230 px, width 240 height 240)
  let width: number | undefined;
  let height: number | undefined;

  const photoPxMatch = low.match(
    /(?:photo(?:graph)?[^0-9]{0,40})?(\d{2,4})\s*(?:px)?\s*[x×*]\s*(\d{2,4})\s*(?:px|pixels?)?/
  );
  if (photoPxMatch) {
    width = Math.round(clamp(Number(photoPxMatch[1]), 16, 4096));
    height = Math.round(clamp(Number(photoPxMatch[2]), 16, 4096));
  } else {
    // Fallback cm to px at 200 DPI (e.g., 3.5 cm x 4.5 cm -> 276x354 px)
    const cmMatch = low.match(/(\d+(?:\.\d+)?)\s*cm\s*[x×*]\s*(\d+(?:\.\d+)?)\s*cm/);
    if (cmMatch) {
      width = Math.round(clamp((Number(cmMatch[1]) / 2.54) * 200, 60, 2400));
      height = Math.round(clamp((Number(cmMatch[2]) / 2.54) * 200, 60, 2400));
    }
  }

  // Extract Min–Max KB range (e.g., 20 kb to 50 kb, 20-50kb, between 10 kb and 20 kb, max/under 100 kb)
  let minKb: number | undefined;
  let maxKb: number | undefined;
  const rangeMatch = low.match(
    /(\d{1,4})\s*(?:kb)?\s*(?:-|to|and|–)\s*(\d{1,4})\s*kb\b/
  );
  if (rangeMatch) {
    const a = Number(rangeMatch[1]);
    const b = Number(rangeMatch[2]);
    minKb = Math.min(a, b);
    maxKb = Math.max(a, b);
  } else {
    const maxOnly = low.match(/(?:under|below|max(?:imum)?|up\s*to|less than|<=|not exceeding)\s*(\d{1,4})\s*kb\b/);
    if (maxOnly) {
      maxKb = Number(maxOnly[1]);
      minKb = 0;
    }
  }

  // Extract output format
  let format: OutputFormat | undefined;
  if (/\b(jpeg|jpg)\b/.test(low)) format = "image/jpeg";
  else if (/\bpng\b/.test(low)) format = "image/png";
  else if (/\bwebp\b/.test(low)) format = "image/webp";

  // Extract background rule
  let paddingColor: string | undefined;
  if (/\bwhite background|plain white|off-white\b/.test(low)) {
    paddingColor = "#FFFFFF";
  } else if (/\blight gray|grey background\b/.test(low)) {
    paddingColor = "#E2E8F0";
  }

  // Known portal quick link hints
  const links: AgentLink[] = [];
  if (low.includes("ssc")) links.push({ title: "SSC Official Portal", url: "https://ssc.gov.in/" });
  if (low.includes("upsc")) links.push({ title: "UPSC Official Portal", url: "https://upsc.gov.in/" });
  if (low.includes("ibps") || low.includes("sbi")) {
    links.push({ title: "IBPS Official Portal", url: "https://www.ibps.in/" });
  }
  if (low.includes("rrb") || low.includes("railway")) {
    links.push({ title: "RRB Official Portal", url: "https://www.rrbapply.gov.in/" });
  }
  if (low.includes("drdo")) links.push({ title: "DRDO Recruitment", url: "https://www.drdo.gov.in/" });
  if (low.includes("gate")) links.push({ title: "GATE Official Portal", url: "https://gate2026.iitg.ac.in/" });

  // Build executable workspace actions
  const actions: AgentAction[] = [];
  const bullets: string[] = [];

  if (params.isSheetContext) {
    if (width && height) {
      actions.push({
        type: "sheet_update_layer",
        target: isSignatureDoc ? "signature" : "passport_photo",
        patch: { width, height },
      });
      bullets.push(`• Dimensions detected: ${width} × ${height} px (applied to ${isSignatureDoc ? "Signature" : "Passport Photo"} layer).`);
    }
    const expPatch: { maxKb?: number; format?: OutputFormat; backgroundColor?: string } = {};
    if (maxKb !== undefined) expPatch.maxKb = maxKb;
    if (format) expPatch.format = format;
    if (paddingColor) expPatch.backgroundColor = paddingColor;
    if (Object.keys(expPatch).length > 0) {
      actions.push({ type: "sheet_export_settings", patch: expPatch });
    }
    if (maxKb !== undefined || format) {
      bullets.push(
        `• File rule: ${minKb !== undefined && minKb > 0 ? `${minKb}–` : "up to "}${maxKb ?? 200} KB, ${(format || "image/jpeg").replace("image/", "").toUpperCase()}.`
      );
    }
    if ((params.sheetLayerCount ?? 0) > 0 && actions.length > 0) {
      actions.push({ type: "sheet_download" });
      bullets.push("• Edited your 16:9 workspace and started download automatically.");
    }
  } else {
    if (isThumbDoc) {
      actions.push({ type: "apply_preset", presetId: "sig-banking-thumb" });
      bullets.push("• Document Type: Left Thumb Impression (configured 240 × 240 px mode).");
    } else if (isSignatureDoc) {
      actions.push({ type: "set_mode", mode: "signature" });
      bullets.push("• Document Type: Signature (switched to Signature Resizer + ink cleanup).");
    } else if (width || height || maxKb !== undefined) {
      actions.push({ type: "set_mode", mode: "photo" });
    }

    const patch: Record<string, unknown> = {};
    if (width) patch.width = width;
    if (height) patch.height = height;
    if (minKb !== undefined) patch.minKb = minKb;
    if (maxKb !== undefined) patch.maxKb = maxKb;
    if (format) patch.format = format;
    if (paddingColor) patch.paddingColor = paddingColor;
    if (Object.keys(patch).length > 0) {
      actions.push({ type: "update_settings", patch });
    }

    if (width && height) bullets.push(`• Exact Pixel Rule: ${width} × ${height} px.`);
    if (minKb !== undefined || maxKb !== undefined) {
      bullets.push(`• File Size Limit: ${minKb ?? 0}–${maxKb ?? 50} KB.`);
    }
    if (format) bullets.push(`• Required Format: ${format.replace("image/", "").toUpperCase()}.`);
    if (/\bwhite background|plain white\b/.test(low)) {
      bullets.push("• Regulation: Plain light/white background, front-facing, no cap/dark glasses.");
    }
    if (/\bdate of photo|name and date|dop\b/.test(low)) {
      bullets.push("• Regulation Note: Notification mentions Name/Date stamp — verify before final portal upload.");
    }

    if (params.hasSourceImage && actions.length > 0) {
      actions.push({ type: "trigger_download" });
      bullets.push("• Applied rules to your canvas image and triggered instant download.");
    } else if (actions.length > 0) {
      bullets.push("• Canvas configured to exact notification rules — load your photo/signature to download.");
    }
  }

  if (bullets.length === 0) {
    bullets.push(
      "• Could not detect explicit pixel/KB numbers in offline text alone. Connect live API or paste/mention numbers like '200x230 px 20-50 KB JPEG' and I will apply & download."
    );
  }

  return {
    reply: `Extracted Notification Rules:\n${bullets.join("\n")}`,
    actions,
    links,
  };
}
