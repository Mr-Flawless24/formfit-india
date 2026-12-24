"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PdfToolId } from "@/lib/pdf/catalog";
import { getPdfTool } from "@/lib/pdf/catalog";
import {
  convertExcelToPdf,
  convertHtmlToPdf,
  convertImagesToPdf,
  convertPdfToExcel,
  convertPdfToImages,
  convertPdfToPdfA,
  convertPdfToPptx,
  convertPdfToWord,
  convertPptxToPdf,
  convertWordToPdf,
  createSampleFilesForTool,
  inspectSpreadsheetSheets,
  type MarginChoice,
  type OrientationChoice,
  type PageSizeChoice,
  type PdfAMode,
  type PdfConversionResult,
  type PdfImageFormat,
} from "@/lib/pdf/converters";
import { PdfToolIcon } from "./PdfToolIcon";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function triggerBlobDownload(url: string, fileName: string): void {
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function sanitizePreviewHtml(raw: string): string {
  if (typeof DOMParser !== "undefined") {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, "text/html");
    const blockedTags = [
      "script",
      "iframe",
      "object",
      "embed",
      "applet",
      "base",
      "meta",
      "link",
      "form",
      "svg",
      "math",
      "template",
    ];
    for (const tag of blockedTags) {
      doc.querySelectorAll(tag).forEach((el) => el.remove());
    }
    const urlAttrs = new Set(["href", "src", "action", "formaction", "xlink:href", "poster"]);
    doc.querySelectorAll("*").forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        const val = attr.value.trim();
        if (name.startsWith("on") || name === "srcdoc") {
          el.removeAttribute(attr.name);
        } else if (urlAttrs.has(name)) {
          const normalized = val.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
          if (
            normalized.startsWith("javascript:") ||
            normalized.startsWith("vbscript:") ||
            (normalized.startsWith("data:") && !normalized.startsWith("data:image/"))
          ) {
            el.removeAttribute(attr.name);
          }
        }
      }
    });
    return doc.body.innerHTML;
  }
  return raw
    .replace(/<(script|iframe|object|embed|applet|base|meta|link|form|svg|math|template)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|object|embed|base|meta|link)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\b(?:href|src|action|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript):[^"]*"|'\s*(?:javascript|vbscript):[^']*')/gi, "");
}

