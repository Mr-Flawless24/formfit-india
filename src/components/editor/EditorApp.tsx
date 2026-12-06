"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAgentBridge } from "@/components/ai/AgentBridgeContext";
import type { AgentAction } from "@/lib/ai/actions";
import { canvasToSnapshotAttachment } from "@/lib/ai/notification-reader";
import { trackAnalyticsEvent } from "@/lib/analytics/client";
import { decodeImageInput, processImageOutput, type DecodedSource } from "@/lib/image/pipeline";
import { findPresetById, getDefaultSettingsForMode } from "@/lib/presets";
import { decodeShareParams, encodeShareParams } from "@/lib/share";
import type { EditorMode, EditorSettings, ProcessedOutput } from "@/lib/types";
import { SettingsPanel } from "./SettingsPanel";
import { StagePreview } from "./StagePreview";

interface EditorAppProps {
  initialMode?: EditorMode;
  initialPresetId?: string;
  routePath?: string;
}

export function EditorApp({
  initialMode = "photo",
  initialPresetId,
  routePath = "/",
}: EditorAppProps) {
  const [settings, setSettings] = useState<EditorSettings>(() =>
    getDefaultSettingsForMode(initialMode, initialPresetId)
  );
  const [source, setSource] = useState<DecodedSource | null>(null);
  const [output, setOutput] = useState<ProcessedOutput | null>(null);
  const [decoding, setDecoding] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [inspect100, setInspect100] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeUrlRef = useRef<string | null>(null);
  const pendingDownloadRef = useRef(false);
  const settingsVersionRef = useRef(0);
  const { registerEditor, consumeUploadedFiles } = useAgentBridge();
  const stateRef = useRef({
    settings,
    source,
    output,
    routePath,
  });
  stateRef.current = { settings, source, output, routePath };

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (activeUrlRef.current) URL.revokeObjectURL(activeUrlRef.current);
    };
  }, []);

  // Hydrate versioned share params on mount (if present in URL)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const decoded = decodeShareParams(window.location.search, initialMode);
    if (decoded.hasShareParams) {
      setSettings(decoded.settings);
      if (decoded.warnings.length > 0) {
        setWarningMsg(decoded.warnings[0]);
      }
    }
  }, [initialMode]);

  // Re-run output encoding pipeline whenever source or settings change
  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    const myVersion = settingsVersionRef.current;
    setProcessing(true);

    const timer = window.setTimeout(async () => {
      try {
        const nextOut = await processImageOutput(source, settings);
        if (cancelled || myVersion !== settingsVersionRef.current) {
          URL.revokeObjectURL(nextOut.url);
          return;
        }
        if (activeUrlRef.current) {
          URL.revokeObjectURL(activeUrlRef.current);
        }
        activeUrlRef.current = nextOut.url;
        setOutput(nextOut);

        if (pendingDownloadRef.current) {
          pendingDownloadRef.current = false;
          triggerDownloadWithOutputRef.current(nextOut);
        }

        trackAnalyticsEvent({
          event: nextOut.feasibility.feasible ? "process_success" : "feasibility_warning",
          dedupKey: `${settings.presetId}:${settings.width}x${settings.height}:${settings.format}:${nextOut.feasibility.status}`,
          route: routePath,
          mode: settings.mode,
          presetId: settings.presetId,
          format: settings.format,
          feasible: nextOut.feasibility.feasible,
        });
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error ? err.message : "Failed to encode output image."
          );
        }
      } finally {
        if (!cancelled) setProcessing(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source, settings, routePath]);

  const loadBlob = useCallback(
    async (blob: Blob, fileName: string, preserveSettings = false) => {
      setErrorMsg(null);
      setWarningMsg(null);
      setDownloadNotice(null);
      setDecoding(true);

      const res = await decodeImageInput(blob, fileName);
      setDecoding(false);

      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }

      if (res.warning) {
        setWarningMsg(res.warning);
      }

      setSource(res.source);
      if (!preserveSettings) {
        setInspect100(false);
        setSettings((prev) => ({
          ...prev,
          zoom: 1,
          panX: 0,
          panY: 0,
          rotation: 0,
          flattenPreview:
            prev.mode === "signature" &&
            res.source.meta.hasTransparency &&
            prev.format === "image/jpeg",
        }));
      }
    },
    []
  );

  const handleFileChange = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    void loadBlob(file, file.name);
  };

  const loadSample = async (kind: "photo" | "signature", preserveSettings = false) => {
    const sampleUrl =
      kind === "signature"
        ? "/samples/sample-signature.png"
        : "/samples/sample-photo.png";
    const sampleName =
      kind === "signature" ? "sample-signature.png" : "sample-photo.png";

    setErrorMsg(null);
    setDecoding(true);
    try {
      const resp = await fetch(sampleUrl);
      if (!resp.ok) throw new Error("Sample asset could not be loaded.");
      const blob = await resp.blob();

      if (!preserveSettings) {
        if (kind === "signature" && settings.mode !== "signature") {
          setSettings(getDefaultSettingsForMode("signature"));
        } else if (kind === "photo" && settings.mode === "signature") {
          setSettings(getDefaultSettingsForMode("photo"));
        }
      }

      trackAnalyticsEvent({
        event: "sample_loaded",
        dedupKey: kind,
        route: routePath,
        mode: kind === "signature" ? "signature" : settings.mode,
      });

      await loadBlob(blob, sampleName, preserveSettings);
    } catch (err) {
      setDecoding(false);
      setErrorMsg(
        err instanceof Error ? err.message : "Could not load sample image."
      );
    }
  };

  const handleSelectMode = (mode: EditorMode) => {
    setSettings(getDefaultSettingsForMode(mode));
    setInspect100(false);
  };

  const handleSelectPreset = (presetId: string) => {
    setSettings((prev) => ({
      ...getDefaultSettingsForMode(prev.mode, presetId),
      zoom: prev.zoom,
      panX: prev.panX,
      panY: prev.panY,
      rotation: prev.rotation,
      enhanceSignatureInk: prev.enhanceSignatureInk,
    }));
  };

  const handleUpdateSettings = (patch: Partial<EditorSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFraming = () => {
    setSettings((prev) => ({ ...prev, zoom: 1, panX: 0, panY: 0, rotation: 0 }));
  };

  const triggerDownloadWithOutput = (targetOut: ProcessedOutput) => {
    const cur = stateRef.current;
    const ext =
      targetOut.format === "image/png"
        ? "png"
        : targetOut.format === "image/webp"
        ? "webp"
        : "jpg";
    const fileName = `formfit-${cur.settings.mode}-${targetOut.width}x${targetOut.height}.${ext}`;
    const a = document.createElement("a");
    a.href = targetOut.url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();

    setDownloadNotice(`Downloaded ${fileName} (${targetOut.kb} KB).`);
    trackAnalyticsEvent({
      event: "download",
      dedupKey: `${cur.settings.presetId}:${targetOut.width}x${targetOut.height}:${targetOut.format}`,
      route: cur.routePath,
      mode: cur.settings.mode,
      presetId: cur.settings.presetId,
      format: targetOut.format,
      feasible: targetOut.feasibility.feasible,
    });
  };

  const triggerDownloadWithOutputRef = useRef(triggerDownloadWithOutput);
  triggerDownloadWithOutputRef.current = triggerDownloadWithOutput;

  const handleDownload = () => {
    if (!output) return;
    triggerDownloadWithOutput(output);
  };

  const handleDownloadRef = useRef(handleDownload);
  handleDownloadRef.current = handleDownload;

  const loadSampleRef = useRef(loadSample);
  loadSampleRef.current = loadSample;
  const loadBlobRef = useRef(loadBlob);
  loadBlobRef.current = loadBlob;

  useEffect(() => {
    registerEditor({
      getContext: () => {
        const cur = stateRef.current;
        return {
          route: cur.routePath,
          hasSourceImage: !!cur.source,
          sourceMeta: cur.source
            ? {
                width: cur.source.meta.orientedWidth,
                height: cur.source.meta.orientedHeight,
                hasTransparency: cur.source.meta.hasTransparency,
              }
            : undefined,
          settings: cur.settings,
          outputSummary: cur.output
            ? {
                width: cur.output.width,
                height: cur.output.height,
                kb: cur.output.kb,
                feasible: cur.output.feasibility.feasible,
                headline: cur.output.feasibility.headline,
              }
            : undefined,
        };
      },
      getVisualAttachments: () => {
        const src = stateRef.current.source;
        if (!src) return [];
        const snap = canvasToSnapshotAttachment(
          src.canvas,
          src.meta.fileName || "editor-image.jpg",
          "editor-source"
        );
        return snap ? [snap] : [];
      },
      applyActions: (actions: AgentAction[]) => {
        const hasMutation = actions.some(
          (a) =>
            a.type === "set_mode" ||
            a.type === "apply_preset" ||
            a.type === "update_settings" ||
            a.type === "reset_framing" ||
            a.type === "load_sample" ||
            a.type === "load_uploaded"
        );
        if (hasMutation) {
          settingsVersionRef.current += 1;
        }
        for (const action of actions) {
          switch (action.type) {
            case "set_mode":
              setSettings(getDefaultSettingsForMode(action.mode));
              setInspect100(false);
              break;
            case "apply_preset": {
              const preset = findPresetById(action.presetId);
              if (preset) {
                setSettings((prev) => ({
                  ...getDefaultSettingsForMode(preset.mode, preset.id),
                  zoom: prev.zoom,
                  panX: prev.panX,
                  panY: prev.panY,
                  rotation: prev.rotation,
                  enhanceSignatureInk: prev.enhanceSignatureInk,
                }));
              }
              break;
            }
            case "update_settings":
              setSettings((prev) => ({ ...prev, ...action.patch }));
              break;
            case "reset_framing":
              setSettings((prev) => ({ ...prev, zoom: 1, panX: 0, panY: 0, rotation: 0 }));
              break;
            case "load_sample":
              void loadSampleRef.current(action.sample, true);
              break;
            case "load_uploaded": {
              const imgFile = consumeUploadedFiles().find((f) =>
                f.type.startsWith("image/")
              );
              if (imgFile) {
                void loadBlobRef.current(imgFile, imgFile.name, true);
              }
              break;
            }
            case "toggle_inspect_100":
              setInspect100(action.enabled);
              break;
            case "trigger_download":
              if (hasMutation || !stateRef.current.output) {
                pendingDownloadRef.current = true;
              } else {
                handleDownloadRef.current();
              }
              break;
          }
        }
      },
    });
    return () => registerEditor(null);
  }, [registerEditor, consumeUploadedFiles]);

  const handleCopyShareLink = async () => {
    const qs = encodeShareParams(settings);
    const url = `${window.location.origin}${window.location.pathname}?${qs}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2500);
      trackAnalyticsEvent({
        event: "share_link_copied",
        dedupKey: settings.presetId,
        route: routePath,
        mode: settings.mode,
        presetId: settings.presetId,
      });
    } catch {
      window.history.replaceState(null, "", `?${qs}`);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  return (
    <div className="editor-workspace space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/*"
        className="sr-only"
        aria-label="Choose an image file from your device"
        onChange={(e) => {
          handleFileChange(e.target.files);
          e.target.value = "";
        }}
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <span className="font-semibold">Image check failed: </span>
          {errorMsg}
        </div>
      )}

      {warningMsg && (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-950"
        >
          {warningMsg}
        </div>
      )}

      {downloadNotice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-950"
        >
          {downloadNotice}
        </div>
      )}

      {/* Responsive layout: preview/workspace left on desktop, preview-first on mobile */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="editor-preview-column">
          {!source ? (
            <section
              aria-label="Select or drop an image to get started"
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFileChange(e.dataTransfer.files);
              }}
              className={`upload-zone rounded-2xl border-2 border-dashed p-6 text-center shadow-card transition sm:p-10 ${
                dragActive
                  ? "border-indigo bg-indigo-soft/50"
                  : "border-line bg-surface"
              }`}
            >
              {/* First-screen mode tabs */}
              <div
                role="tablist"
                aria-label="Quick tool mode"
                className="mx-auto mb-6 grid max-w-md grid-cols-3 gap-1.5 rounded-xl bg-raised p-1"
              >
                {(
                  [
                    { id: "photo", label: "Photo Resizer" },
                    { id: "signature", label: "Signature Resizer" },
                    { id: "compress", label: "Compress Image" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={settings.mode === m.id}
                    onClick={() => handleSelectMode(m.id)}
                    className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                      settings.mode === m.id
                        ? "bg-indigo text-white shadow-sm"
                        : "text-inksoft hover:bg-surface/70 hover:text-ink"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="mx-auto max-w-md space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-soft text-indigo">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>

                <h2 className="text-lg font-bold text-ink sm:text-xl">
                  {decoding
                    ? "Validating & decoding image..."
                    : "Drop your photo, signature, or scan here"}
                </h2>
                <p className="text-sm text-inksoft">
                  Your image stays on your device. Adjust the crop, choose your
                  dimensions, and download without a watermark.
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={decoding}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center rounded-xl bg-indigo px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2"
                  >
                    Choose Image from Device
                  </button>
                </div>

                <div className="pt-4">
                  <p className="text-xs font-medium text-inksoft">
                    Or test immediately with built-in samples:
                  </p>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      disabled={decoding}
                      onClick={() => void loadSample("photo")}
                      className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
                    >
                      Load Sample Portrait
                    </button>
                    <button
                      type="button"
                      disabled={decoding}
                      onClick={() => void loadSample("signature")}
                      className="rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
                    >
                      Load Transparent Signature
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <StagePreview
              source={source}
              settings={settings}
              output={output}
              processing={processing}
              inspect100={inspect100}
              onToggleInspect100={() => setInspect100((v) => !v)}
              onUpdateSettings={handleUpdateSettings}
              onResetFraming={handleResetFraming}
              onChangeImage={() => fileInputRef.current?.click()}
            />
          )}
        </div>

        <SettingsPanel
          settings={settings}
          output={output}
          processing={processing}
          copiedShare={copiedShare}
          hasSource={!!source}
          onSelectMode={handleSelectMode}
          onSelectPreset={handleSelectPreset}
          onUpdateSettings={handleUpdateSettings}
          onDownload={handleDownload}
          onCopyShareLink={() => void handleCopyShareLink()}
        />
      </div>
    </div>
  );
}
