"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  consumePendingSheetActions,
  useAgentBridge,
} from "@/components/ai/AgentBridgeContext";
import type { AgentAction } from "@/lib/ai/actions";
import {
  canvasToSnapshotAttachment,
  type NotificationAttachment,
} from "@/lib/ai/notification-reader";
import { decodeImageInput } from "@/lib/image/pipeline";
import { clamp } from "@/lib/image/render";
import { analyzeCanvasTone, drawSheetToCanvas, exportSheetOutput } from "@/lib/sheet/render-sheet";
import {
  arrangeSheetLayers,
  clampLayerToCanvas,
  classifySheetImage,
  computeInitialLayerPlacement,
  DEFAULT_SHEET_EXPORT,
  fitSheetLayerToCanvas,
  resolveSheetTargetLayers,
  stepWorkspaceResolution,
  type SheetExportSettings,
  type SheetImageRole,
  type SheetLayer,
} from "@/lib/sheet/workspace";
import type { OutputFormat, ProcessedOutput } from "@/lib/types";

const ROLE_LABELS: Record<SheetImageRole, string> = {
  passport_photo: "Passport Photo",
  signature: "Signature",
  document: "Document",
  other: "Image",
};

const CANVAS_PRESETS = [
  { label: "1280 × 720 (HD 16:9 Landscape)", w: 1280, h: 720 },
  { label: "1920 × 1080 (Full HD 16:9)", w: 1920, h: 1080 },
  { label: "720 × 1280 (Vertical 9:16)", w: 720, h: 1280 },
  { label: "1080 × 1920 (Full HD Vertical 9:16)", w: 1080, h: 1920 },
  { label: "800 × 1000 (Portrait 4:5)", w: 800, h: 1000 },
  { label: "960 × 540 (Compact 16:9)", w: 960, h: 540 },
];

