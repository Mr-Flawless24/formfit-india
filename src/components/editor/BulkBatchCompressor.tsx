"use client";

import { useEffect, useRef, useState } from "react";
import { decodeImageInput, processImageOutput } from "@/lib/image/pipeline";
import { getDefaultSettingsForMode } from "@/lib/presets";
import type { OutputFormat, ProcessedOutput } from "@/lib/types";

interface BatchItem {
  id: string;
  fileName: string;
  originalKb: number;
  output: ProcessedOutput;
}

export function BulkBatchCompressor() {
  const [maxKb, setMaxKb] = useState(50);
  const [maxEdge, setMaxEdge] = useState(1000);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [items, setItems] = useState<BatchItem[]>([]);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, []);

  const processFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;

    setProcessing(true);
    setErrorMsg(null);
    const base = getDefaultSettingsForMode("compress", "compress-under-50kb");
    const nextSettings = {
      ...base,
      width: maxEdge,
      height: maxEdge,
      maxKb,
      minKb: 0,
      format,
    };

    const nextItems: BatchItem[] = [];
    for (const file of list) {
      const decoded = await decodeImageInput(file, file.name);
      if (!decoded.ok) {
        setErrorMsg(decoded.message);
        continue;
      }
      const out = await processImageOutput(decoded.source, nextSettings);
      urlsRef.current.push(out.url);
      nextItems.push({
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        fileName: file.name,
        originalKb: Math.round((file.size / 1024) * 10) / 10,
        output: out,
      });
    }
    setItems((prev) => [...prev, ...nextItems]);
    setProcessing(false);
  };

  const loadSampleBatch = async () => {
    setProcessing(true);
    try {
      const [pResp, sResp] = await Promise.all([
        fetch("/samples/sample-photo.png"),
        fetch("/samples/sample-signature.png"),
      ]);
      const files: File[] = [];
      if (pResp.ok) {
        files.push(new File([await pResp.blob()], "sample-photo.png", { type: "image/png" }));
      }
      if (sResp.ok) {
        files.push(new File([await sResp.blob()], "sample-signature.png", { type: "image/png" }));
      }
      await processFiles(files);
    } finally {
      setProcessing(false);
    }
  };

  const downloadOne = (item: BatchItem) => {
    const ext =
      item.output.format === "image/png"
        ? "png"
        : item.output.format === "image/webp"
        ? "webp"
        : "jpg";
    const stem = item.fileName.replace(/\.[^.]+$/, "");
    const a = document.createElement("a");
    a.href = item.output.url;
    a.download = `${stem}-${item.output.kb}kb.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const downloadAll = () => {
    items.forEach((item, idx) => {
      window.setTimeout(() => downloadOne(item), idx * 180);
    });
  };

  return (
    <section
      aria-label="Bulk multi-image KB compressor"
      className="rounded-2xl border border-line bg-surface p-5 shadow-card"
    >
      <input
        ref={fileRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/*"
        className="sr-only"
        aria-label="Select multiple images to resize in KB"
        onChange={(e) => {
          if (e.target.files) void processFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="bulk-max-kb" className="block text-xs font-semibold text-inksoft">
            Target Max KB (All Images)
          </label>
          <input
            id="bulk-max-kb"
            type="number"
            min={5}
            max={5000}
            value={maxKb}
            onChange={(e) => setMaxKb(Math.max(5, Number(e.target.value) || 50))}
            className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink"
          />
          <div className="mt-1.5 flex flex-wrap gap-1">
            {[20, 50, 100, 200].map((kb) => (
              <button
                key={kb}
                type="button"
                onClick={() => setMaxKb(kb)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  maxKb === kb
                    ? "bg-indigo text-white"
                    : "bg-canvas text-inksoft ring-1 ring-line hover:text-ink"
                }`}
              >
                {kb} KB
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="bulk-max-edge" className="block text-xs font-semibold text-inksoft">
            Max Edge Dimension (px)
          </label>
          <input
            id="bulk-max-edge"
            type="number"
            min={100}
            max={4096}
            value={maxEdge}
            onChange={(e) => setMaxEdge(Math.max(100, Number(e.target.value) || 1000))}
            className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink"
          />
        </div>

        <div>
          <label htmlFor="bulk-format" className="block text-xs font-semibold text-inksoft">
            Output Format
          </label>
          <select
            id="bulk-format"
            value={format}
            onChange={(e) => setFormat(e.target.value as OutputFormat)}
            className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink"
          >
            <option value="image/jpeg">JPEG / JPG</option>
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void processFiles(e.dataTransfer.files);
        }}
        className="mt-5 rounded-xl border-2 border-dashed border-stone-300 bg-canvas p-6 text-center"
      >
        <p className="text-sm font-bold text-ink">
          {processing
            ? "Compressing multiple images to exact KB..."
            : "Drop multiple JPG, PNG, or WebP images here"}
        </p>
        <p className="mt-1 text-xs text-inksoft">
          Runs 100% inside your browser—convert MB to KB across multiple files in parallel.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            disabled={processing}
            onClick={() => fileRef.current?.click()}
            className="min-h-[42px] rounded-xl bg-indigo px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-deep disabled:opacity-50"
          >
            + Select Multiple Images
          </button>
          <button
            type="button"
            disabled={processing}
            onClick={() => void loadSampleBatch()}
            className="min-h-[42px] rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-stone-50"
          >
            Test Batch (2 Sample Images)
          </button>
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="mt-3 text-xs font-medium text-red-700">
          {errorMsg}
        </p>
      )}

      {items.length > 0 && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-inksoft">
              Compressed Queue ({items.length})
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={downloadAll}
                className="min-h-[36px] rounded-lg bg-indigo px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-deep"
              >
                Download All ({items.length})
              </button>
              <button
                type="button"
                onClick={() => setItems([])}
                className="min-h-[36px] rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-inksoft hover:text-ink"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="divide-y divide-line rounded-xl border border-line bg-canvas">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink">{item.fileName}</p>
                  <p className="text-inksoft">
                    {item.originalKb} KB → <strong>{item.output.kb} KB</strong> •{" "}
                    {item.output.width}×{item.output.height} px •{" "}
                    {item.output.feasibility.feasible ? "Verified ✓" : "Closest match"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadOne(item)}
                  className="rounded-lg border border-indigo/30 bg-indigo-soft px-3 py-1.5 text-xs font-semibold text-indigo-deep hover:bg-indigo hover:text-white"
                >
                  Download ({item.output.kb} KB)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