function printHtmlDocument(html: string, title: string): void {
  const safeBody = sanitizePreviewHtml(html);
  const win = window.open("", "_blank", "noopener,noreferrer");
  if (!win) return;
  win.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${title.replace(/[<>&"]/g, "")}</title>
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 24px; line-height: 1.5; }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; font-size: 13px; }
  th { background: #f1f5f9; }
  img { max-width: 100%; height: auto; }
  @media print { body { margin: 12mm; } }
</style>
</head>
<body>${safeBody}</body>
</html>`);
  win.document.close();
  win.focus();
  win.setTimeout(() => win.print(), 250);
}

const DEFAULT_HTML_STARTER = `<h1>Document Title</h1>
<p>Paste your HTML or upload an .html file to preview and export a clean PDF privately in your browser.</p>
<ul>
  <li>Zero server uploads</li>
  <li>Scripts disabled in preview sandbox</li>
  <li>Print / Save Vector PDF option supported</li>
</ul>`;

export function PdfConverterApp({ toolId }: { toolId: PdfToolId }) {
  const tool = useMemo(() => getPdfTool(toolId), [toolId]);

  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [htmlInput, setHtmlInput] = useState(toolId === "html-to-pdf" ? DEFAULT_HTML_STARTER : "");
  const [sheets, setSheets] = useState<string[]>([]);
  const [selectedSheets, setSelectedSheets] = useState<string[]>([]);

  // Contextual settings
  const [pageSize, setPageSize] = useState<PageSizeChoice>(toolId === "jpg-to-pdf" ? "a4" : "a4");
  const [orientation, setOrientation] = useState<OrientationChoice>(
    toolId === "excel-to-pdf" ? "landscape" : toolId === "jpg-to-pdf" ? "auto" : "portrait"
  );
  const [margins, setMargins] = useState<MarginChoice>("small");
  const [quality, setQuality] = useState(toolId === "pdf-to-pdfa" ? 90 : 86);
  const [maxKb, setMaxKb] = useState(0);
  const [dpiScale, setDpiScale] = useState(toolId === "pdf-to-pdfa" ? 2 : 1.5);
  const [imageFormat, setImageFormat] = useState<PdfImageFormat>("image/jpeg");
  const [pageRange, setPageRange] = useState("");
  const [gridlines, setGridlines] = useState(true);
  const [pdfaMode, setPdfaMode] = useState<PdfAMode>("flatten");
  const [embedScanned, setEmbedScanned] = useState(true);

  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PdfConversionResult | null>(null);
  const [wordPreviewHtml, setWordPreviewHtml] = useState<string | null>(null);
  const [pptxPreviewSlides, setPptxPreviewSlides] = useState<
    Array<{ index: number; title: string; url: string }>
  >([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  const trackUrl = (u?: string) => {
    if (u) urlsRef.current.push(u);
  };

  const revokePreviousOutputs = useCallback(() => {
    for (const u of urlsRef.current) URL.revokeObjectURL(u);
    urlsRef.current = [];
  }, []);

  useEffect(() => {
    return () => revokePreviousOutputs();
  }, [revokePreviousOutputs]);

  const handleFilesSelected = useCallback(
    async (incoming: FileList | File[]) => {
      const list = Array.from(incoming);
      if (list.length === 0) return;
      revokePreviousOutputs();
      setErrorMsg(null);
      setResult(null);
      setWordPreviewHtml(null);
      setPptxPreviewSlides([]);

      if (toolId === "html-to-pdf") {
        const text = await list[0].text();
        setHtmlInput(text);
        setFiles([list[0]]);
        return;
      }

      if (tool.multiple) {
        setFiles((prev) => [...prev, ...list]);
      } else {
        setFiles([list[0]]);
      }

      if (toolId === "excel-to-pdf") {
        try {
          const names = await inspectSpreadsheetSheets(list[0]);
          setSheets(names);
          setSelectedSheets(names);
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : "Could not read spreadsheet tabs.");
        }
      }
    },
    [revokePreviousOutputs, tool.multiple, toolId]
  );

  const loadSample = async () => {
    setErrorMsg(null);
    setBusy(true);
    setProgressLabel("Preparing sample file…");
    try {
      const sample = await createSampleFilesForTool(toolId);
      if (sample.htmlText !== undefined) {
        setHtmlInput(sample.htmlText);
      }
      revokePreviousOutputs();
      setFiles(sample.files);
      setResult(null);
      setWordPreviewHtml(null);
      setPptxPreviewSlides([]);
      if (toolId === "excel-to-pdf" && sample.files[0]) {
        const names = await inspectSpreadsheetSheets(sample.files[0]);
        setSheets(names);
        setSelectedSheets(names);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load sample file.");
    } finally {
      setBusy(false);
      setProgressLabel("");
    }
  };

  const moveFile = (index: number, delta: -1 | 1) => {
    setFiles((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) {
        revokePreviousOutputs();
        setResult(null);
        setWordPreviewHtml(null);
        setPptxPreviewSlides([]);
        setSheets([]);
        setSelectedSheets([]);
      }
      return next;
    });
  };

  const runConvert = async () => {
    if (toolId !== "html-to-pdf" && files.length === 0) {
      setErrorMsg(`Please upload a file (or click "${tool.sampleLabel}") first.`);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setProgress(5);
    setProgressLabel("Starting local conversion…");
    revokePreviousOutputs();
    setResult(null);
    setWordPreviewHtml(null);
    setPptxPreviewSlides([]);

    const onProgress = (pct: number, label: string) => {
      setProgress(pct);
      setProgressLabel(label);
    };

    try {
      let res: PdfConversionResult;
      if (toolId === "jpg-to-pdf") {
        res = await convertImagesToPdf(files, {
          pageSize,
          orientation,
          margins,
          imageQuality: quality / 100,
          maxKbPerPage: maxKb,
          onProgress,
        });
      } else if (toolId === "word-to-pdf") {
        const w = await convertWordToPdf(files[0], {
          pageSize,
          orientation,
          margins,
          onProgress,
        });
        setWordPreviewHtml(w.previewHtml);
        res = w;
      } else if (toolId === "powerpoint-to-pdf") {
        const p = await convertPptxToPdf(files[0], {
          dpiScale,
          imageQuality: quality / 100,
          onProgress,
        });
        p.previewSlides.forEach((s) => trackUrl(s.url));
        setPptxPreviewSlides(p.previewSlides);
        res = p;
      } else if (toolId === "excel-to-pdf") {
        res = await convertExcelToPdf(files[0], {
          pageSize,
          orientation,
          margins,
          selectedSheets,
          gridlines,
          onProgress,
        });
      } else if (toolId === "html-to-pdf") {
        res = await convertHtmlToPdf(htmlInput, files[0]?.name || "document.html", {
          pageSize,
          orientation,
          margins,
          onProgress,
        });
      } else if (toolId === "pdf-to-jpg") {
        res = await convertPdfToImages(files[0], {
          dpiScale,
          imageFormat,
          imageQuality: quality / 100,
          maxKbPerPage: maxKb,
          pageRange,
          onProgress,
        });
      } else if (toolId === "pdf-to-word") {
        res = await convertPdfToWord(files[0], {
          pageRange,
          embedImagesForScanned: embedScanned,
          onProgress,
        });
      } else if (toolId === "pdf-to-powerpoint") {
        res = await convertPdfToPptx(files[0], {
          dpiScale,
          imageQuality: quality / 100,
          pageRange,
          onProgress,
        });
      } else if (toolId === "pdf-to-excel") {
        res = await convertPdfToExcel(files[0], {
          pageRange,
          onProgress,
        });
      } else {
        res = await convertPdfToPdfA(files[0], {
          pdfaMode,
          dpiScale,
          imageQuality: quality / 100,
          onProgress,
        });
      }

      trackUrl(res.primaryUrl);
      trackUrl(res.csvBlobUrl);
      res.images?.forEach((img) => trackUrl(img.url));
      setResult(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Conversion failed. Check the file format and try again.");
    } finally {
      setBusy(false);
    }
  };

  const resetAll = () => {
    revokePreviousOutputs();
    setFiles([]);
    setSheets([]);
    setSelectedSheets([]);
    setResult(null);
    setWordPreviewHtml(null);
    setPptxPreviewSlides([]);
    setErrorMsg(null);
    setProgress(0);
    setProgressLabel("");
    if (toolId === "html-to-pdf") setHtmlInput(DEFAULT_HTML_STARTER);
  };

  const toggleSheet = (name: string) => {
    setSelectedSheets((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const sanitizedHtmlPreview = useMemo(() => sanitizePreviewHtml(htmlInput), [htmlInput]);

  return (
    <section
      aria-label={`${tool.shortLabel} converter workspace`}
      className="grid gap-6 lg:grid-cols-[1.55fr_1fr]"
    >
      {/* Hidden accessible file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={tool.accept}
        multiple={tool.multiple}
        className="sr-only"
        aria-label={`Upload files for ${tool.shortLabel}`}
        onChange={(e) => {
          if (e.target.files) void handleFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />

      {/* LEFT / MAIN WORKSPACE */}
      <div className="space-y-5">
        {/* Dropzone card */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files?.length) {
              void handleFilesSelected(e.dataTransfer.files);
            }
          }}
          className={`rounded-2xl border-2 border-dashed p-6 transition ${
            dragActive
              ? "border-indigo bg-indigo-soft/50"
              : "border-line bg-surface hover:border-indigo/60"
          }`}
        >
          <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3.5">
              <PdfToolIcon tool={tool} size="lg" />
              <div>
                <p className="text-sm font-bold text-ink">
                  {files.length > 0
                    ? `${files.length} file${files.length > 1 ? "s" : ""} ready to convert`
                    : `Drop ${tool.multiple ? "file(s)" : "your file"} here`}
                </p>
                <p className="mt-0.5 text-xs text-inksoft">
                  100% local browser processing • Output: {tool.outputLabel}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-center sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] whitespace-nowrap rounded-xl bg-indigo px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
              >
                {tool.multiple ? "Add File(s)" : "Choose File"}
              </button>
              <button
                type="button"
                onClick={() => void loadSample()}
                disabled={busy}
                className="min-h-[42px] whitespace-nowrap rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-raised disabled:opacity-50"
              >
                {tool.sampleLabel}
              </button>
            </div>
          </div>

          {/* File queue */}
          {files.length > 0 && (
            <ul className="mt-5 divide-y divide-line rounded-xl border border-line bg-canvas/80">
              {files.map((f, idx) => (
                <li
                  key={`${f.name}-${idx}-${f.size}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">
                      {tool.multiple ? `${idx + 1}. ` : ""}
                      {f.name}
                    </p>
                    <p className="text-[11px] text-inksoft">{formatSize(f.size)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {tool.multiple && files.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => moveFile(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${f.name} up`}
                          className="rounded-lg border border-line px-2 py-1 text-[11px] font-semibold text-ink hover:bg-raised disabled:opacity-35"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveFile(idx, 1)}
                          disabled={idx === files.length - 1}
                          aria-label={`Move ${f.name} down`}
                          className="rounded-lg border border-line px-2 py-1 text-[11px] font-semibold text-ink hover:bg-raised disabled:opacity-35"
                        >
                          ↓
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      aria-label={`Remove ${f.name}`}
                      className="rounded-lg border border-line px-2 py-1 text-[11px] font-semibold text-red-300 hover:bg-red-950/40"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Dedicated HTML Editor + Safe Sandboxed Preview */}
        {toolId === "html-to-pdf" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
              <label htmlFor="html-source-input" className="text-xs font-bold uppercase tracking-wider text-inksoft">
                HTML Source Markup
              </label>
              <textarea
                id="html-source-input"
                value={htmlInput}
                onChange={(e) => setHtmlInput(e.target.value)}
                spellCheck={false}
                rows={12}
                className="mt-2 w-full rounded-xl border border-line bg-canvas p-3 font-mono text-xs leading-relaxed text-ink focus:border-indigo focus:outline-none"
              />
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
              <p className="text-xs font-bold uppercase tracking-wider text-inksoft">
                Sandboxed Preview (Scripts Disabled)
              </p>
              <iframe
                title="Sanitized HTML preview"
                sandbox=""
                srcDoc={`<!doctype html><html><head><style>body{font-family:system-ui,sans-serif;color:#0f172a;padding:12px;font-size:13px;line-height:1.5;margin:0;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #cbd5e1;padding:4px 8px;text-align:left;}</style></head><body>${sanitizedHtmlPreview}</body></html>`}
                className="mt-2 h-[270px] w-full rounded-xl border border-line bg-white"
              />
            </div>
          </div>
        )}

        {/* Excel worksheet picker */}
        {toolId === "excel-to-pdf" && sheets.length > 0 && (
          <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
            <p className="text-xs font-bold uppercase tracking-wider text-inksoft">
              Worksheets to Export ({selectedSheets.length}/{sheets.length})
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {sheets.map((name) => {
                const active = selectedSheets.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleSheet(name)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-indigo bg-indigo-soft text-indigo-deep"
                        : "border-line bg-canvas text-inksoft hover:text-ink"
                    }`}
                  >
                    {active ? "✓ " : ""}
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Error alert */}
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-xs leading-relaxed text-red-200"
          >
            {errorMsg}
          </div>
        )}

        {/* Progress indicator */}
        {busy && (
          <div
            aria-live="polite"
            className="rounded-2xl border border-indigo/35 bg-surface p-4 shadow-card"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-ink">
              <span>{progressLabel || "Converting locally…"}</span>
              <span>{progress}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas">
              <div
                className="h-full rounded-full bg-indigo transition-all duration-200"
                style={{ width: `${Math.max(4, progress)}%` }}
              />
            </div>
          </div>
        )}

        {/* Result summary & downloads */}
        {result && (
          <div
            data-testid="pdf-conversion-result"
            className="space-y-4 rounded-2xl border border-emerald-500/40 bg-surface p-5 shadow-card"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Ready • Processed 100% Locally
                </p>
                <p className="mt-0.5 text-sm font-bold text-ink">{result.primaryFileName}</p>
                <p className="mt-0.5 text-xs text-inksoft">
                  {result.pageCount} page{result.pageCount > 1 ? "s" : ""} • {formatSize(result.sizeBytes)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(result.primaryUrl, result.primaryFileName)}
                  className="min-h-[42px] rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Download {result.primaryFileName.split(".").pop()?.toUpperCase()}
                </button>
                {result.csvBlobUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        result.csvBlobUrl!,
                        result.primaryFileName.replace(/\.xlsx$/i, ".csv")
                      )
                    }
                    className="min-h-[42px] rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-raised"
                  >
                    Download CSV
                  </button>
                )}
                {(toolId === "word-to-pdf" || toolId === "html-to-pdf") && (
                  <button
                    type="button"
                    onClick={() =>
                      printHtmlDocument(
                        toolId === "word-to-pdf" ? wordPreviewHtml || "" : htmlInput,
                        result.primaryFileName
                      )
                    }
                    className="min-h-[42px] rounded-xl border border-indigo/40 bg-indigo-soft px-3.5 py-2 text-xs font-semibold text-indigo-deep hover:bg-indigo hover:text-white"
                  >
                    Print / Save Vector PDF
                  </button>
                )}
              </div>
            </div>

            {/* Honest notes */}
            {result.notes.length > 0 && (
              <ul className="space-y-1 text-xs text-inksoft">
                {result.notes.map((n) => (
                  <li key={n}>• {n}</li>
                ))}
              </ul>
            )}

            {/* PDF/A archival checklist */}
            {result.checks && result.checks.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2">
                {result.checks.map((c) => (
                  <div
                    key={c.label}
                    className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs"
                  >
                    <p className={`font-bold ${c.ok ? "text-emerald-400" : "text-amber-300"}`}>
                      {c.ok ? "✓ " : "⚠ "}
                      {c.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-inksoft">{c.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Rendered page/slide thumbnails */}
            {result.images && result.images.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold text-inksoft">
                  Rendered Page Previews ({result.images.length})
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {result.images.map((img) => (
                    <figure
                      key={img.fileName}
                      className="overflow-hidden rounded-xl border border-line bg-canvas p-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={`Converted page ${img.pageNumber}`}
                        className="aspect-[3/4] w-full rounded-lg bg-white object-contain"
                      />
                      <figcaption className="mt-2 flex items-center justify-between gap-1 text-[11px] text-inksoft">
                        <span>
                          P{img.pageNumber} • {img.kb} KB
                        </span>
                        <button
                          type="button"
                          onClick={() => triggerBlobDownload(img.url, img.fileName)}
                          className="font-semibold text-indigo hover:underline"
                        >
                          Save
                        </button>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {/* PowerPoint slide previews */}
            {pptxPreviewSlides.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold text-inksoft">
                  Slide Previews ({pptxPreviewSlides.length})
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {pptxPreviewSlides.map((sl) => (
                    <figure
                      key={sl.index}
                      className="overflow-hidden rounded-xl border border-line bg-canvas p-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sl.url}
                        alt={`Slide ${sl.index}: ${sl.title}`}
                        className="aspect-video w-full rounded-lg bg-white object-contain"
                      />
                      <figcaption className="mt-1.5 truncate text-[11px] text-inksoft">
                        Slide {sl.index}: {sl.title}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {/* Spreadsheet / Table preview */}
            {result.previewTable && result.previewTable.length > 0 && (
              <div className="space-y-3">
                {result.previewTable.slice(0, 2).map((sheet) => (
                  <div key={sheet.sheetName} className="overflow-x-auto rounded-xl border border-line bg-canvas">
                    <p className="border-b border-line px-3 py-1.5 text-[11px] font-bold text-ink">
                      {sheet.sheetName} (showing up to 40 rows)
                    </p>
                    <table className="w-full text-left text-[11px]">
                      <tbody>
                        {sheet.rows.slice(0, 12).map((row, ri) => (
                          <tr
                            key={ri}
                            className={ri === 0 ? "bg-raised font-semibold text-ink" : "border-t border-line/60 text-inksoft"}
                          >
                            {row.slice(0, 8).map((cell, ci) => (
                              <td key={ci} className="whitespace-nowrap px-2.5 py-1.5">
                                {cell || "—"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Word live HTML preview */}
        {wordPreviewHtml && (
          <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-inksoft">
              Extracted Document Preview
            </p>
            <iframe
              title="Word document preview"
              sandbox=""
              srcDoc={`<!doctype html><html><head><style>body{font-family:system-ui,sans-serif;color:#0f172a;padding:16px;font-size:13px;line-height:1.55;margin:0;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #cbd5e1;padding:5px 8px;}</style></head><body>${sanitizePreviewHtml(wordPreviewHtml)}</body></html>`}
              className="h-[300px] w-full rounded-xl border border-line bg-white"
            />
          </div>
        )}
      </div>

      {/* RIGHT / CONTROLS PANEL */}
      <aside className="h-fit space-y-5 rounded-2xl border border-line bg-surface p-5 shadow-card lg:sticky lg:top-24">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
          <h2 className="text-sm font-bold text-ink">{tool.shortLabel} Settings</h2>
          {(files.length > 0 || result) && (
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-semibold text-inksoft hover:text-indigo"
            >
              Reset
            </button>
          )}
        </div>

        {/* Page Size / Orientation / Margins for document-to-PDF tools */}
        {(toolId === "jpg-to-pdf" ||
          toolId === "word-to-pdf" ||
          toolId === "excel-to-pdf" ||
          toolId === "html-to-pdf") && (
          <div className="space-y-3 text-xs">
            <div>
              <label htmlFor="pdf-page-size" className="block font-semibold text-inksoft">
                Page Size
              </label>
              <select
                id="pdf-page-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PageSizeChoice)}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink"
              >
                {toolId === "jpg-to-pdf" && <option value="auto">Auto (Match Image Size)</option>}
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
              </select>
            </div>

            <div>
              <label htmlFor="pdf-orientation" className="block font-semibold text-inksoft">
                Orientation
              </label>
              <select
                id="pdf-orientation"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as OrientationChoice)}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink"
              >
                {toolId === "jpg-to-pdf" && <option value="auto">Auto (Per Image)</option>}
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>

            <div>
              <label htmlFor="pdf-margins" className="block font-semibold text-inksoft">
                Margins
              </label>
              <select
                id="pdf-margins"
                value={margins}
                onChange={(e) => setMargins(e.target.value as MarginChoice)}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink"
              >
                <option value="none">None (Full Bleed)</option>
                <option value="small">Small (Standard)</option>
                <option value="big">Wide Margin</option>
              </select>
            </div>
          </div>
        )}

        {/* Excel gridlines */}
        {toolId === "excel-to-pdf" && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              checked={gridlines}
              onChange={(e) => setGridlines(e.target.checked)}
              className="h-4 w-4 rounded border-line"
            />
            <span>Draw cell borders &amp; alternating row shading</span>
          </label>
        )}

        {/* PDF -> JPG format */}
        {toolId === "pdf-to-jpg" && (
          <div className="space-y-3 text-xs">
            <div>
              <label htmlFor="pdf-img-format" className="block font-semibold text-inksoft">
                Output Image Format
              </label>
              <select
                id="pdf-img-format"
                value={imageFormat}
                onChange={(e) => setImageFormat(e.target.value as PdfImageFormat)}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink"
              >
                <option value="image/jpeg">JPG / JPEG (Smallest Size)</option>
                <option value="image/png">PNG (Lossless Sharp Text)</option>
                <option value="image/webp">WebP (Modern Compact)</option>
              </select>
            </div>
          </div>
        )}

        {/* PDF/A Mode */}
        {toolId === "pdf-to-pdfa" && (
          <div className="space-y-2 text-xs">
            <label htmlFor="pdfa-mode" className="block font-semibold text-inksoft">
              Archival Conversion Mode
            </label>
            <select
              id="pdfa-mode"
              value={pdfaMode}
              onChange={(e) => setPdfaMode(e.target.value as PdfAMode)}
              className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink"
            >
              <option value="flatten">Font-Safe Raster sRGB (Recommended)</option>
              <option value="metadata">Structure-Preserving PDF/A-2b Metadata</option>
            </select>
          </div>
        )}

        {/* DPI / Scale control */}
        {(toolId === "pdf-to-jpg" ||
          toolId === "pdf-to-powerpoint" ||
          toolId === "powerpoint-to-pdf" ||
          (toolId === "pdf-to-pdfa" && pdfaMode === "flatten")) && (
          <div className="text-xs">
            <label htmlFor="pdf-dpi-scale" className="block font-semibold text-inksoft">
              Render Sharpness (DPI Scale)
            </label>
            <select
              id="pdf-dpi-scale"
              value={dpiScale}
              onChange={(e) => setDpiScale(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink"
            >
              <option value={1}>1× Standard (Fastest / Smallest)</option>
              <option value={1.5}>1.5× Crisp (Recommended)</option>
              <option value={2}>2× Print HD (~150 DPI)</option>
              <option value={3}>3× Ultra Sharp (~220 DPI)</option>
            </select>
          </div>
        )}

        {/* Image quality slider + optional Max KB cap */}
        {(toolId === "jpg-to-pdf" ||
          toolId === "powerpoint-to-pdf" ||
          toolId === "pdf-to-powerpoint" ||
          (toolId === "pdf-to-jpg" && imageFormat !== "image/png") ||
          (toolId === "pdf-to-pdfa" && pdfaMode === "flatten")) && (
          <div className="space-y-3 text-xs">
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="pdf-quality" className="font-semibold text-inksoft">
                  Image Quality
                </label>
                <span className="font-bold text-ink">{quality}%</span>
              </div>
              <input
                id="pdf-quality"
                type="range"
                min={35}
                max={95}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-1.5 w-full"
              />
            </div>

            {(toolId === "jpg-to-pdf" || toolId === "pdf-to-jpg") && (
              <div>
                <label htmlFor="pdf-max-kb" className="block font-semibold text-inksoft">
                  Optional Max KB per Page (0 = Off)
                </label>
                <input
                  id="pdf-max-kb"
                  type="number"
                  min={0}
                  max={5000}
                  value={maxKb}
                  onChange={(e) => setMaxKb(Math.max(0, Number(e.target.value) || 0))}
                  placeholder="e.g. 100 or 200"
                  className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink"
                />
              </div>
            )}
          </div>
        )}

        {/* Page Range for From-PDF tools (except PDF/A whole doc) */}
        {(toolId === "pdf-to-jpg" ||
          toolId === "pdf-to-word" ||
          toolId === "pdf-to-powerpoint" ||
          toolId === "pdf-to-excel") && (
          <div className="text-xs">
            <label htmlFor="pdf-page-range" className="block font-semibold text-inksoft">
              Page Range (blank = all pages)
            </label>
            <input
              id="pdf-page-range"
              type="text"
              value={pageRange}
              onChange={(e) => setPageRange(e.target.value)}
              placeholder="e.g. 1-3, 5"
              className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink"
            />
          </div>
        )}

        {/* Scanned PDF image fallback for PDF -> Word */}
        {toolId === "pdf-to-word" && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              checked={embedScanned}
              onChange={(e) => setEmbedScanned(e.target.checked)}
              className="h-4 w-4 rounded border-line"
            />
            <span>Embed page image when a PDF page is scanned</span>
          </label>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={() => void runConvert()}
          className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-indigo px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-deep disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          {busy ? "Converting…" : `Convert ${tool.shortLabel}`}
        </button>

        <div className="rounded-xl border border-line/80 bg-canvas/70 p-3.5 text-[11px] leading-relaxed text-inksoft">
          <p className="font-bold text-ink">🔒 100% Private Browser Engine</p>
          <p className="mt-1">
            Your files stay strictly in local device memory. No account, no watermark, and
            zero server uploads.
          </p>
        </div>
      </aside>
    </section>
  );
}
