"use client";

import { getPresetsForMode } from "@/lib/presets";
import type { EditorMode, EditorSettings, OutputFormat, ProcessedOutput } from "@/lib/types";

interface SettingsPanelProps {
  settings: EditorSettings;
  output: ProcessedOutput | null;
  processing: boolean;
  copiedShare: boolean;
  hasSource: boolean;
  onSelectMode: (mode: EditorMode) => void;
  onSelectPreset: (presetId: string) => void;
  onUpdateSettings: (patch: Partial<EditorSettings>) => void;
  onDownload: () => void;
  onCopyShareLink: () => void;
}

const PADDING_SWATCHES = [
  { label: "White", value: "#FFFFFF" },
  { label: "Off-White", value: "#F8FAFC" },
  { label: "Light Gray", value: "#E2E8F0" },
  { label: "Black", value: "#000000" },
];

export function SettingsPanel({
  settings,
  output,
  processing,
  copiedShare,
  hasSource,
  onSelectMode,
  onSelectPreset,
  onUpdateSettings,
  onDownload,
  onCopyShareLink,
}: SettingsPanelProps) {
  const modePresets = getPresetsForMode(settings.mode);
  const activePreset = modePresets.find((p) => p.id === settings.presetId);

  const extLabel =
    settings.format === "image/png"
      ? "PNG"
      : settings.format === "image/webp"
      ? "WebP"
      : "JPEG";

  return (
    <aside
      aria-label="Output dimensions, compression, and download settings"
      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-card sm:p-5"
    >
      {/* Mode selector */}
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-inksoft">
          Mode
        </span>
        <div
          role="tablist"
          aria-label="Editor mode"
          className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl bg-stone-100 p-1"
        >
          {(
            [
              { id: "photo", label: "Photo" },
              { id: "signature", label: "Signature" },
              { id: "compress", label: "Compress" },
            ] as const
          ).map((tab) => {
            const active = settings.mode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectMode(tab.id)}
                className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                  active
                    ? "bg-indigo text-white shadow-sm"
                    : "text-inksoft hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preset picker */}
      <div className="mt-4">
        <label
          htmlFor="preset-select"
          className="block text-xs font-semibold uppercase tracking-wider text-inksoft"
        >
          Preset
        </label>
        <select
          id="preset-select"
          value={settings.presetId}
          onChange={(e) => onSelectPreset(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          {modePresets.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label} — {preset.subtitle}
            </option>
          ))}
        </select>
        {activePreset && (
          <p className="mt-1.5 text-[11px] leading-relaxed text-inksoft">
            {activePreset.note}
          </p>
        )}
      </div>

      {/* Dimensions */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="width-input" className="block text-xs font-medium text-inksoft">
            {settings.mode === "compress" && activePreset?.keepAspectRatio
              ? "Max Width (px)"
              : "Width (px)"}
          </label>
          <input
            id="width-input"
            type="number"
            min={16}
            max={4096}
            value={settings.width}
            onChange={(e) =>
              onUpdateSettings({
                width: Math.max(16, Math.min(4096, Number(e.target.value) || 16)),
              })
            }
            className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          />
        </div>
        <div>
          <label htmlFor="height-input" className="block text-xs font-medium text-inksoft">
            {settings.mode === "compress" && activePreset?.keepAspectRatio
              ? "Max Height (px)"
              : "Height (px)"}
          </label>
          <input
            id="height-input"
            type="number"
            min={16}
            max={4096}
            value={settings.height}
            onChange={(e) =>
              onUpdateSettings({
                height: Math.max(16, Math.min(4096, Number(e.target.value) || 16)),
              })
            }
            className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          />
        </div>
      </div>

      {/* KB range & format */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div>
          <label htmlFor="min-kb-input" className="block text-xs font-medium text-inksoft">
            Min KB
          </label>
          <input
            id="min-kb-input"
            type="number"
            min={0}
            max={10000}
            value={settings.minKb}
            onChange={(e) =>
              onUpdateSettings({
                minKb: Math.max(0, Math.min(10000, Number(e.target.value) || 0)),
              })
            }
            className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          />
        </div>
        <div>
          <label htmlFor="max-kb-input" className="block text-xs font-medium text-inksoft">
            Max KB
          </label>
          <input
            id="max-kb-input"
            type="number"
            min={0}
            max={10000}
            value={settings.maxKb}
            onChange={(e) =>
              onUpdateSettings({
                maxKb: Math.max(0, Math.min(10000, Number(e.target.value) || 0)),
              })
            }
            className="mt-1 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          />
        </div>
        <div>
          <label htmlFor="format-select" className="block text-xs font-medium text-inksoft">
            Format
          </label>
          <select
            id="format-select"
            value={settings.format}
            onChange={(e) => {
              const fmt = e.target.value as OutputFormat;
              onUpdateSettings({
                format: fmt,
                paddingColor:
                  fmt === "image/jpeg" && settings.paddingColor === "transparent"
                    ? "#FFFFFF"
                    : settings.paddingColor,
                flattenPreview: fmt === "image/jpeg" && settings.mode === "signature",
              });
            }}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          >
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>

      {/* Fit Mode & Rotate */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-xs font-medium text-inksoft">Framing</span>
          <div className="mt-1 inline-flex rounded-lg border border-stone-300 p-0.5">
            <button
              type="button"
              onClick={() => onUpdateSettings({ fitMode: "crop" })}
              aria-pressed={settings.fitMode === "crop"}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                settings.fitMode === "crop"
                  ? "bg-indigo text-white"
                  : "text-inksoft hover:text-ink"
              }`}
            >
              Crop-to-Fill
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ fitMode: "fit" })}
              aria-pressed={settings.fitMode === "fit"}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                settings.fitMode === "fit"
                  ? "bg-indigo text-white"
                  : "text-inksoft hover:text-ink"
              }`}
            >
              Fit + Padding
            </button>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-inksoft">Rotate</span>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                rotation: (((settings.rotation + 90) % 360) as 0 | 90 | 180 | 270),
              })
            }
            className="mt-1 rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-ink hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          >
            Rotate 90° ({settings.rotation}°)
          </button>
        </div>
      </div>

      {/* Zoom slider */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="zoom-range" className="font-medium text-inksoft">
            Zoom
          </label>
          <span className="font-semibold text-ink">{Math.round(settings.zoom * 100)}%</span>
        </div>
        <input
          id="zoom-range"
          type="range"
          min={0.5}
          max={4.0}
          step={0.05}
          value={settings.zoom}
          onChange={(e) => onUpdateSettings({ zoom: Number(e.target.value) })}
          className="mt-1 w-full accent-indigo"
        />
      </div>

      {/* Padding / Background color */}
      <div className="mt-4">
        <span className="block text-xs font-medium text-inksoft">
          Background / Padding Color
        </span>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {PADDING_SWATCHES.map((sw) => {
            const active = settings.paddingColor.toUpperCase() === sw.value;
            return (
              <button
                key={sw.value}
                type="button"
                aria-label={`Background ${sw.label}`}
                aria-pressed={active}
                onClick={() => onUpdateSettings({ paddingColor: sw.value })}
                style={{ backgroundColor: sw.value }}
                className={`h-7 w-7 rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                  active ? "ring-2 ring-indigo ring-offset-2 border-indigo" : "border-stone-300"
                }`}
              />
            );
          })}
          {settings.format !== "image/jpeg" && (
            <button
              type="button"
              onClick={() => onUpdateSettings({ paddingColor: "transparent" })}
              aria-pressed={settings.paddingColor === "transparent"}
              className={`rounded-lg border px-2 py-1 text-xs font-medium ${
                settings.paddingColor === "transparent"
                  ? "border-indigo bg-indigo-soft text-indigo-deep"
                  : "border-stone-300 text-inksoft hover:bg-stone-50"
              }`}
            >
              Transparent
            </button>
          )}
        </div>
      </div>

      {/* Signature ink enhancement */}
      {settings.mode === "signature" && (
        <label className="mt-4 flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-stone-200 bg-canvas px-3 py-2 text-xs">
          <span className="font-medium text-ink">
            Clean paper background &amp; sharpen ink
          </span>
          <input
            type="checkbox"
            checked={settings.enhanceSignatureInk}
            onChange={(e) => onUpdateSettings({ enhanceSignatureInk: e.target.checked })}
            className="h-4 w-4 accent-indigo"
          />
        </label>
      )}

      {/* Output verification & Feasibility status */}
      <div aria-live="polite" className="mt-5">
        {hasSource && output && (
          <div
            className={`rounded-xl border p-3 text-xs ${
              output.feasibility.feasible
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                : "border-amber-300 bg-amber-50 text-amber-950"
            }`}
          >
            <p className="font-semibold">{output.feasibility.headline}</p>
            <p className="mt-1 leading-relaxed opacity-90">{output.feasibility.detail}</p>
            {output.feasibility.suggestion && (
              <p className="mt-1.5 font-medium text-accent">
                Tip: {output.feasibility.suggestion}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Primary actions */}
      <div className="mt-4 space-y-2">
        <button
          type="button"
          disabled={!hasSource || !output || processing}
          onClick={onDownload}
          className="w-full rounded-xl bg-indigo px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-deep disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2"
        >
          {processing
            ? "Encoding..."
            : output
            ? `Download ${extLabel} (${output.kb} KB)`
            : `Download ${extLabel}`}
        </button>

        <button
          type="button"
          onClick={onCopyShareLink}
          className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          {copiedShare ? "Copied Shareable Preset Link!" : "Copy Shareable Settings Link"}
        </button>
      </div>
    </aside>
  );
}
