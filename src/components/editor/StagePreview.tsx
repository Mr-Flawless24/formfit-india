"use client";

import { useEffect, useRef, useState } from "react";
import type { DecodedSource } from "@/lib/image/pipeline";
import { clamp, renderSourceToCanvas } from "@/lib/image/render";
import type { EditorSettings, ProcessedOutput } from "@/lib/types";

interface StagePreviewProps {
  source: DecodedSource;
  settings: EditorSettings;
  output: ProcessedOutput | null;
  processing: boolean;
  inspect100: boolean;
  onToggleInspect100: () => void;
  onUpdateSettings: (patch: Partial<EditorSettings>) => void;
  onResetFraming: () => void;
  onChangeImage: () => void;
}

export function StagePreview({
  source,
  settings,
  output,
  processing,
  inspect100,
  onToggleInspect100,
  onUpdateSettings,
  onResetFraming,
  onChangeImage,
}: StagePreviewProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const lastDragRef = useRef<{ x: number; y: number } | null>(null);
  const pendingPanRef = useRef<{ panX: number; panY: number }>({
    panX: settings.panX,
    panY: settings.panY,
  });
  pendingPanRef.current = { panX: settings.panX, panY: settings.panY };
  const rafPatchRef = useRef<Partial<EditorSettings> | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const [showPhotoGuide, setShowPhotoGuide] = useState(true);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  const scheduleUpdate = (patch: Partial<EditorSettings>) => {
    rafPatchRef.current = { ...(rafPatchRef.current || {}), ...patch };
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const toApply = rafPatchRef.current;
      rafPatchRef.current = null;
      if (toApply) onUpdateSettings(toApply);
    });
  };

  // Draw live preview canvas whenever source or framing/flatten settings change
  useEffect(() => {
    const target = previewCanvasRef.current;
    if (!target || inspect100) return;

    const rendered = renderSourceToCanvas(source.canvas, settings, {
      forceFlatten: settings.flattenPreview,
    });
    target.width = rendered.width;
    target.height = rendered.height;
    const ctx = target.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, target.width, target.height);
    ctx.drawImage(rendered, 0, 0);
  }, [source, settings, inspect100]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (inspect100) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      lastDragRef.current = { x: e.clientX, y: e.clientY };
      pinchStartRef.current = null;
      setDragging(true);
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = { dist: Math.max(1, dist), zoom: settings.zoom };
      lastDragRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (inspect100 || !pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const ratio = dist / pinchStartRef.current.dist;
      const nextZoom = Math.round(clamp(pinchStartRef.current.zoom * ratio, 0.5, 4.0) * 100) / 100;
      scheduleUpdate({ zoom: nextZoom });
      return;
    }

    if (pointersRef.current.size === 1 && lastDragRef.current) {
      const dx = e.clientX - lastDragRef.current.x;
      const dy = e.clientY - lastDragRef.current.y;
      lastDragRef.current = { x: e.clientX, y: e.clientY };
      const rect = e.currentTarget.getBoundingClientRect();
      const normX = dx / Math.max(120, rect.width * 0.6);
      const normY = dy / Math.max(120, rect.height * 0.6);
      const nextX = Math.round(clamp(pendingPanRef.current.panX + normX, -1, 1) * 1000) / 1000;
      const nextY = Math.round(clamp(pendingPanRef.current.panY + normY, -1, 1) * 1000) / 1000;
      pendingPanRef.current = { panX: nextX, panY: nextY };
      scheduleUpdate({ panX: nextX, panY: nextY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 1) {
      const remaining = Array.from(pointersRef.current.values())[0];
      lastDragRef.current = { x: remaining.x, y: remaining.y };
    } else if (pointersRef.current.size === 0) {
      lastDragRef.current = null;
      setDragging(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.1 : 0.03;
    switch (e.key) {
      case "ArrowLeft":
        e.preventDefault();
        onUpdateSettings({ panX: Math.round(clamp(settings.panX - step, -1, 1) * 1000) / 1000 });
        break;
      case "ArrowRight":
        e.preventDefault();
        onUpdateSettings({ panX: Math.round(clamp(settings.panX + step, -1, 1) * 1000) / 1000 });
        break;
      case "ArrowUp":
        e.preventDefault();
        onUpdateSettings({ panY: Math.round(clamp(settings.panY - step, -1, 1) * 1000) / 1000 });
        break;
      case "ArrowDown":
        e.preventDefault();
        onUpdateSettings({ panY: Math.round(clamp(settings.panY + step, -1, 1) * 1000) / 1000 });
        break;
      case "+":
      case "=":
        e.preventDefault();
        onUpdateSettings({ zoom: Math.round(clamp(settings.zoom + 0.1, 0.5, 4.0) * 100) / 100 });
        break;
      case "-":
      case "_":
        e.preventDefault();
        onUpdateSettings({ zoom: Math.round(clamp(settings.zoom - 0.1, 0.5, 4.0) * 100) / 100 });
        break;
      case "r":
      case "R":
        e.preventDefault();
        onUpdateSettings({
          rotation: (((settings.rotation + 90) % 360) as 0 | 90 | 180 | 270),
        });
        break;
      case "0":
        e.preventDefault();
        onResetFraming();
        break;
    }
  };

  const isTransparentPreview =
    settings.format !== "image/jpeg" &&
    settings.paddingColor === "transparent" &&
    !settings.flattenPreview;

  return (
    <section
      aria-label="Image crop and preview workspace"
      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-card sm:p-5"
    >
      {/* Workspace top bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-inksoft">
          <span className="font-semibold text-ink">
            {source.meta.fileName}
          </span>
          <span>
            ({source.meta.orientedWidth} × {source.meta.orientedHeight} px)
          </span>
          {source.meta.exifOrientation !== 1 && (
            <span className="rounded-full bg-indigo-soft px-2 py-0.5 text-[11px] font-medium text-indigo-deep">
              EXIF #{source.meta.exifOrientation} auto-oriented
            </span>
          )}
          {source.meta.hasTransparency && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900 ring-1 ring-amber-200">
              Transparent alpha detected
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {settings.mode === "photo" && !inspect100 && (
            <button
              type="button"
              onClick={() => setShowPhotoGuide((v) => !v)}
              aria-pressed={showPhotoGuide}
              className={`inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-medium ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                showPhotoGuide
                  ? "bg-indigo-soft text-indigo-deep ring-indigo/30"
                  : "bg-white text-inksoft ring-stone-300 hover:bg-stone-50"
              }`}
            >
              Face Guide
            </button>
          )}

          {source.meta.hasTransparency && (
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ flattenPreview: !settings.flattenPreview })
              }
              aria-pressed={settings.flattenPreview}
              className={`inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-medium ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                settings.flattenPreview || settings.format === "image/jpeg"
                  ? "bg-indigo-soft text-indigo-deep ring-indigo/30"
                  : "bg-white text-inksoft ring-stone-300 hover:bg-stone-50"
              }`}
            >
              {settings.format === "image/jpeg"
                ? "JPEG Flatten Active"
                : settings.flattenPreview
                ? "JPEG Flatten Preview: On"
                : "Preview JPEG Flatten"}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleInspect100}
            aria-pressed={inspect100}
            className={`inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
              inspect100
                ? "bg-indigo text-white ring-indigo"
                : "bg-white text-ink ring-stone-300 hover:bg-stone-50"
            }`}
          >
            {inspect100 ? "Exit 100% Inspect" : "100% Pixel Inspect"}
          </button>

          <button
            type="button"
            onClick={onChangeImage}
            className="inline-flex min-h-[36px] items-center rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-inksoft hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          >
            Change Image
          </button>
        </div>
      </div>

      {/* Stage area */}
      {inspect100 ? (
        <div className="rounded-xl border border-stone-200 bg-stone-100 p-4">
          <div className="mb-2 flex items-center justify-between text-xs text-inksoft">
            <span>
              Exact 1:1 native pixel output ({output?.width ?? settings.width} ×{" "}
              {output?.height ?? settings.height} px
              {output ? ` • ${output.kb} KB` : ""})
            </span>
            {output?.qualityUsed !== null && output?.qualityUsed !== undefined && (
              <span>Quality: {Math.round(output.qualityUsed * 100)}%</span>
            )}
          </div>
          <div className="checkerboard-bg flex max-h-[420px] min-h-[240px] items-center justify-center overflow-auto rounded-lg border border-stone-300 p-6">
            {output ? (
              <img
                src={output.url}
                alt={`100% pixel preview (${output.width} by ${output.height} pixels)`}
                width={output.width}
                height={output.height}
                style={{ width: `${output.width}px`, height: `${output.height}px`, maxWidth: "none" }}
                className="shadow-sm ring-1 ring-black/10"
              />
            ) : (
              <p className="text-xs text-inksoft">Encoding pixel preview...</p>
            )}
          </div>
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Interactive crop canvas. Use arrow keys to pan, plus and minus to zoom, R to rotate, and 0 to reset framing."
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ touchAction: "none" }}
          className={`relative flex min-h-[290px] select-none items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-stone-300 bg-stone-100 p-4 transition focus-visible:border-indigo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo sm:min-h-[380px] ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          <div className="relative flex max-h-[360px] max-w-full items-center justify-center">
            <canvas
              ref={previewCanvasRef}
              className={`max-h-[350px] max-w-full rounded shadow-md ring-1 ring-stone-900/15 ${
                isTransparentPreview ? "checkerboard-bg" : "bg-white"
              }`}
            />
            {settings.mode === "photo" && showPhotoGuide && (
              <svg
                aria-hidden="true"
                viewBox="0 0 200 230"
                className="pointer-events-none absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                <ellipse
                  cx="100"
                  cy="96"
                  rx="48"
                  ry="62"
                  fill="none"
                  stroke="#3730A3"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <line
                  x1="20"
                  y1="92"
                  x2="180"
                  y2="92"
                  stroke="#3730A3"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              </svg>
            )}
          </div>

          {processing && (
            <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-medium text-white">
              Optimizing KB...
            </div>
          )}
        </div>
      )}

      {/* Keyboard & gesture hint bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-inksoft">
        <span>
          Drag or use <kbd className="rounded border border-stone-300 bg-stone-50 px-1">Arrow keys</kbd> to pan •{" "}
          Pinch or <kbd className="rounded border border-stone-300 bg-stone-50 px-1">+</kbd>/
          <kbd className="rounded border border-stone-300 bg-stone-50 px-1">-</kbd> to zoom •{" "}
          <kbd className="rounded border border-stone-300 bg-stone-50 px-1">R</kbd> rotate •{" "}
          <kbd className="rounded border border-stone-300 bg-stone-50 px-1">0</kbd> reset
        </span>
        <button
          type="button"
          onClick={onResetFraming}
          className="font-semibold text-indigo hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          Reset Framing
        </button>
      </div>
    </section>
  );
}
