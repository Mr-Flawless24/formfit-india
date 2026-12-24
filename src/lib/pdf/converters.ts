import type JSZip from "jszip";
import type { PDFFont, PDFPage } from "pdf-lib";
import { decodeImageInput } from "../image/pipeline";
import type { DocxBlock, DocxPageInput } from "./ooxml";
import type { PdfToolId } from "./catalog";

export type PageSizeChoice = "auto" | "a4" | "letter";
export type OrientationChoice = "auto" | "portrait" | "landscape";
export type MarginChoice = "none" | "small" | "big";
export type PdfImageFormat = "image/jpeg" | "image/png" | "image/webp";
export type PdfAMode = "flatten" | "metadata";

export interface PdfConvertOptions {
  pageSize?: PageSizeChoice;
  orientation?: OrientationChoice;
  margins?: MarginChoice;
  imageQuality?: number; // 0.35 - 0.95
  maxKbPerPage?: number; // 0 = disabled
  dpiScale?: number; // 1, 1.5, 2, 3
  imageFormat?: PdfImageFormat;
  pageRange?: string;
  selectedSheets?: string[]; // empty = all sheets
  gridlines?: boolean;
  pdfaMode?: PdfAMode;
  embedImagesForScanned?: boolean;
  onProgress?: (pct: number, label: string) => void;
}

export interface RenderedImagePage {
  pageNumber: number;
  fileName: string;
  blob: Blob;
  url: string;
  width: number;
  height: number;
  kb: number;
}

export interface PdfConversionResult {
  primaryBlob: Blob;
  primaryUrl: string;
  primaryFileName: string;
  mimeType: string;
  sizeBytes: number;
  sizeKb: number;
  pageCount: number;
  images?: RenderedImagePage[];
  csvText?: string;
  csvBlobUrl?: string;
  previewTable?: { sheetName: string; rows: string[][] }[];
  notes: string[];
  checks?: Array<{ label: string; ok: boolean; detail: string }>;
}

interface PdfJsTextItem {
  str?: string;
  transform?: number[];
  height?: number;
  hasEOL?: boolean;
}

interface PdfJsPage {
  getViewport: (opts: { scale: number }) => { width: number; height: number };
  render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => {
    promise: Promise<void>;
  };
  getTextContent: () => Promise<{ items: PdfJsTextItem[] }>;
  cleanup?: () => void;
}

interface PdfJsDoc {
  numPages: number;
  getPage: (n: number) => Promise<PdfJsPage>;
  destroy?: () => Promise<void>;
}

interface PdfJsLoadingTask {
  promise: Promise<PdfJsDoc>;
  destroy: () => Promise<void>;
}

interface PdfJsModule {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: Uint8Array; disableAutoFetch?: boolean; disableStream?: boolean }) => PdfJsLoadingTask;
}

// Lazy module loaders keep heavy libraries (pdf-lib, xlsx, jszip, mammoth) out of First Load JS.
let cachedPdfJs: PdfJsModule | null = null;
let cachedPdfLib: Promise<typeof import("pdf-lib")> | null = null;
let cachedJsZip: Promise<typeof JSZip> | null = null;
let cachedXlsx: Promise<typeof import("xlsx")> | null = null;

function loadPdfLib() {
  if (!cachedPdfLib) cachedPdfLib = import("pdf-lib");
  return cachedPdfLib;
}

async function loadJsZip() {
  if (!cachedJsZip) {
    cachedJsZip = import("jszip").then((m) => ("default" in m ? (m.default as typeof JSZip) : (m as unknown as typeof JSZip)));
  }
  return cachedJsZip;
}

function loadXlsx() {
  if (!cachedXlsx) cachedXlsx = import("xlsx");
  return cachedXlsx;
}

async function loadPdfJs(): Promise<PdfJsModule> {
  if (cachedPdfJs) return cachedPdfJs;
  const workerPath = "/pdfjs/pdf.worker.min.mjs";
  const modPath = "/pdfjs/pdf.min.mjs";
  const mod = (await import(/* webpackIgnore: true */ modPath)) as PdfJsModule;
  mod.GlobalWorkerOptions.workerSrc = workerPath;
  cachedPdfJs = mod;
  return mod;
}

function releaseCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
}

function roundKb(bytes: number): number {
  return Math.round((bytes / 1024) * 10) / 10;
}

function stemName(fileName: string, fallback = "document"): string {
  const clean = fileName.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return clean || fallback;
}

export function isDarkHexColor(hex: string): boolean {
  const clean = hex.replace(/^#/, "").trim();
  if (!/^[0-9a-f]{6}$/i.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance < 140;
}

/**
 * Normalizes characters outside PDF standard WinAnsiEncoding so pdf-lib's
 * built-in Helvetica fonts never throw during text drawing.
 */
export function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/\u20B9/g, "Rs. ")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2022\u25CF\u25AA]/g, "*")
    .replace(/\u2192/g, "->")
    .replace(/\u2190/g, "<-")
    .replace(/\u00D7/g, "x")
    .replace(/\u00A0/g, " ")
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/[^\x20-\x7E\xA1-\xFF\n\r\t]/g, " ")
    .replace(/\r/g, "");
}

export function parsePageRange(input: string | undefined, totalPages: number): number[] {
  const max = Math.max(0, totalPages);
  if (max === 0) return [];
  const raw = (input || "").trim();
  if (!raw) return Array.from({ length: max }, (_, i) => i + 1);

  const selected = new Set<number>();
  for (const part of raw.split(",")) {
    const token = part.trim();
    if (!token) continue;
    const rangeMatch = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const a = Math.max(1, Math.min(max, Number(rangeMatch[1])));
      const b = Math.max(1, Math.min(max, Number(rangeMatch[2])));
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      for (let i = start; i <= end; i++) selected.add(i);
    } else if (/^\d+$/.test(token)) {
      const n = Number(token);
      if (n >= 1 && n <= max) selected.add(n);
    }
  }
  const sorted = Array.from(selected).sort((a, b) => a - b);
  return sorted.length > 0 ? sorted : Array.from({ length: max }, (_, i) => i + 1);
}

function getPaperSize(size: PageSizeChoice, orientation: OrientationChoice): [number, number] {
  const base: [number, number] = size === "letter" ? [612, 792] : [595.28, 841.89]; // pt (A4 default)
  if (orientation === "landscape") return [base[1], base[0]];
  return base;
}

function getMarginPt(margins: MarginChoice): number {
  if (margins === "none") return 0;
  if (margins === "big") return 48;
  return 24;
}