export function SheetWorkspaceApp() {
  const [layers, setLayers] = useState<SheetLayer[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [exportSettings, setExportSettings] =
    useState<SheetExportSettings>(DEFAULT_SHEET_EXPORT);
  const [output, setOutput] = useState<ProcessedOutput | null>(null);
  const [exporting, setExporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [lockAspect, setLockAspect] = useState(true);

  const sourceCanvasesRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeUrlRef = useRef<string | null>(null);

  const dragRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const pendingLayerPosRef = useRef<{ id: string; x: number; y: number } | null>(null);

  const stateRef = useRef({ layers, selectedId, exportSettings, output });
  stateRef.current = { layers, selectedId, exportSettings, output };

  const undoStackRef = useRef<
    Array<{
      layers: SheetLayer[];
      exportSettings: SheetExportSettings;
      selectedId: string | null;
    }>
  >([]);
  const [canUndo, setCanUndo] = useState(false);

  const pushUndoSnapshot = useCallback(() => {
    const snap = {
      layers: stateRef.current.layers.map((l) => ({ ...l })),
      exportSettings: { ...stateRef.current.exportSettings },
      selectedId: stateRef.current.selectedId,
    };
    undoStackRef.current = [...undoStackRef.current.slice(-24), snap];
    setCanUndo(true);
  }, []);

  const undoLastChange = useCallback(() => {
    const stack = undoStackRef.current;
    if (stack.length === 0) return false;
    const prevSnap = stack[stack.length - 1];
    undoStackRef.current = stack.slice(0, -1);
    setCanUndo(undoStackRef.current.length > 0);
    stateRef.current.layers = prevSnap.layers;
    stateRef.current.exportSettings = prevSnap.exportSettings;
    stateRef.current.selectedId = prevSnap.selectedId;
    setLayers(prevSnap.layers);
    setExportSettings(prevSnap.exportSettings);
    setSelectedId(prevSnap.selectedId);
    return true;
  }, []);

  const { registerSheet, consumeUploadedFiles, setOpen: setAiOpen, setActiveTab } =
    useAgentBridge();

  useEffect(() => {
    return () => {
      if (activeUrlRef.current) URL.revokeObjectURL(activeUrlRef.current);
      if (dragRafRef.current !== null) cancelAnimationFrame(dragRafRef.current);
    };
  }, []);

  // Draw live 16:9 preview whenever layers or export settings change
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const rendered = drawSheetToCanvas(layers, sourceCanvasesRef.current, exportSettings);
    canvas.width = rendered.width;
    canvas.height = rendered.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(rendered, 0, 0);
  }, [layers, exportSettings]);

  // Re-encode verified output blob whenever layers or export settings change
  useEffect(() => {
    if (layers.length === 0) {
      setOutput(null);
      return;
    }
    let cancelled = false;
    setExporting(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await exportSheetOutput(layers, sourceCanvasesRef.current, exportSettings);
        if (cancelled) {
          URL.revokeObjectURL(res.url);
          return;
        }
        if (activeUrlRef.current) URL.revokeObjectURL(activeUrlRef.current);
        activeUrlRef.current = res.url;
        setOutput(res);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : "Failed to encode 16:9 sheet.");
        }
      } finally {
        if (!cancelled) setExporting(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [layers, exportSettings]);

  const addBlobToSheet = useCallback(
    async (
      blob: Blob,
      fileName: string,
      explicitRole?: SheetImageRole
    ): Promise<SheetLayer | null> => {
      setErrorMsg(null);
      const decoded = await decodeImageInput(blob, fileName);
      if (!decoded.ok) {
        setErrorMsg(decoded.message);
        return null;
      }

      const srcCanvas = decoded.source.canvas;
      const meta = decoded.source.meta;
      const tone = analyzeCanvasTone(srcCanvas);
      const classified = classifySheetImage({
        width: meta.orientedWidth,
        height: meta.orientedHeight,
        hasTransparency: meta.hasTransparency,
        fileName,
        darkPixelRatio: tone.darkPixelRatio,
        brightPixelRatio: tone.brightPixelRatio,
      });

      const role = explicitRole ?? classified.role;
      const id = `layer-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
      sourceCanvasesRef.current.set(id, srcCanvas);

      const cur = stateRef.current;
      const placement = computeInitialLayerPlacement({
        role,
        sourceWidth: meta.orientedWidth,
        sourceHeight: meta.orientedHeight,
        canvasWidth: cur.exportSettings.canvasWidth,
        canvasHeight: cur.exportSettings.canvasHeight,
        existingLayers: cur.layers,
      });

      const newLayer: SheetLayer = {
        id,
        label: ROLE_LABELS[role],
        fileName,
        role,
        detectedReason: classified.reason,
        sourceWidth: meta.orientedWidth,
        sourceHeight: meta.orientedHeight,
        hasTransparency: meta.hasTransparency,
        ...placement,
        rotation: 0,
      };

      setLayers((prev) => {
        const next = [...prev, newLayer];
        stateRef.current.layers = next;
        return next;
      });
      setSelectedId(id);
      return newLayer;
    },
    []
  );

  const loadSampleToSheet = useCallback(
    async (kind: "photo" | "signature" | "both", layout?: "photo_with_signature_below" | "side_by_side") => {
      try {
        if (kind === "photo" || kind === "both") {
          const r = await fetch("/samples/sample-photo.png");
          if (r.ok) await addBlobToSheet(await r.blob(), "sample-photo.png", "passport_photo");
        }
        if (kind === "signature" || kind === "both") {
          const r = await fetch("/samples/sample-signature.png");
          if (r.ok) await addBlobToSheet(await r.blob(), "sample-signature.png", "signature");
        }
        if (layout) {
          setLayers((prev) => {
            const arranged = arrangeSheetLayers(
              prev,
              layout,
              stateRef.current.exportSettings.canvasWidth,
              stateRef.current.exportSettings.canvasHeight
            );
            stateRef.current.layers = arranged;
            return arranged;
          });
        }
      } catch {
        setErrorMsg("Failed to load sample into 16:9 workspace.");
      }
    },
    [addBlobToSheet]
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    for (const f of Array.from(files)) {
      await addBlobToSheet(f, f.name);
    }
  };

  const triggerDownload = useCallback(async (forceReencode = false) => {
    const cur = stateRef.current;
    if (cur.layers.length === 0) return;
    const finalOut =
      forceReencode || !cur.output
        ? await exportSheetOutput(cur.layers, sourceCanvasesRef.current, cur.exportSettings)
        : cur.output;
    const ext =
      finalOut.format === "image/png"
        ? "png"
        : finalOut.format === "image/webp"
        ? "webp"
        : "jpg";
    const fileName = `formfit-16x9-${finalOut.width}x${finalOut.height}.${ext}`;
    const a = document.createElement("a");
    a.href = finalOut.url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (forceReencode && finalOut !== cur.output) {
      window.setTimeout(() => URL.revokeObjectURL(finalOut.url), 3000);
    }
    setNotice(`Downloaded ${fileName} (${finalOut.kb} KB).`);
  }, []);

  const applySheetActions = useCallback(
    async (actions: AgentAction[]) => {
      const hasMutatingAction = actions.some(
        (a) => a.type !== "sheet_undo" && a.type !== "sheet_download"
      );
      if (hasMutatingAction) {
        pushUndoSnapshot();
      }
      for (const action of actions) {
        if (action.type === "sheet_undo") {
          undoLastChange();
        } else if (action.type === "sheet_add_sample") {
          await loadSampleToSheet(
            action.kind,
            action.layout === "vertical_stack" ? "photo_with_signature_below" : action.layout
          );
        } else if (action.type === "sheet_add_uploaded") {
          const uploaded = consumeUploadedFiles();
          for (const file of uploaded) {
            if (file.type.startsWith("image/")) {
              await addBlobToSheet(file, file.name);
            }
          }
          if (uploaded.length > 0 && action.layout) {
            setLayers((prev) => {
              const arranged = arrangeSheetLayers(
                prev,
                action.layout!,
                stateRef.current.exportSettings.canvasWidth,
                stateRef.current.exportSettings.canvasHeight
              );
              stateRef.current.layers = arranged;
              return arranged;
            });
          }
        } else if (action.type === "sheet_update_layer") {
          setLayers((prev) => {
            const cw = stateRef.current.exportSettings.canvasWidth;
            const ch = stateRef.current.exportSettings.canvasHeight;
            const targets = resolveSheetTargetLayers(prev, action.target, stateRef.current.selectedId);
            const next = prev.map((l) =>
              targets.has(l.id)
                ? clampLayerToCanvas({ ...l, ...action.patch }, cw, ch)
                : l
            );
            stateRef.current.layers = next;
            return next;
          });
        } else if (action.type === "sheet_fit_layer") {
          setLayers((prev) => {
            const cw = stateRef.current.exportSettings.canvasWidth;
            const ch = stateRef.current.exportSettings.canvasHeight;
            const targets = resolveSheetTargetLayers(prev, action.target, stateRef.current.selectedId);
            const otherLayers = prev.filter((o) => !targets.has(o.id));
            const next = prev.map((l) =>
              targets.has(l.id)
                ? fitSheetLayerToCanvas(l, cw, ch, action.mode, action.factor, otherLayers)
                : l
            );
            stateRef.current.layers = next;
            return next;
          });
        } else if (action.type === "sheet_enhance") {
          setLayers((prev) => {
            const targets = resolveSheetTargetLayers(prev, action.target, stateRef.current.selectedId);
            const next = prev.map((l) =>
              targets.has(l.id)
                ? { ...l, enhance: action.enhance }
                : l
            );
            stateRef.current.layers = next;
            return next;
          });
        } else if (action.type === "sheet_arrange") {
          setLayers((prev) => {
            const arranged = arrangeSheetLayers(
              prev,
              action.layout,
              stateRef.current.exportSettings.canvasWidth,
              stateRef.current.exportSettings.canvasHeight
            );
            stateRef.current.layers = arranged;
            return arranged;
          });
        } else if (action.type === "sheet_remove_layer") {
          setLayers((prev) => {
            const targets = resolveSheetTargetLayers(prev, action.target, stateRef.current.selectedId);
            const next = prev.filter((l) => !targets.has(l.id));
            stateRef.current.layers = next;
            return next;
          });
        } else if (action.type === "sheet_export_settings") {
          const prevExp = stateRef.current.exportSettings;
          const stepped = action.patch.scale
            ? stepWorkspaceResolution(prevExp.canvasWidth, prevExp.canvasHeight, action.patch.scale)
            : {};
          const nextW = action.patch.canvasWidth ?? (stepped as { canvasWidth?: number }).canvasWidth ?? prevExp.canvasWidth;
          const nextH = action.patch.canvasHeight ?? (stepped as { canvasHeight?: number }).canvasHeight ?? prevExp.canvasHeight;
          const { scale: _s, ...restPatch } = action.patch;
          void _s;
          const nextExp = {
            ...prevExp,
            ...restPatch,
            canvasWidth: nextW,
            canvasHeight: nextH,
          };
          stateRef.current.exportSettings = nextExp;
          setExportSettings(nextExp);

          // Clamp/scale existing layers proportionally if canvas dimensions changed
          if (nextW !== prevExp.canvasWidth || nextH !== prevExp.canvasHeight) {
            const sx = nextW / Math.max(1, prevExp.canvasWidth);
            const sy = nextH / Math.max(1, prevExp.canvasHeight);
            const uniform = Math.min(sx, sy);
            setLayers((prev) => {
              const nextLayers = prev.map((l) =>
                clampLayerToCanvas(
                  {
                    ...l,
                    x: Math.round(l.x * sx),
                    y: Math.round(l.y * sy),
                    width: Math.max(32, Math.round(l.width * (l.fitMode === "cover" ? sx : uniform))),
                    height: Math.max(32, Math.round(l.height * (l.fitMode === "cover" ? sy : uniform))),
                  },
                  nextW,
                  nextH
                )
              );
              stateRef.current.layers = nextLayers;
              return nextLayers;
            });
          }
        } else if (action.type === "sheet_download") {
          await triggerDownload(true);
        }
      }
    },
    [addBlobToSheet, consumeUploadedFiles, loadSampleToSheet, pushUndoSnapshot, triggerDownload, undoLastChange]
  );

  // Register live 16:9 sheet controller with AgentBridge + run any cross-page queued actions
  useEffect(() => {
    registerSheet({
      getSheetContext: () => {
        const cur = stateRef.current;
        return {
          canvasWidth: cur.exportSettings.canvasWidth,
          canvasHeight: cur.exportSettings.canvasHeight,
          backgroundColor: cur.exportSettings.backgroundColor,
          format: cur.exportSettings.format,
          maxKb: cur.exportSettings.maxKb,
          selectedLayerId: cur.selectedId,
          layers: cur.layers.map((l) => ({
            id: l.id,
            label: l.label,
            fileName: l.fileName,
            role: l.role,
            detectedReason: l.detectedReason,
            x: l.x,
            y: l.y,
            width: l.width,
            height: l.height,
            rotation: l.rotation,
          })),
        };
      },
      getVisualAttachments: () => {
        const cur = stateRef.current;
        if (cur.layers.length === 0) return [];
        const snaps: NotificationAttachment[] = [];
        for (const layer of cur.layers.slice(0, 2)) {
          const srcCanvas = sourceCanvasesRef.current.get(layer.id);
          if (srcCanvas) {
            const snap = canvasToSnapshotAttachment(
              srcCanvas,
              layer.fileName || `${layer.label}.jpg`,
              `sheet-layer-${layer.id}`
            );
            if (snap) snaps.push(snap);
          }
        }
        if ((cur.layers.length > 1 || snaps.length === 0) && previewCanvasRef.current) {
          const composite = canvasToSnapshotAttachment(
            previewCanvasRef.current,
            "workspace-canvas.jpg",
            "sheet-composite"
          );
          if (composite) snaps.push(composite);
        }
        return snaps.slice(0, 3);
      },
      applySheetActions: (actions) => {
        void applySheetActions(actions);
      },
    });

    const pending = consumePendingSheetActions();
    if (pending.length > 0) {
      void applySheetActions(pending);
    }

    return () => registerSheet(null);
  }, [registerSheet, applySheetActions]);

  const selectedLayer = layers.find((l) => l.id === selectedId) ?? layers[0] ?? null;

  const updateLayer = (id: string, patch: Partial<SheetLayer>) => {
    setLayers((prev) =>
      prev.map((l) =>
        l.id === id
          ? clampLayerToCanvas(
              { ...l, ...patch },
              exportSettings.canvasWidth,
              exportSettings.canvasHeight
            )
          : l
      )
    );
  };

  const handleStagePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    layer: SheetLayer
  ) => {
    e.stopPropagation();
    setSelectedId(layer.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: layer.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: layer.x,
      origY: layer.y,
    };
  };

  const handleStagePointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    stageEl: HTMLDivElement | null
  ) => {
    if (!dragRef.current || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const scaleX = exportSettings.canvasWidth / Math.max(1, rect.width);
    const scaleY = exportSettings.canvasHeight / Math.max(1, rect.height);
    const dx = Math.round((e.clientX - dragRef.current.startClientX) * scaleX);
    const dy = Math.round((e.clientY - dragRef.current.startClientY) * scaleY);
    pendingLayerPosRef.current = {
      id: dragRef.current.id,
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    };
    if (dragRafRef.current !== null) return;
    dragRafRef.current = window.requestAnimationFrame(() => {
      dragRafRef.current = null;
      const pending = pendingLayerPosRef.current;
      pendingLayerPosRef.current = null;
      if (pending) {
        updateLayer(pending.id, { x: pending.x, y: pending.y });
      }
    });
  };

  const handleStagePointerUp = () => {
    dragRef.current = null;
  };

  const stageContainerRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/*"
        className="sr-only"
        aria-label="Add one or more images to 16:9 workspace"
        onChange={(e) => {
          void handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {errorMsg}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-950"
        >
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        {/* Left: 16:9 Editable Canvas Workspace */}
        <section
          aria-label="16:9 multi-image editable workspace"
          className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] rounded-xl bg-indigo px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-deep"
              >
                + Add Photo / Signature
              </button>
              <button
                type="button"
                onClick={() => void loadSampleToSheet("both", "photo_with_signature_below")}
                className="min-h-[38px] rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink hover:bg-raised"
              >
                Load Photo + Signature Below
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("editor");
                  setAiOpen(true);
                }}
                className="min-h-[38px] rounded-xl border border-indigo/30 bg-indigo-soft px-3 py-2 text-xs font-semibold text-indigo-deep hover:bg-indigo hover:text-white"
              >
                Ask Editor AI
              </button>
            </div>

            {layers.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setLayers((prev) =>
                      prev.map((l) =>
                        selectedLayer && l.id === selectedLayer.id
                          ? fitSheetLayerToCanvas(
                              l,
                              exportSettings.canvasWidth,
                              exportSettings.canvasHeight,
                              "maximize"
                            )
                          : l
                      )
                    )
                  }
                  className="min-h-[34px] rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-raised"
                >
                  Maximize
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLayers((prev) =>
                      prev.map((l) =>
                        selectedLayer && l.id === selectedLayer.id
                          ? fitSheetLayerToCanvas(
                              l,
                              exportSettings.canvasWidth,
                              exportSettings.canvasHeight,
                              "fill"
                            )
                          : l
                      )
                    )
                  }
                  className="min-h-[34px] rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-raised"
                >
                  Fill Canvas
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLayers((prev) =>
                      prev.map((l) =>
                        selectedLayer && l.id === selectedLayer.id
                          ? fitSheetLayerToCanvas(
                              l,
                              exportSettings.canvasWidth,
                              exportSettings.canvasHeight,
                              "minimize"
                            )
                          : l
                      )
                    )
                  }
                  className="min-h-[34px] rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-raised"
                >
                  Minimize
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLayers((prev) =>
                      arrangeSheetLayers(
                        prev,
                        "photo_with_signature_below",
                        exportSettings.canvasWidth,
                        exportSettings.canvasHeight
                      )
                    )
                  }
                  className="min-h-[34px] rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-raised"
                >
                  Sig Below Photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextW = 720;
                    const nextH = 1280;
                    setExportSettings((prev) => ({
                      ...prev,
                      canvasWidth: nextW,
                      canvasHeight: nextH,
                    }));
                    setLayers((prev) =>
                      arrangeSheetLayers(prev, "vertical_stack", nextW, nextH)
                    );
                  }}
                  className="min-h-[34px] rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-raised"
                >
                  Vertical 9:16
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLayers((prev) =>
                      arrangeSheetLayers(
                        prev,
                        "side_by_side",
                        exportSettings.canvasWidth,
                        exportSettings.canvasHeight
                      )
                    )
                  }
                  className="min-h-[34px] rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-raised"
                >
                  Side by Side
                </button>
                <button
                  type="button"
                  disabled={!canUndo}
                  onClick={undoLastChange}
                  className="min-h-[34px] rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-raised disabled:opacity-40"
                >
                  Undo
                </button>
              </div>
            )}
          </div>

          {/* Dynamic Aspect Stage (16:9 Horizontal or 9:16 Vertical — pixel-exact overlay match) */}
          <div
            ref={stageContainerRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleFiles(e.dataTransfer.files);
            }}
            onPointerMove={(e) => handleStagePointerMove(e, stageContainerRef.current)}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            style={{
              touchAction: "none",
              aspectRatio: `${exportSettings.canvasWidth} / ${exportSettings.canvasHeight}`,
              width:
                exportSettings.canvasWidth >= exportSettings.canvasHeight ? "100%" : "auto",
              height:
                exportSettings.canvasWidth < exportSettings.canvasHeight
                  ? "min(520px, 75vw)"
                  : "auto",
            }}
            className="checkerboard-bg relative mx-auto max-h-[540px] max-w-full overflow-hidden rounded-xl border-2 border-dashed border-line shadow-inner"
          >
            <canvas
              ref={previewCanvasRef}
              className="h-full w-full object-contain"
            />

            {/* Interactive draggable overlay boxes matching layer coordinates */}
            {layers.map((layer) => {
              const isSelected = selectedLayer?.id === layer.id;
              return (
                <div
                  key={layer.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${layer.label} layer at x ${layer.x}, y ${layer.y}, ${layer.width} by ${layer.height} px`}
                  onClick={() => setSelectedId(layer.id)}
                  onPointerDown={(e) => handleStagePointerDown(e, layer)}
                  style={{
                    left: `${(layer.x / exportSettings.canvasWidth) * 100}%`,
                    top: `${(layer.y / exportSettings.canvasHeight) * 100}%`,
                    width: `${(layer.width / exportSettings.canvasWidth) * 100}%`,
                    height: `${(layer.height / exportSettings.canvasHeight) * 100}%`,
                  }}
                  className={`absolute cursor-move rounded transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                    isSelected
                      ? "ring-2 ring-indigo shadow-sm"
                      : "ring-1 ring-stone-400/50 hover:ring-indigo/70"
                  }`}
                >
                  <span className="pointer-events-none absolute -top-5 left-0 whitespace-nowrap rounded bg-canvas/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {ROLE_LABELS[layer.role]} ({layer.width}×{layer.height})
                  </span>
                </div>
              );
            })}

            {layers.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <p className="text-sm font-bold text-ink">
                  16:9 Editable Sheet ({exportSettings.canvasWidth} × {exportSettings.canvasHeight} px)
                </p>
                <p className="mt-1 max-w-md text-xs text-inksoft">
                  Drop your passport photo and signature here, or click{" "}
                  <strong>Load Photo + Signature Below</strong>. Auto-classification detects
                  each image type and places signatures directly beneath the photo.
                </p>
              </div>
            )}
          </div>

          {/* Detected Image Inventory Strip */}
          {layers.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-inksoft">
                Detected Images on 16:9 Canvas ({layers.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {layers.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelectedId(l.id)}
                    className={`rounded-xl border px-3 py-1.5 text-left text-xs transition ${
                      selectedLayer?.id === l.id
                        ? "border-indigo bg-indigo-soft text-indigo-deep"
                        : "border-line bg-canvas text-ink hover:border-line"
                    }`}
                  >
                    <span className="font-bold">{ROLE_LABELS[l.role]}</span>{" "}
                    <span className="text-[11px] opacity-80">
                      ({l.fileName} • {l.width}×{l.height})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right: Layer Properties + 16:9 Export Controls */}
        <aside className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 space-y-5">
          {selectedLayer ? (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-ink">
                  Selected: {ROLE_LABELS[selectedLayer.role]}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    sourceCanvasesRef.current.delete(selectedLayer.id);
                    setLayers((prev) => prev.filter((l) => l.id !== selectedLayer.id));
                  }}
                  className="text-xs font-semibold text-red-700 hover:underline"
                >
                  Remove
                </button>
              </div>
              <p className="mt-1 text-[11px] text-inksoft">
                Auto-detected: {selectedLayer.detectedReason}
              </p>

              <div className="mt-3">
                <label htmlFor="layer-role-select" className="block text-xs font-medium text-inksoft">
                  Image Type Classification
                </label>
                <select
                  id="layer-role-select"
                  value={selectedLayer.role}
                  onChange={(e) => {
                    const role = e.target.value as SheetImageRole;
                    updateLayer(selectedLayer.id, { role, label: ROLE_LABELS[role] });
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink"
                >
                  <option value="passport_photo">Passport Photo</option>
                  <option value="signature">Signature</option>
                  <option value="document">Document Scan</option>
                  <option value="other">Other Image</option>
                </select>
              </div>

              <label className="mt-3 flex items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={lockAspect}
                  onChange={(e) => setLockAspect(e.target.checked)}
                  className="h-3.5 w-3.5 accent-indigo"
                />
                Lock image aspect ratio
              </label>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="layer-w" className="block text-xs font-medium text-inksoft">
                    Width (px)
                  </label>
                  <input
                    id="layer-w"
                    type="number"
                    min={24}
                    max={exportSettings.canvasWidth}
                    value={selectedLayer.width}
                    onChange={(e) => {
                      const w = Math.max(24, Number(e.target.value) || 24);
                      const ratio = selectedLayer.sourceHeight / Math.max(1, selectedLayer.sourceWidth);
                      updateLayer(
                        selectedLayer.id,
                        lockAspect ? { width: w, height: Math.round(w * ratio) } : { width: w }
                      );
                    }}
                    className="mt-1 w-full rounded-lg border border-line px-2.5 py-1.5 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="layer-h" className="block text-xs font-medium text-inksoft">
                    Height (px)
                  </label>
                  <input
                    id="layer-h"
                    type="number"
                    min={24}
                    max={exportSettings.canvasHeight}
                    value={selectedLayer.height}
                    onChange={(e) => {
                      const h = Math.max(24, Number(e.target.value) || 24);
                      const ratio = selectedLayer.sourceWidth / Math.max(1, selectedLayer.sourceHeight);
                      updateLayer(
                        selectedLayer.id,
                        lockAspect ? { height: h, width: Math.round(h * ratio) } : { height: h }
                      );
                    }}
                    className="mt-1 w-full rounded-lg border border-line px-2.5 py-1.5 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="layer-x" className="block text-xs font-medium text-inksoft">
                    X Position
                  </label>
                  <input
                    id="layer-x"
                    type="number"
                    value={selectedLayer.x}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { x: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-line px-2.5 py-1.5 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="layer-y" className="block text-xs font-medium text-inksoft">
                    Y Position
                  </label>
                  <input
                    id="layer-y"
                    type="number"
                    value={selectedLayer.y}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { y: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-line px-2.5 py-1.5 text-sm text-ink"
                  />
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateLayer(selectedLayer.id, {
                      rotation: (((selectedLayer.rotation + 90) % 360) as 0 | 90 | 180 | 270),
                    })
                  }
                  className="flex-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-raised"
                >
                  Rotate 90° ({selectedLayer.rotation}°)
                </button>
                <button
                  type="button"
                  aria-pressed={Boolean(selectedLayer.enhance)}
                  onClick={() =>
                    updateLayer(selectedLayer.id, {
                      enhance: !selectedLayer.enhance,
                    })
                  }
                  className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    selectedLayer.enhance
                      ? "border-indigo bg-indigo-soft text-indigo-deep"
                      : "border-line bg-surface text-ink hover:bg-raised"
                  }`}
                >
                  {selectedLayer.enhance ? "Enhanced ✓" : "Enhance Clarity"}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-inksoft">
              Add a photo or signature on the left (or ask <strong>JOB AI</strong>) to inspect
              its detected image type and edit size &amp; coordinates.
            </p>
          )}

          {/* Workspace Export & Canvas Size */}
          <div className="border-t border-line pt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-inksoft">
                Workspace Size &amp; Export
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Decrease workspace size"
                  onClick={() =>
                    void applySheetActions([
                      { type: "sheet_export_settings", patch: { scale: "decrease" } },
                    ])
                  }
                  className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-raised"
                >
                  − Size
                </button>
                <button
                  type="button"
                  aria-label="Increase workspace size"
                  onClick={() =>
                    void applySheetActions([
                      { type: "sheet_export_settings", patch: { scale: "increase" } },
                    ])
                  }
                  className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-raised"
                >
                  + Size
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="sheet-res" className="block text-xs font-medium text-inksoft">
                Canvas Resolution
              </label>
              <select
                id="sheet-res"
                value={`${exportSettings.canvasWidth}x${exportSettings.canvasHeight}`}
                onChange={(e) => {
                  const [w, h] = e.target.value.split("x").map(Number);
                  setExportSettings((prev) => ({
                    ...prev,
                    canvasWidth: clamp(w, 320, 3840),
                    canvasHeight: clamp(h, 320, 2560),
                  }));
                }}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink"
              >
                {!CANVAS_PRESETS.some(
                  (p) =>
                    p.w === exportSettings.canvasWidth && p.h === exportSettings.canvasHeight
                ) && (
                  <option value={`${exportSettings.canvasWidth}x${exportSettings.canvasHeight}`}>
                    {exportSettings.canvasWidth} × {exportSettings.canvasHeight} (Custom Canvas)
                  </option>
                )}
                {CANVAS_PRESETS.map((p) => (
                  <option key={p.label} value={`${p.w}x${p.h}`}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="sheet-maxkb" className="block text-xs font-medium text-inksoft">
                  Max KB
                </label>
                <input
                  id="sheet-maxkb"
                  type="number"
                  min={0}
                  max={10000}
                  value={exportSettings.maxKb}
                  onChange={(e) =>
                    setExportSettings((prev) => ({
                      ...prev,
                      maxKb: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-line px-2.5 py-1.5 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="sheet-format" className="block text-xs font-medium text-inksoft">
                  Format
                </label>
                <select
                  id="sheet-format"
                  value={exportSettings.format}
                  onChange={(e) =>
                    setExportSettings((prev) => ({
                      ...prev,
                      format: e.target.value as OutputFormat,
                    }))
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink"
                >
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-inksoft">Quick Target:</span>
              {[100, 200, 500].map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => setExportSettings((prev) => ({ ...prev, maxKb: kb }))}
                  className={`min-h-[30px] rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                    exportSettings.maxKb === kb
                      ? "bg-indigo text-white"
                      : "bg-canvas text-inksoft ring-1 ring-line hover:text-ink"
                  }`}
                >
                  {kb} KB
                </button>
              ))}
            </div>

            <div aria-live="polite">
              {output && (
                <div
                  className={`rounded-xl border p-2.5 text-xs ${
                    output.feasibility.feasible
                      ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                      : "border-amber-300 bg-amber-50 text-amber-950"
                  }`}
                >
                  <p className="font-semibold">{output.feasibility.headline}</p>
                  <p className="mt-0.5 opacity-90">{output.feasibility.detail}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={layers.length === 0 || !output || exporting}
              onClick={() => void triggerDownload()}
              className="min-h-[46px] w-full rounded-xl bg-indigo px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-deep disabled:opacity-50"
            >
              {exporting
                ? "Encoding 16:9 Image..."
                : output
                ? `Download 16:9 Image (${output.kb} KB)`
                : "Download 16:9 Image"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