function breakLongToken(token: string, font: PDFFont, size: number, maxWidth: number): string[] {
  if (font.widthOfTextAtSize(token, size) <= maxWidth || token.length <= 1) return [token];
  const chunks: string[] = [];
  let current = "";
  for (const ch of token) {
    const next = current + ch;
    if (current && font.widthOfTextAtSize(next, size) > maxWidth) {
      chunks.push(current);
      current = ch;
    } else {
      current = next;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizeWinAnsi(text);
  const rawWords = safe.split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];
  const words = rawWords.flatMap((w) => breakLongToken(w, font, size, maxWidth));
  const lines: string[] = [];
  let line = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${line} ${words[i]}`;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

function truncateForWidth(text: string, font: PDFFont, size: number, maxWidth: number): string {
  const safe = sanitizeWinAnsi(text).replace(/\s+/g, " ").trim();
  if (!safe || font.widthOfTextAtSize(safe, size) <= maxWidth) return safe;
  const ellipsis = "...";
  const ellW = font.widthOfTextAtSize(ellipsis, size);
  let lo = 0;
  let hi = safe.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (font.widthOfTextAtSize(safe.slice(0, mid), size) + ellW <= maxWidth) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo > 0 ? `${safe.slice(0, lo)}${ellipsis}` : safe.slice(0, 1);
}

/**
 * Computes proportional column widths from actual row cell lengths,
 * clamped so neither narrow nor wide columns starve neighbors.
 */
export function computeProportionalColWidths(rows: string[][], colCount: number, usableW: number): number[] {
  const maxLens = Array.from({ length: colCount }, () => 4);
  const sampleLimit = Math.min(rows.length, 200);
  for (let r = 0; r < sampleLimit; r++) {
    const row = rows[r];
    for (let c = 0; c < colCount; c++) {
      const len = (row[c] || "").trim().length;
      if (len > maxLens[c]) maxLens[c] = Math.min(len, 42);
    }
  }
  const totalWeight = maxLens.reduce((sum, v) => sum + v, 0) || colCount;
  const minW = Math.min(usableW / colCount, 34);
  const raw = maxLens.map((w) => Math.max(minW, (w / totalWeight) * usableW));
  const rawSum = raw.reduce((sum, v) => sum + v, 0) || usableW;
  return raw.map((w) => (w / rawSum) * usableW);
}

async function canvasToBlob(canvas: HTMLCanvasElement, mime: PdfImageFormat, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Browser failed to encode canvas image."))),
      mime,
      mime === "image/png" ? undefined : quality
    );
  });
}

async function encodeCanvasWithOptionalCap(
  canvas: HTMLCanvasElement,
  mime: PdfImageFormat,
  quality: number,
  maxKb: number
): Promise<Blob> {
  if (!maxKb || maxKb <= 0 || mime === "image/png") {
    return canvasToBlob(canvas, mime, quality);
  }
  const targetBytes = maxKb * 1024;
  let best = await canvasToBlob(canvas, mime, quality);
  if (best.size <= targetBytes) return best;

  const searchQuality = async (targetCanvas: HTMLCanvasElement, startQ: number): Promise<Blob> => {
    let lo = 0.12;
    let hi = startQ;
    let candidate = await canvasToBlob(targetCanvas, mime, lo);
    if (candidate.size > targetBytes) return candidate;
    let winning = candidate;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2;
      const trial = await canvasToBlob(targetCanvas, mime, mid);
      if (trial.size <= targetBytes) {
        winning = trial;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return winning;
  };

  best = await searchQuality(canvas, quality);
  if (best.size <= targetBytes) return best;

  // Gentle downscale fallback when even minimum quality exceeds tight portal KB targets
  let curW = canvas.width;
  let curH = canvas.height;
  for (let step = 0; step < 3 && best.size > targetBytes; step++) {
    curW = Math.max(120, Math.round(curW * 0.8));
    curH = Math.max(120, Math.round(curH * 0.8));
    const tmp = document.createElement("canvas");
    tmp.width = curW;
    tmp.height = curH;
    const tctx = tmp.getContext("2d");
    if (!tctx) break;
    tctx.fillStyle = "#FFFFFF";
    tctx.fillRect(0, 0, curW, curH);
    tctx.drawImage(canvas, 0, 0, curW, curH);
    const trial = await searchQuality(tmp, Math.min(quality, 0.72));
    releaseCanvas(tmp);
    if (trial.size < best.size) best = trial;
  }
  return best;
}

/**
 * 1. JPG / PNG / WebP -> PDF
 */
export async function convertImagesToPdf(
  files: File[],
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult> {
  if (files.length === 0) throw new Error("Add at least one image to convert to PDF.");
  const pageSize = opts.pageSize ?? "a4";
  const orientation = opts.orientation ?? "auto";
  const marginPt = getMarginPt(opts.margins ?? "small");
  const quality = opts.imageQuality ?? 0.85;
  const maxKbPerPage = opts.maxKbPerPage ?? 0;

  const { PDFDocument } = await loadPdfLib();
  const pdf = await PDFDocument.create();
  pdf.setCreator("FormFit India");
  pdf.setProducer("FormFit India (pdf-lib)");
  pdf.setTitle(stemName(files[0].name, "images"));

  const notes: string[] = [];
  let added = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    opts.onProgress?.(Math.round((i / files.length) * 90), `Processing ${file.name} (${i + 1}/${files.length})…`);
    const decoded = await decodeImageInput(file, file.name);
    if (!decoded.ok) {
      notes.push(`Skipped ${file.name}: ${decoded.message}`);
      continue;
    }

    const src = decoded.source.canvas;
    const canvas = document.createElement("canvas");
    // Cap absurdly huge phone panoramas gently so browser RAM stays healthy
    const maxDim = maxKbPerPage > 0 ? 1600 : 2400;
    const scale = Math.min(1, maxDim / Math.max(src.width, src.height));
    canvas.width = Math.max(1, Math.round(src.width * scale));
    canvas.height = Math.max(1, Math.round(src.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not initialize 2D canvas context.");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(src, 0, 0, canvas.width, canvas.height);

    const jpgBlob = await encodeCanvasWithOptionalCap(canvas, "image/jpeg", quality, maxKbPerPage);
    releaseCanvas(canvas);
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const embedded = await pdf.embedJpg(jpgBytes);

    let pw = embedded.width + marginPt * 2;
    let ph = embedded.height + marginPt * 2;
    if (pageSize !== "auto") {
      const effectiveOrient: OrientationChoice =
        orientation === "auto"
          ? embedded.width > embedded.height
            ? "landscape"
            : "portrait"
          : orientation;
      [pw, ph] = getPaperSize(pageSize, effectiveOrient);
    }

    const page = pdf.addPage([pw, ph]);
    const availW = Math.max(24, pw - marginPt * 2);
    const availH = Math.max(24, ph - marginPt * 2);
    const fitScale = Math.min(availW / embedded.width, availH / embedded.height);
    const drawW = embedded.width * fitScale;
    const drawH = embedded.height * fitScale;
    page.drawImage(embedded, {
      x: (pw - drawW) / 2,
      y: (ph - drawH) / 2,
      width: drawW,
      height: drawH,
    });
    added++;
  }

  if (added === 0) throw new Error("No valid images could be embedded into the PDF.");
  opts.onProgress?.(96, "Finalizing PDF document…");
  const outBytes = await pdf.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  const fileName = files.length === 1 ? `${stemName(files[0].name)}.pdf` : `formfit-images-${added}pages.pdf`;
  opts.onProgress?.(100, "Done");

  return {
    primaryBlob: blob,
    primaryUrl: URL.createObjectURL(blob),
    primaryFileName: fileName,
    mimeType: "application/pdf",
    sizeBytes: blob.size,
    sizeKb: roundKb(blob.size),
    pageCount: added,
    notes: [
      `Merged ${added} image${added > 1 ? "s" : ""} into a clean ${pageSize.toUpperCase()} PDF locally in your browser.`,
      ...notes,
    ],
  };
}

interface StructuredBlock {
  kind: "h1" | "h2" | "h3" | "p" | "li" | "tr";
  text: string;
  cells?: string[];
}

const INLINE_TAGS = new Set([
  "a", "abbr", "b", "bdi", "bdo", "br", "cite", "code", "em", "i",
  "kbd", "mark", "q", "s", "small", "span", "strong", "sub", "sup", "time", "u",
]);

export function extractBlocksFromHtml(html: string): StructuredBlock[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  // Strip unsafe or non-visual elements strictly
  doc.querySelectorAll("script,style,noscript,iframe,object,embed,svg,head").forEach((el) => el.remove());

  const blocks: StructuredBlock[] = [];
  const walk = (node: Element) => {
    const tag = node.tagName.toLowerCase();
    if (tag === "h1" || tag === "h2" || tag === "h3") {
      const t = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (t) blocks.push({ kind: tag, text: t });
      return;
    }
    if (tag === "tr") {
      const cells = Array.from(node.querySelectorAll("th,td")).map((c) =>
        (c.textContent || "").replace(/\s+/g, " ").trim()
      );
      if (cells.some(Boolean)) blocks.push({ kind: "tr", text: cells.join(" | "), cells });
      return;
    }
    if (tag === "li") {
      const t = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (t) blocks.push({ kind: "li", text: `* ${t}` });
      return;
    }
    if (tag === "p" || tag === "blockquote" || tag === "pre") {
      const t = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (t) blocks.push({ kind: "p", text: t });
      return;
    }

    const childElements = Array.from(node.children);
    const hasBlockChild = childElements.some((c) => !INLINE_TAGS.has(c.tagName.toLowerCase()));
    if (!hasBlockChild) {
      const t = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (t) blocks.push({ kind: "p", text: t });
      return;
    }

    // Walk childNodes so direct text before/between block children is preserved
    let inlineBuf = "";
    const flushInline = () => {
      const t = inlineBuf.replace(/\s+/g, " ").trim();
      if (t) blocks.push({ kind: "p", text: t });
      inlineBuf = "";
    };

    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        inlineBuf += child.textContent || "";
      } else if (child.nodeType === 1) {
        const el = child as Element;
        if (INLINE_TAGS.has(el.tagName.toLowerCase())) {
          inlineBuf += el.textContent || "";
        } else {
          flushInline();
          walk(el);
        }
      }
    }
    flushInline();
  };
  walk(doc.body);
  return blocks;
}

async function renderStructuredBlocksToPdf(
  blocks: StructuredBlock[],
  title: string,
  opts: PdfConvertOptions
): Promise<{ blob: Blob; pageCount: number }> {
  const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
  const [pw, ph] = getPaperSize(
    opts.pageSize === "letter" ? "letter" : "a4",
    opts.orientation === "landscape" ? "landscape" : "portrait"
  );
  const margin = getMarginPt(opts.margins ?? "small") + 16;
  const pdf = await PDFDocument.create();
  pdf.setTitle(sanitizeWinAnsi(title));
  pdf.setCreator("FormFit India");
  pdf.setProducer("FormFit India (pdf-lib)");

  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const usableW = pw - margin * 2;
  let page: PDFPage = pdf.addPage([pw, ph]);
  let y = ph - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = pdf.addPage([pw, ph]);
      y = ph - margin;
    }
  };

  for (const block of blocks) {
    if (block.kind === "tr" && block.cells && block.cells.length > 0) {
      const colW = usableW / block.cells.length;
      const cellLines = block.cells.map((c) => wrapText(c, regular, 9.5, Math.max(24, colW - 10)));
      const rowLines = Math.max(1, ...cellLines.map((cl) => cl.length));
      const rowH = rowLines * 13 + 8;
      ensureSpace(rowH + 4);
      block.cells.forEach((_, idx) => {
        const x = margin + idx * colW;
        page.drawRectangle({
          x,
          y: y - rowH,
          width: colW,
          height: rowH,
          borderColor: rgb(0.78, 0.82, 0.88),
          borderWidth: 0.6,
          color: rgb(0.98, 0.99, 1),
        });
        cellLines[idx].forEach((ln, li) => {
          page.drawText(ln, {
            x: x + 5,
            y: y - 13 - li * 13,
            size: 9.5,
            font: regular,
            color: rgb(0.11, 0.14, 0.2),
          });
        });
      });
      y -= rowH;
      continue;
    }

    const isHeading = block.kind === "h1" || block.kind === "h2" || block.kind === "h3";
    const fontSize = block.kind === "h1" ? 18 : block.kind === "h2" ? 14 : block.kind === "h3" ? 12 : 10.5;
    const font = isHeading ? bold : regular;
    const lineH = fontSize * 1.42;
    const indent = block.kind === "li" ? 12 : 0;
    const lines = wrapText(block.text, font, fontSize, Math.max(60, usableW - indent));

    if (isHeading) y -= 6;
    ensureSpace(lineH * Math.min(lines.length, 2) + 4);

    for (const line of lines) {
      ensureSpace(lineH);
      page.drawText(line, {
        x: margin + indent,
        y: y - fontSize,
        size: fontSize,
        font,
        color: isHeading ? rgb(0.06, 0.12, 0.24) : rgb(0.15, 0.19, 0.26),
      });
      y -= lineH;
    }
    y -= isHeading ? 5 : 4;
  }

  const outBytes = await pdf.save();
  return {
    blob: new Blob([new Uint8Array(outBytes)], { type: "application/pdf" }),
    pageCount: pdf.getPageCount(),
  };
}

/**
 * 2. Word (.docx) -> PDF
 */
export async function convertWordToPdf(
  file: File,
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult & { previewHtml: string }> {
  opts.onProgress?.(20, "Reading Word (.docx) document…");
  const mammoth = await import("mammoth");
  const ab = await file.arrayBuffer();
  const converted = await mammoth.convertToHtml({ arrayBuffer: ab });
  const previewHtml = converted.value || "<p>(No text content found in document.)</p>";
  opts.onProgress?.(60, "Laying out PDF pages…");

  const blocks = extractBlocksFromHtml(previewHtml);
  const { blob, pageCount } = await renderStructuredBlocksToPdf(blocks, stemName(file.name), opts);
  opts.onProgress?.(100, "Done");

  return {
    primaryBlob: blob,
    primaryUrl: URL.createObjectURL(blob),
    primaryFileName: `${stemName(file.name)}.pdf`,
    mimeType: "application/pdf",
    sizeBytes: blob.size,
    sizeKb: roundKb(blob.size),
    pageCount,
    previewHtml,
    notes: [
      `Converted ${file.name} (${pageCount} page${pageCount > 1 ? "s" : ""}) locally via mammoth + pdf-lib.`,
      "Tip: for complex custom fonts or non-Latin scripts, use 'Print / Save Vector PDF' below.",
    ],
  };
}

/**
 * 3. PowerPoint (.pptx) -> PDF
 */
export async function convertPptxToPdf(
  file: File,
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult & { previewSlides: Array<{ index: number; title: string; url: string }> }> {
  opts.onProgress?.(15, "Unpacking PowerPoint (.pptx) slides…");
  const [{ PDFDocument }, { parsePptxBytes }] = await Promise.all([loadPdfLib(), import("./ooxml")]);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const slides = await parsePptxBytes(bytes);
  if (slides.length === 0) throw new Error("No slides found in this .pptx file.");

  const scale = opts.dpiScale ?? 1.5;
  const cw = Math.round(1280 * (scale / 1.5));
  const ch = Math.round(720 * (scale / 1.5));

  const pdf = await PDFDocument.create();
  pdf.setCreator("FormFit India");
  pdf.setProducer("FormFit India (pdf-lib)");
  pdf.setTitle(stemName(file.name));

  const previewSlides: Array<{ index: number; title: string; url: string }> = [];

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    opts.onProgress?.(Math.round(20 + (i / slides.length) * 70), `Rendering slide ${i + 1} of ${slides.length}…`);
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    // Background
    ctx.fillStyle = slide.bgHex || "#FFFFFF";
    ctx.fillRect(0, 0, cw, ch);

    // Subtle accent bar & luminance-based contrast detection
    const isDark = isDarkHexColor(slide.bgHex);
    ctx.fillStyle = "#2563EB";
    ctx.fillRect(0, 0, cw, Math.round(ch * 0.014));

    const padX = Math.round(cw * 0.06);
    const hasImages = slide.images.length > 0;
    const textMaxW = hasImages ? Math.round(cw * 0.56) : cw - padX * 2;

    // Title
    ctx.fillStyle = isDark ? "#F1F5FC" : "#0F172A";
    ctx.font = `700 ${Math.round(ch * 0.062)}px "Segoe UI", system-ui, sans-serif`;
    const drawWrappedCanvas = (txt: string, x: number, yStart: number, maxW: number, lh: number, maxY: number) => {
      const words = txt.split(/\s+/).filter(Boolean);
      let line = "";
      let cy = yStart;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) {
          if (cy > maxY) return cy;
          ctx.fillText(line, x, cy);
          cy += lh;
          line = word;
        } else {
          line = test;
        }
      }
      if (line && cy <= maxY) {
        ctx.fillText(line, x, cy);
        cy += lh;
      }
      return cy;
    };

    let cursorY = Math.round(ch * 0.14);
    cursorY = drawWrappedCanvas(slide.title, padX, cursorY, textMaxW, Math.round(ch * 0.075), ch * 0.36);

    // Body bullets
    cursorY += Math.round(ch * 0.03);
    ctx.fillStyle = isDark ? "#CBD5E1" : "#334155";
    ctx.font = `400 ${Math.round(ch * 0.035)}px "Segoe UI", system-ui, sans-serif`;
    for (const ln of slide.lines) {
      if (cursorY > ch * 0.9) break;
      cursorY = drawWrappedCanvas(`• ${ln}`, padX, cursorY, textMaxW, Math.round(ch * 0.05), ch * 0.92);
      cursorY += Math.round(ch * 0.012);
    }

    // Embedded first media image on the right
    if (hasImages) {
      try {
        const media = slide.images[0];
        const imgBlob = new Blob([new Uint8Array(media.bytes)], { type: media.mime });
        const imgFile = new File([imgBlob], `slide-${i + 1}`, { type: media.mime });
        const dec = await decodeImageInput(imgFile, imgFile.name);
        if (dec.ok) {
          const boxX = Math.round(cw * 0.65);
          const boxY = Math.round(ch * 0.14);
          const boxW = Math.round(cw * 0.29);
          const boxH = Math.round(ch * 0.72);
          const imgCanvas = dec.source.canvas;
          const fit = Math.min(boxW / imgCanvas.width, boxH / imgCanvas.height);
          const dw = imgCanvas.width * fit;
          const dh = imgCanvas.height * fit;
          ctx.drawImage(imgCanvas, boxX + (boxW - dw) / 2, boxY + (boxH - dh) / 2, dw, dh);
        }
      } catch {
        // Skip unsupported embedded media formats gracefully
      }
    }

    // Footer slide number
    ctx.fillStyle = isDark ? "#64748B" : "#94A3B8";
    ctx.font = `500 ${Math.round(ch * 0.022)}px "Segoe UI", system-ui, sans-serif`;
    ctx.fillText(`Slide ${slide.index} / ${slides.length}`, padX, Math.round(ch * 0.96));

    const jpgBlob = await canvasToBlob(canvas, "image/jpeg", opts.imageQuality ?? 0.88);
    releaseCanvas(canvas);
    previewSlides.push({ index: slide.index, title: slide.title, url: URL.createObjectURL(jpgBlob) });

    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const embedded = await pdf.embedJpg(jpgBytes);
    const page = pdf.addPage([960, 540]); // Clean 16:9 presentation points
    page.drawImage(embedded, { x: 0, y: 0, width: 960, height: 540 });
  }

  const outBytes = await pdf.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  opts.onProgress?.(100, "Done");

  return {
    primaryBlob: blob,
    primaryUrl: URL.createObjectURL(blob),
    primaryFileName: `${stemName(file.name)}.pdf`,
    mimeType: "application/pdf",
    sizeBytes: blob.size,
    sizeKb: roundKb(blob.size),
    pageCount: slides.length,
    previewSlides,
    notes: [`Rendered ${slides.length} slide${slides.length > 1 ? "s" : ""} from ${file.name} to a 16:9 PDF deck locally.`],
  };
}

/**
 * 4. Excel (.xlsx / .xls / .csv) -> PDF
 */
export async function inspectSpreadsheetSheets(file: File): Promise<string[]> {
  const XLSX = await loadXlsx();
  const ab = await file.arrayBuffer();
  const wb = XLSX.read(ab, { type: "array" });
  return wb.SheetNames;
}

export async function convertExcelToPdf(
  file: File,
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult> {
  opts.onProgress?.(20, "Parsing spreadsheet sheets…");
  const [XLSX, { PDFDocument, StandardFonts, rgb }] = await Promise.all([loadXlsx(), loadPdfLib()]);
  const ab = await file.arrayBuffer();
  const wb = XLSX.read(ab, { type: "array" });
  const sheetsToExport =
    opts.selectedSheets && opts.selectedSheets.length > 0
      ? wb.SheetNames.filter((s) => opts.selectedSheets!.includes(s))
      : wb.SheetNames;

  if (sheetsToExport.length === 0) throw new Error("Select at least one worksheet to export.");

  const [pw, ph] = getPaperSize(
    opts.pageSize === "letter" ? "letter" : "a4",
    opts.orientation === "portrait" ? "portrait" : "landscape"
  );
  const margin = getMarginPt(opts.margins ?? "small") + 8;
  const gridlines = opts.gridlines !== false;

  const pdf = await PDFDocument.create();
  pdf.setCreator("FormFit India");
  pdf.setProducer("FormFit India (pdf-lib)");
  pdf.setTitle(stemName(file.name));
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const previewTable: { sheetName: string; rows: string[][] }[] = [];
  const usableW = pw - margin * 2;
  let totalPages = 0;

  for (let si = 0; si < sheetsToExport.length; si++) {
    const sName = sheetsToExport[si];
    opts.onProgress?.(Math.round(30 + (si / sheetsToExport.length) * 60), `Laying out sheet "${sName}"…`);
    const ws = wb.Sheets[sName];
    const rawRows = XLSX.utils.sheet_to_json<Array<string | number | boolean | null>>(ws, {
      header: 1,
      defval: "",
    });
    const rows = rawRows
      .map((r) => r.map((c) => (c === null || c === undefined ? "" : String(c))))
      .filter((r) => r.some((c) => c.trim() !== ""));

    previewTable.push({ sheetName: sName, rows: rows.slice(0, 40) });
    if (rows.length === 0) continue;

    // Use the MAXIMUM row length across the sheet (capped at 18 columns) so title/short rows never drop columns
    const maxRowCols = rows.reduce((mx, r) => Math.max(mx, r.length), 1);
    const colCount = Math.max(1, Math.min(18, maxRowCols));
    const colWidths = computeProportionalColWidths(rows, colCount, usableW);
    const colOffsets: number[] = [];
    let runningX = margin;
    for (let c = 0; c < colCount; c++) {
      colOffsets.push(runningX);
      runningX += colWidths[c];
    }
    const avgColW = usableW / colCount;
    const fontSize = Math.max(6.5, Math.min(9.5, avgColW / 8.5));
    const rowH = Math.max(16, fontSize * 2.1);

    const headerRow = rows[0];
    const drawSheetHeader = (pg: PDFPage, yTop: number) => {
      pg.drawText(sanitizeWinAnsi(sName), {
        x: margin,
        y: yTop - 12,
        size: 11,
        font: bold,
        color: rgb(0.06, 0.14, 0.28),
      });
      const hy = yTop - 20;
      for (let c = 0; c < colCount; c++) {
        const x = colOffsets[c];
        const cw = colWidths[c];
        pg.drawRectangle({
          x,
          y: hy - rowH,
          width: cw,
          height: rowH,
          color: rgb(0.9, 0.94, 0.99),
          borderColor: gridlines ? rgb(0.7, 0.77, 0.86) : undefined,
          borderWidth: gridlines ? 0.5 : 0,
        });
        const label = truncateForWidth(headerRow[c] || "", bold, fontSize, Math.max(12, cw - 6));
        pg.drawText(label, { x: x + 3, y: hy - rowH + (rowH - fontSize) / 2 + 1, size: fontSize, font: bold, color: rgb(0.08, 0.16, 0.3) });
      }
      return hy - rowH;
    };

    let page = pdf.addPage([pw, ph]);
    totalPages++;
    let y = drawSheetHeader(page, ph - margin);

    for (let rIdx = 1; rIdx < rows.length; rIdx++) {
      if (y - rowH < margin) {
        page = pdf.addPage([pw, ph]);
        totalPages++;
        y = drawSheetHeader(page, ph - margin);
      }
      const row = rows[rIdx];
      for (let c = 0; c < colCount; c++) {
        const x = colOffsets[c];
        const cw = colWidths[c];
        if (gridlines) {
          page.drawRectangle({
            x,
            y: y - rowH,
            width: cw,
            height: rowH,
            color: rIdx % 2 === 0 ? rgb(0.98, 0.99, 1) : rgb(1, 1, 1),
            borderColor: rgb(0.82, 0.86, 0.92),
            borderWidth: 0.4,
          });
        }
        const val = truncateForWidth(row[c] || "", regular, fontSize, Math.max(12, cw - 6));
        page.drawText(val, { x: x + 3, y: y - rowH + (rowH - fontSize) / 2 + 1, size: fontSize, font: regular, color: rgb(0.14, 0.18, 0.24) });
      }
      y -= rowH;
    }
  }

  if (totalPages === 0) {
    pdf.addPage([pw, ph]).drawText("Empty spreadsheet", { x: margin, y: ph - margin - 20, size: 12, font: regular });
    totalPages = 1;
  }

  const outBytes = await pdf.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  opts.onProgress?.(100, "Done");

  return {
    primaryBlob: blob,
    primaryUrl: URL.createObjectURL(blob),
    primaryFileName: `${stemName(file.name)}.pdf`,
    mimeType: "application/pdf",
    sizeBytes: blob.size,
    sizeKb: roundKb(blob.size),
    pageCount: totalPages,
    previewTable,
    notes: [`Exported ${sheetsToExport.length} worksheet${sheetsToExport.length > 1 ? "s" : ""} across ${totalPages} PDF page${totalPages > 1 ? "s" : ""}.`],
  };
}

/**
 * 5. HTML -> PDF (sanitized DOM block export)
 */
export async function convertHtmlToPdf(
  htmlString: string,
  sourceName = "page.html",
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult> {
  if (!htmlString.trim()) throw new Error("Paste HTML markup or upload an .html file first.");
  opts.onProgress?.(30, "Sanitizing & parsing HTML layout…");
  const blocks = extractBlocksFromHtml(htmlString);
  if (blocks.length === 0) throw new Error("No visible text or tables found in the HTML markup.");
  opts.onProgress?.(65, "Generating paginated PDF…");
  const { blob, pageCount } = await renderStructuredBlocksToPdf(blocks, stemName(sourceName), opts);
  opts.onProgress?.(100, "Done");

  return {
    primaryBlob: blob,
    primaryUrl: URL.createObjectURL(blob),
    primaryFileName: `${stemName(sourceName)}.pdf`,
    mimeType: "application/pdf",
    sizeBytes: blob.size,
    sizeKb: roundKb(blob.size),
    pageCount,
    notes: [
      `Exported sanitized HTML (${pageCount} page${pageCount > 1 ? "s" : ""}) with scripts stripped.`,
      "Tip: click 'Print / Save Vector PDF' for full CSS flexbox, grid, and custom web fonts.",
    ],
  };
}

async function openPdfWithPdfJs(bytes: Uint8Array): Promise<Required<PdfJsDoc>> {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(bytes),
    disableAutoFetch: true,
    disableStream: true,
  });
  try {
    const doc = await loadingTask.promise;
    return {
      numPages: doc.numPages,
      getPage: (n: number) => doc.getPage(n),
      destroy: async () => {
        if (typeof doc.destroy === "function") {
          await doc.destroy();
        } else if (typeof loadingTask.destroy === "function") {
          await loadingTask.destroy();
        }
      },
    };
  } catch (err) {
    if (typeof loadingTask.destroy === "function") {
      await loadingTask.destroy().catch(() => {});
    }
    throw err;
  }
}

/**
 * 6. PDF -> JPG / PNG / WebP (+ ZIP bundle)
 */
export async function convertPdfToImages(
  file: File,
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult> {
  opts.onProgress?.(10, "Loading PDF with Mozilla PDF.js…");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = await openPdfWithPdfJs(bytes);
  try {
    const pages = parsePageRange(opts.pageRange, doc.numPages);
    const scale = opts.dpiScale ?? 1.5;
    const format: PdfImageFormat = opts.imageFormat ?? "image/jpeg";
    const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
    const quality = opts.imageQuality ?? 0.88;
    const maxKb = opts.maxKbPerPage ?? 0;

    const JSZip = pages.length > 1 ? await loadJsZip() : null;
    const zip = JSZip ? new JSZip() : null;
    const images: RenderedImagePage[] = [];
    const base = stemName(file.name);

    for (let i = 0; i < pages.length; i++) {
      const pNum = pages[i];
      opts.onProgress?.(Math.round(15 + (i / pages.length) * 75), `Rendering page ${pNum} (${i + 1}/${pages.length})…`);
      const pg = await doc.getPage(pNum);
      try {
        const vp = pg.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(vp.width));
        canvas.height = Math.max(1, Math.round(vp.height));
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable.");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await pg.render({ canvasContext: ctx, viewport: vp }).promise;

        const outW = canvas.width;
        const outH = canvas.height;
        const imgBlob = await encodeCanvasWithOptionalCap(canvas, format, quality, maxKb);
        releaseCanvas(canvas);

        const fileName = `${base}-page-${pNum}.${ext}`;
        zip?.file(fileName, imgBlob);
        images.push({
          pageNumber: pNum,
          fileName,
          blob: imgBlob,
          url: URL.createObjectURL(imgBlob),
          width: outW,
          height: outH,
          kb: roundKb(imgBlob.size),
        });
      } finally {
        pg.cleanup?.();
      }
    }

    opts.onProgress?.(94, images.length === 1 ? "Finalizing image…" : "Packaging ZIP download…");
    const zipBlob =
      images.length === 1 || !zip
        ? images[0].blob
        : await zip.generateAsync({ type: "blob", mimeType: "application/zip" });
    const primaryFileName = images.length === 1 ? images[0].fileName : `${base}-pages-${ext}.zip`;
    opts.onProgress?.(100, "Done");

    return {
      primaryBlob: zipBlob,
      primaryUrl: URL.createObjectURL(zipBlob),
      primaryFileName,
      mimeType: images.length === 1 ? format : "application/zip",
      sizeBytes: zipBlob.size,
      sizeKb: roundKb(zipBlob.size),
      pageCount: images.length,
      images,
      notes: [
        `Rendered ${images.length} page${images.length > 1 ? "s" : ""} at ${scale}× scale (${ext.toUpperCase()}).`,
        ...(maxKb > 0 ? [`Applied binary-search quality & downscale tuning targeting ≤ ${maxKb} KB per page.`] : []),
      ],
    };
  } finally {
    await doc.destroy();
  }
}

interface TextLine {
  y: number;
  fontSize: number;
  text: string;
}

function groupItemsIntoLines(items: PdfJsTextItem[]): TextLine[] {
  const positioned = items
    .filter((it) => typeof it.str === "string" && it.str.trim().length > 0)
    .map((it) => ({
      text: (it.str || "").trim(),
      x: it.transform?.[4] ?? 0,
      y: it.transform?.[5] ?? 0,
      h: Math.max(6, Math.abs(it.height || it.transform?.[0] || 11)),
    }));
  if (positioned.length === 0) return [];

  // Sort top-to-bottom (descending PDF Y), then left-to-right (ascending X)
  positioned.sort((a, b) => (Math.abs(b.y - a.y) > 4 ? b.y - a.y : a.x - b.x));

  const lines: Array<{ y: number; fontSize: number; parts: Array<{ x: number; text: string }> }> = [];
  for (const item of positioned) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.y - item.y) <= Math.max(4, item.h * 0.45)) {
      last.parts.push({ x: item.x, text: item.text });
      last.fontSize = Math.max(last.fontSize, item.h);
    } else {
      lines.push({ y: item.y, fontSize: item.h, parts: [{ x: item.x, text: item.text }] });
    }
  }

  return lines.map((l) => ({
    y: l.y,
    fontSize: l.fontSize,
    text: l.parts
      .sort((a, b) => a.x - b.x)
      .map((p) => p.text)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim(),
  }));
}

/**
 * 7. PDF -> Word (.docx)
 */
export async function convertPdfToWord(
  file: File,
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult> {
  opts.onProgress?.(10, "Opening PDF document…");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = await openPdfWithPdfJs(bytes);
  try {
    const pages = parsePageRange(opts.pageRange, doc.numPages);
    const embedScanned = opts.embedImagesForScanned !== false;
    const docxPages: DocxPageInput[] = [];
    let scannedPages = 0;

    for (let i = 0; i < pages.length; i++) {
      const pNum = pages[i];
      opts.onProgress?.(Math.round(15 + (i / pages.length) * 70), `Extracting text from page ${pNum}…`);
      const pg = await doc.getPage(pNum);
      try {
        const tc = await pg.getTextContent();
        const lines = groupItemsIntoLines(tc.items);
        const avgFont =
          lines.length > 0 ? lines.reduce((sum, l) => sum + l.fontSize, 0) / lines.length : 11;

        const blocks: DocxBlock[] = lines.map((l) => ({
          kind: l.fontSize >= avgFont * 1.25 && l.text.length < 110 ? "heading" : "paragraph",
          text: l.text,
        }));

        let imageBytes: Uint8Array | undefined;
        let imageWidthPx: number | undefined;
        let imageHeightPx: number | undefined;

        if (blocks.length === 0 && embedScanned) {
          scannedPages++;
          const vp = pg.getViewport({ scale: 1.5 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(vp.width));
          canvas.height = Math.max(1, Math.round(vp.height));
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await pg.render({ canvasContext: ctx, viewport: vp }).promise;
            imageWidthPx = canvas.width;
            imageHeightPx = canvas.height;
            const jpg = await canvasToBlob(canvas, "image/jpeg", 0.85);
            imageBytes = new Uint8Array(await jpg.arrayBuffer());
          }
          releaseCanvas(canvas);
        }

        docxPages.push({ blocks, imageBytes, imageWidthPx, imageHeightPx });
      } finally {
        pg.cleanup?.();
      }
    }

    opts.onProgress?.(92, "Building Word (.docx) package…");
    const { buildDocxBlob } = await import("./ooxml");
    const blob = await buildDocxBlob(docxPages, stemName(file.name));
    opts.onProgress?.(100, "Done");

    return {
      primaryBlob: blob,
      primaryUrl: URL.createObjectURL(blob),
      primaryFileName: `${stemName(file.name)}.docx`,
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      sizeBytes: blob.size,
      sizeKb: roundKb(blob.size),
      pageCount: pages.length,
      notes: [
        `Exported ${pages.length} page${pages.length > 1 ? "s" : ""} to editable Word (.docx).`,
        ...(scannedPages > 0
          ? [`${scannedPages} scanned/image-only page${scannedPages > 1 ? "s were" : " was"} embedded as sharp images inside the DOCX.`]
          : []),
      ],
    };
  } finally {
    await doc.destroy();
  }
}

/**
 * 8. PDF -> PowerPoint (.pptx)
 */
export async function convertPdfToPptx(
  file: File,
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult> {
  opts.onProgress?.(10, "Loading PDF slides…");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = await openPdfWithPdfJs(bytes);
  try {
    const pages = parsePageRange(opts.pageRange, doc.numPages);
    const scale = opts.dpiScale ?? 1.5;
    const slides = [];
    const previews: RenderedImagePage[] = [];

    for (let i = 0; i < pages.length; i++) {
      const pNum = pages[i];
      opts.onProgress?.(Math.round(15 + (i / pages.length) * 72), `Building slide ${i + 1} of ${pages.length}…`);
      const pg = await doc.getPage(pNum);
      try {
        const vp = pg.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(vp.width));
        canvas.height = Math.max(1, Math.round(vp.height));
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable.");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await pg.render({ canvasContext: ctx, viewport: vp }).promise;

        const outW = canvas.width;
        const outH = canvas.height;
        const jpgBlob = await canvasToBlob(canvas, "image/jpeg", opts.imageQuality ?? 0.88);
        releaseCanvas(canvas);

        const tc = await pg.getTextContent();
        const notesText = groupItemsIntoLines(tc.items)
          .map((l) => l.text)
          .join("\n");

        slides.push({
          imageBytes: new Uint8Array(await jpgBlob.arrayBuffer()),
          widthPx: outW,
          heightPx: outH,
          notesText,
        });
        previews.push({
          pageNumber: pNum,
          fileName: `slide-${pNum}.jpg`,
          blob: jpgBlob,
          url: URL.createObjectURL(jpgBlob),
          width: outW,
          height: outH,
          kb: roundKb(jpgBlob.size),
        });
      } finally {
        pg.cleanup?.();
      }
    }

    opts.onProgress?.(94, "Packaging PowerPoint (.pptx)…");
    const { buildPptxBlob } = await import("./ooxml");
    const blob = await buildPptxBlob(slides, stemName(file.name));
    opts.onProgress?.(100, "Done");

    return {
      primaryBlob: blob,
      primaryUrl: URL.createObjectURL(blob),
      primaryFileName: `${stemName(file.name)}.pptx`,
      mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      sizeBytes: blob.size,
      sizeKb: roundKb(blob.size),
      pageCount: slides.length,
      images: previews,
      notes: [`Built ${slides.length} slide${slides.length > 1 ? "s" : ""} with layout-accurate images and extracted Speaker Notes.`],
    };
  } finally {
    await doc.destroy();
  }
}

/**
 * 9. PDF -> Excel (.xlsx + CSV preview)
 */
export async function convertPdfToExcel(
  file: File,
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult> {
  opts.onProgress?.(10, "Opening PDF for table extraction…");
  const [XLSX, bytes] = await Promise.all([loadXlsx(), file.arrayBuffer().then((ab) => new Uint8Array(ab))]);
  const doc = await openPdfWithPdfJs(bytes);
  try {
    const pages = parsePageRange(opts.pageRange, doc.numPages);
    const wb = XLSX.utils.book_new();
    const previewTable: { sheetName: string; rows: string[][] }[] = [];
    let firstCsv = "";
    let totalRows = 0;

    for (let i = 0; i < pages.length; i++) {
      const pNum = pages[i];
      opts.onProgress?.(Math.round(15 + (i / pages.length) * 72), `Extracting tables from page ${pNum}…`);
      const pg = await doc.getPage(pNum);
      try {
        const tc = await pg.getTextContent();

        const items = tc.items
          .filter((it) => typeof it.str === "string" && it.str.trim().length > 0)
          .map((it) => ({
            text: (it.str || "").trim(),
            rawX: it.transform?.[4] ?? 0,
            x: Math.round((it.transform?.[4] ?? 0) / 8) * 8,
            y: it.transform?.[5] ?? 0,
          }));

        items.sort((a, b) => (Math.abs(b.y - a.y) > 4 ? b.y - a.y : a.rawX - b.rawX));

        const groupedRows: Array<Array<{ rawX: number; x: number; text: string }>> = [];
        let prevY = Infinity;
        for (const it of items) {
          if (Math.abs(it.y - prevY) > 5 || groupedRows.length === 0) {
            groupedRows.push([{ rawX: it.rawX, x: it.x, text: it.text }]);
            prevY = it.y;
          } else {
            groupedRows[groupedRows.length - 1].push({ rawX: it.rawX, x: it.x, text: it.text });
          }
        }

        // Discover column anchors by clustering X starts
        const allXs = items.map((it) => it.x).sort((a, b) => a - b);
        const anchors: number[] = [];
        for (const x of allXs) {
          if (anchors.length === 0 || x - anchors[anchors.length - 1] > 28) {
            anchors.push(x);
          }
        }

        const matrix: string[][] = groupedRows.map((row) => {
          // Sort cells left-to-right within each row so multi-word cells stay in natural reading order
          row.sort((a, b) => a.rawX - b.rawX);
          const cols = Array.from({ length: Math.max(1, anchors.length) }, () => "");
          for (const cell of row) {
            let bestIdx = 0;
            let bestDist = Infinity;
            for (let ai = 0; ai < anchors.length; ai++) {
              const d = Math.abs(cell.x - anchors[ai]);
              if (d < bestDist) {
                bestDist = d;
                bestIdx = ai;
              }
            }
            cols[bestIdx] = cols[bestIdx] ? `${cols[bestIdx]} ${cell.text}` : cell.text;
          }
          return cols;
        });

        totalRows += matrix.length;
        const sheetName = `Page ${pNum}`.slice(0, 31);
        const ws = XLSX.utils.aoa_to_sheet(matrix.length > 0 ? matrix : [["(No selectable text found on this page)"]]);
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
        previewTable.push({ sheetName, rows: matrix.slice(0, 40) });
        if (!firstCsv) firstCsv = XLSX.utils.sheet_to_csv(ws);
      } finally {
        pg.cleanup?.();
      }
    }

    opts.onProgress?.(94, "Generating Excel (.xlsx) workbook…");
    const xlsxBuf = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
    const blob = new Blob([xlsxBuf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const csvBlob = new Blob([firstCsv], { type: "text/csv;charset=utf-8" });
    opts.onProgress?.(100, "Done");

    return {
      primaryBlob: blob,
      primaryUrl: URL.createObjectURL(blob),
      primaryFileName: `${stemName(file.name)}.xlsx`,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      sizeBytes: blob.size,
      sizeKb: roundKb(blob.size),
      pageCount: pages.length,
      previewTable,
      csvText: firstCsv,
      csvBlobUrl: URL.createObjectURL(csvBlob),
      notes: [
        `Extracted ${totalRows} row${totalRows === 1 ? "" : "s"} across ${pages.length} worksheet${pages.length > 1 ? "s" : ""}.`,
        ...(totalRows === 0 ? ["Note: scanned image-only PDFs contain no text coordinates — run OCR first if needed."] : []),
      ],
    };
  } finally {
    await doc.destroy();
  }
}

/**
 * 10. PDF -> PDF/A-2b (XMP pdfaid:part=2, conformance=B + sRGB ICC v2.1 OutputIntent)
 */
export async function convertPdfToPdfA(
  file: File,
  opts: PdfConvertOptions = {}
): Promise<PdfConversionResult> {
  const mode: PdfAMode = opts.pdfaMode ?? "flatten";
  const [{ PDFDocument, PDFDict, PDFName, PDFString }, { buildMinimalSrgbIccProfile, buildPdfAXmpMetadata }] =
    await Promise.all([loadPdfLib(), import("./pdfa")]);
  const srcBytes = new Uint8Array(await file.arrayBuffer());
  const title = stemName(file.name);
  let targetPdf: Awaited<ReturnType<typeof PDFDocument.create>>;
  let pageCount = 0;

  if (mode === "flatten") {
    opts.onProgress?.(12, "Flattening pages to device-independent sRGB…");
    const pdfjs = await openPdfWithPdfJs(srcBytes);
    try {
      targetPdf = await PDFDocument.create();
      pageCount = pdfjs.numPages;
      const scale = opts.dpiScale ?? 2;
      for (let p = 1; p <= pdfjs.numPages; p++) {
        opts.onProgress?.(Math.round(15 + (p / pdfjs.numPages) * 65), `Embedding sRGB page ${p}/${pdfjs.numPages}…`);
        const pg = await pdfjs.getPage(p);
        try {
          const vp1 = pg.getViewport({ scale: 1 });
          const vp = pg.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(vp.width));
          canvas.height = Math.max(1, Math.round(vp.height));
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas context unavailable.");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await pg.render({ canvasContext: ctx, viewport: vp }).promise;

          const jpgBlob = await canvasToBlob(canvas, "image/jpeg", opts.imageQuality ?? 0.9);
          releaseCanvas(canvas);
          const embedded = await targetPdf.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
          const outPage = targetPdf.addPage([vp1.width, vp1.height]);
          outPage.drawImage(embedded, { x: 0, y: 0, width: vp1.width, height: vp1.height });
        } finally {
          pg.cleanup?.();
        }
      }
    } finally {
      await pdfjs.destroy();
    }
  } else {
    opts.onProgress?.(25, "Copying PDF structure & stripping actions…");
    targetPdf = await PDFDocument.load(srcBytes, { ignoreEncryption: false });
    pageCount = targetPdf.getPageCount();
  }

  opts.onProgress?.(85, "Attaching PDF/A-2b XMP & sRGB ICC OutputIntent…");
  const now = new Date();
  targetPdf.setTitle(title);
  targetPdf.setCreator("FormFit India PDF/A-2b Converter");
  targetPdf.setProducer("FormFit India (pdf-lib)");
  targetPdf.setCreationDate(now);
  targetPdf.setModificationDate(now);

  // Strip interactive scripting dictionaries from catalog, /Names, and individual pages
  targetPdf.catalog.delete(PDFName.of("OpenAction"));
  targetPdf.catalog.delete(PDFName.of("AA"));
  targetPdf.catalog.delete(PDFName.of("JS"));
  targetPdf.catalog.delete(PDFName.of("JavaScript"));
  const namesDict = targetPdf.catalog.lookup(PDFName.of("Names"));
  if (namesDict instanceof PDFDict) {
    namesDict.delete(PDFName.of("JavaScript"));
  }
  for (const page of targetPdf.getPages()) {
    page.node.delete(PDFName.of("AA"));
  }

  // Mark document structure info
  targetPdf.catalog.set(
    PDFName.of("MarkInfo"),
    targetPdf.context.obj({ Marked: true })
  );

  // Attach XMP PDF/A-2b metadata packet
  const xmpBytes = new TextEncoder().encode(buildPdfAXmpMetadata(title, now.toISOString()));
  const xmpStream = targetPdf.context.stream(xmpBytes, {
    Type: "Metadata",
    Subtype: "XML",
  });
  const xmpRef = targetPdf.context.register(xmpStream);
  targetPdf.catalog.set(PDFName.of("Metadata"), xmpRef);

  // Attach valid sRGB ICC v2.1 OutputIntent using true PDFString objects (not PDFNames)
  const iccBytes = buildMinimalSrgbIccProfile();
  const iccStream = targetPdf.context.stream(iccBytes, {
    N: 3,
    Alternate: "DeviceRGB",
  });
  const iccRef = targetPdf.context.register(iccStream);
  const outputIntentDict = targetPdf.context.obj({
    Type: PDFName.of("OutputIntent"),
    S: PDFName.of("GTS_PDFA1"),
    OutputConditionIdentifier: PDFString.of("sRGB IEC61966-2.1"),
    Info: PDFString.of("sRGB IEC61966-2.1"),
    RegistryName: PDFString.of("http://www.color.org"),
    DestOutputProfile: iccRef,
  });
  targetPdf.catalog.set(
    PDFName.of("OutputIntents"),
    targetPdf.context.obj([outputIntentDict])
  );

  const outBytes = await targetPdf.save({ useObjectStreams: false });
  const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  opts.onProgress?.(100, "Done");

  return {
    primaryBlob: blob,
    primaryUrl: URL.createObjectURL(blob),
    primaryFileName: `${title}-pdfa-2b.pdf`,
    mimeType: "application/pdf",
    sizeBytes: blob.size,
    sizeKb: roundKb(blob.size),
    pageCount,
    checks: [
      { label: "PDF/A-2b XMP Metadata", ok: true, detail: "pdfaid:part=2, pdfaid:conformance=B embedded" },
      { label: "sRGB ICC OutputIntent", ok: true, detail: "IEC 61966-2.1 ICC v2.1 RGB profile attached" },
      { label: "Scripting & Actions Stripped", ok: true, detail: "Removed OpenAction / AA / JavaScript entries" },
      {
        label: "Font Self-Containment",
        ok: mode === "flatten",
        detail:
          mode === "flatten"
            ? "Pages flattened to sRGB — zero missing font risk"
            : "Original vectors kept — ensure source fonts are embedded (verify with veraPDF)",
      },
    ],
    notes: [
      `Packaged ${pageCount} page${pageCount > 1 ? "s" : ""} as PDF/A-2b locally (${mode === "flatten" ? "font-safe raster archival" : "structure-preserving metadata"} mode).`,
      "For strict legal or government compliance filing, validate the output with veraPDF or Adobe Preflight.",
    ],
  };
}

/**
 * Generates clean in-memory sample files so every single converter can be tried in 1 click.
 */
export async function createSampleFilesForTool(toolId: PdfToolId): Promise<{ files: File[]; htmlText?: string }> {
  if (toolId === "jpg-to-pdf") {
    const [p, s] = await Promise.all([
      fetch("/samples/sample-photo.png"),
      fetch("/samples/sample-signature.png"),
    ]);
    const files: File[] = [];
    if (p.ok) files.push(new File([await p.blob()], "sample-photo.png", { type: "image/png" }));
    if (s.ok) files.push(new File([await s.blob()], "sample-signature.png", { type: "image/png" }));
    return { files };
  }

  if (toolId === "html-to-pdf") {
    const html = `<!doctype html>
<html>
<body>
  <h1>FormFit India — Sample Application Summary</h1>
  <p>This sample HTML document demonstrates private in-browser PDF conversion with tables, headings, and bullet lists.</p>
  <h2>Applicant Checklist</h2>
  <ul>
    <li>Passport photo: 200 x 230 px, 20-50 KB JPEG</li>
    <li>Signature scan: 140 x 60 px, 10-20 KB white background JPEG</li>
    <li>Documents verified locally with zero server uploads</li>
  </ul>
  <h2>Exam Preset Reference</h2>
  <table>
    <tr><th>Exam</th><th>Photo Size</th><th>KB Range</th></tr>
    <tr><td>SSC CGL / CHSL</td><td>200 x 230 px</td><td>20-50 KB</td></tr>
    <tr><td>IBPS / SBI</td><td>200 x 230 px</td><td>20-50 KB</td></tr>
    <tr><td>US Visa DS-160</td><td>600 x 600 px</td><td>Up to 240 KB</td></tr>
  </table>
</body>
</html>`;
    return {
      files: [new File([html], "sample-summary.html", { type: "text/html" })],
      htmlText: html,
    };
  }

  if (toolId === "word-to-pdf") {
    const { buildDocxBlob } = await import("./ooxml");
    const blob = await buildDocxBlob(
      [
        {
          blocks: [
            { kind: "heading", text: "FormFit India — Sample Word Document" },
            { kind: "paragraph", text: "Prepared privately in the browser with zero uploads and zero watermarks." },
            { kind: "heading", text: "Document Checklist" },
            { kind: "paragraph", text: "1. Recent passport-size color photograph against a plain light background." },
            { kind: "paragraph", text: "2. Clear signature in black or dark-blue ink on unruled white paper." },
            { kind: "paragraph", text: "3. Supporting marksheets exported cleanly under your portal's KB limit." },
          ],
        },
      ],
      "Sample Word Document"
    );
    return {
      files: [
        new File([blob], "sample-document.docx", {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }),
      ],
    };
  }

  if (toolId === "powerpoint-to-pdf") {
    const JSZip = await loadJsZip();
    const zip = new JSZip();
    zip.file(
      "[Content_Types].xml",
      `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/></Types>`
    );
    zip.file(
      "ppt/slides/slide1.xml",
      `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill></p:bgPr></p:bg><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>FormFit India PDF Suite</a:t></a:r></a:p><a:p><a:r><a:t>100% private in-browser conversion</a:t></a:r></a:p><a:p><a:r><a:t>Zero server uploads and zero watermarks</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
    );
    zip.file(
      "ppt/slides/slide2.xml",
      `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:sp><p:txBody><a:p><a:r><a:t>Quick Exam Specs</a:t></a:r></a:p><a:p><a:r><a:t>SSC Photo: 200 x 230 px (20-50 KB JPEG)</a:t></a:r></a:p><a:p><a:r><a:t>US Visa DS-160: 600 x 600 px (Max 240 KB)</a:t></a:r></a:p></p:txBody></p:sp></p:spTree></p:cSld></p:sld>`
    );
    const blob = await zip.generateAsync({
      type: "blob",
      mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });
    return {
      files: [
        new File([blob], "sample-deck.pptx", {
          type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        }),
      ],
    };
  }

  if (toolId === "excel-to-pdf") {
    const XLSX = await loadXlsx();
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ["Exam / Portal", "Photo Dimensions", "Photo KB", "Signature Dimensions", "Sig KB"],
      ["SSC CGL / CHSL", "200 x 230 px", "20 - 50 KB", "140 x 60 px", "10 - 20 KB"],
      ["UPSC OTR", "350 x 350 px", "20 - 300 KB", "350 x 150 px", "20 - 300 KB"],
      ["IBPS / SBI Banking", "200 x 230 px", "20 - 50 KB", "140 x 60 px", "10 - 20 KB"],
      ["GATE / JAM", "480 x 640 px", "10 - 200 KB", "560 x 160 px", "5 - 200 KB"],
      ["US Visa DS-160", "600 x 600 px", "Max 240 KB", "N/A", "N/A"],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, "Exam Specs");
    const arr = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
    const blob = new Blob([arr], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    return { files: [new File([blob], "sample-exam-specs.xlsx", { type: blob.type })] };
  }

  // All "Convert from PDF" tools share a crisp multi-page sample PDF
  const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
  const pdf = await PDFDocument.create();
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const reg = await pdf.embedFont(StandardFonts.Helvetica);

  const p1 = pdf.addPage([595, 842]);
  p1.drawText("FormFit India - Sample PDF Report", { x: 48, y: 780, size: 18, font: bold, color: rgb(0.08, 0.16, 0.34) });
  p1.drawText("Page 1: Common Exam Image & KB Reference", { x: 48, y: 752, size: 12, font: reg, color: rgb(0.28, 0.34, 0.44) });
  const rows = [
    ["Exam", "Dimensions", "Max KB", "Format"],
    ["SSC CGL", "200 x 230 px", "50 KB", "JPEG"],
    ["IBPS PO", "200 x 230 px", "50 KB", "JPEG"],
    ["GATE", "480 x 640 px", "200 KB", "JPEG"],
    ["US Visa", "600 x 600 px", "240 KB", "JPEG"],
  ];
  let y = 700;
  rows.forEach((r, ri) => {
    const f = ri === 0 ? bold : reg;
    p1.drawText(r[0], { x: 48, y, size: 11, font: f });
    p1.drawText(r[1], { x: 180, y, size: 11, font: f });
    p1.drawText(r[2], { x: 330, y, size: 11, font: f });
    p1.drawText(r[3], { x: 440, y, size: 11, font: f });
    y -= 26;
  });

  const p2 = pdf.addPage([595, 842]);
  p2.drawText("Page 2: Verification & Privacy Notes", { x: 48, y: 780, size: 16, font: bold, color: rgb(0.08, 0.16, 0.34) });
  p2.drawText("All conversions run locally inside your browser using HTML5 Canvas, pdf-lib, and PDF.js.", { x: 48, y: 746, size: 11, font: reg });
  p2.drawText("No files are uploaded to any server. Always verify active exam notifications.", { x: 48, y: 724, size: 11, font: reg });

  const outBytes = await pdf.save();
  return {
    files: [new File([new Uint8Array(outBytes)], "sample-report.pdf", { type: "application/pdf" })],
  };
}
