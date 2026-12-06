"use client";

import { useState } from "react";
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

const QUICK_KB_TARGETS = [10, 20, 30, 40, 50, 100, 150, 200];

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
  const [unit, setUnit] = useState<"px" | "cm">("px");
  const [dpi, setDpi] = useState<number>(200);

  const cmWidth = Math.round((settings.width / dpi) * 2.54 * 100) / 100;
  const cmHeight = Math.round((settings.height / dpi) * 2.54 * 100) / 100;

  const extLabel =
    settings.format === "image/png"
      ? "PNG"
      : settings.format === "image/webp"
      ? "WebP"
      : "JPEG";

  return (
    <aside
      aria-label="Output dimensions, compression, and download settings"
      className="space-y-4 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5"
    >
      {/* 1. Organized Primary Mode Tabs */}
      <div>
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-inksoft">
          1. Select Tool Mode
        </span>
        <div
          role="tablist"
          aria-label="Editor mode"
          className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-xl bg-raised p-1"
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
                className={`min-h-[40px] rounded-lg px-2 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                  active
                    ? "bg-indigo text-white shadow-sm"
                    : "text-inksoft hover:bg-surface/70 hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Target Exam Preset & Size Card */}
      <div className="space-y-3 rounded-xl border border-line/80 bg-canvas/60 p-3">
        <div>
          <label
            htmlFor="preset-select"
            className="block text-[11px] font-semibold uppercase tracking-wider text-inksoft"
          >
            2. Exam / Visa Preset &amp; Target Size
          </label>
          <select
            id="preset-select"
            value={settings.presetId}
            onChange={(e) => onSelectPreset(e.target.value)}
            className="mt-1.5 min-h-[42px] w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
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

        {/* Dimensions (Pixels or CM @ DPI) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-inksoft">
              Dimensions ({settings.width} × {settings.height} px)
            </span>
            <div className="inline-flex rounded-lg border border-line bg-surface p-0.5">
              <button
                type="button"
                onClick={() => setUnit("px")}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  unit === "px" ? "bg-indigo text-white" : "text-inksoft hover:text-ink"
                }`}
              >
                px
              </button>
              <button
                type="button"
                onClick={() => setUnit("cm")}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  unit === "cm" ? "bg-indigo text-white" : "text-inksoft hover:text-ink"
                }`}
              >
                cm @ DPI
              </button>
            </div>
          </div>

          {unit === "px" ? (
            <div className="grid grid-cols-2 gap-2.5">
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
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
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
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="cm-width-input" className="block text-xs font-medium text-inksoft">
                  Width (cm)
                </label>
                <input
                  id="cm-width-input"
                  type="number"
                  step="0.1"
                  min={0.5}
                  max={50}
                  value={cmWidth}
                  onChange={(e) => {
                    const cm = Math.max(0.5, Number(e.target.value) || 1);
                    onUpdateSettings({
                      width: Math.max(16, Math.min(4096, Math.round((cm / 2.54) * dpi))),
                    });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
                />
              </div>
              <div>
                <label htmlFor="cm-height-input" className="block text-xs font-medium text-inksoft">
                  Height (cm)
                </label>
                <input
                  id="cm-height-input"
                  type="number"
                  step="0.1"
                  min={0.5}
                  max={50}
                  value={cmHeight}
                  onChange={(e) => {
                    const cm = Math.max(0.5, Number(e.target.value) || 1);
                    onUpdateSettings({
                      height: Math.max(16, Math.min(4096, Math.round((cm / 2.54) * dpi))),
                    });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
                />
              </div>
              <div>
                <label htmlFor="dpi-input" className="block text-xs font-medium text-inksoft">
                  DPI
                </label>
                <select
                  id="dpi-input"
                  value={dpi}
                  onChange={(e) => {
                    const nextDpi = Number(e.target.value) || 200;
                    setDpi(nextDpi);
                    onUpdateSettings({
                      width: Math.max(16, Math.min(4096, Math.round((cmWidth / 2.54) * nextDpi))),
                      height: Math.max(16, Math.min(4096, Math.round((cmHeight / 2.54) * nextDpi))),
                    });
                  }}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink"
                >
                  <option value={100}>100</option>
                  <option value={150}>150</option>
                  <option value={200}>200</option>
                  <option value={300}>300</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* KB range & format */}
        <div className="grid grid-cols-3 gap-2">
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
              className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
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
              className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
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
              className="mt-1 min-h-[40px] w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
            >
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
              <option value="image/png">PNG</option>
            </select>
          </div>
        </div>

        {/* 1-click quick Max KB chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] font-medium text-inksoft">Quick Max:</span>
          {QUICK_KB_TARGETS.map((kb) => {
            const active = settings.maxKb === kb;
            return (
              <button
                key={kb}
                type="button"
                onClick={() => onUpdateSettings({ maxKb: kb, minKb: Math.min(settings.minKb, kb) })}
                className={`min-h-[30px] rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  active
                    ? "bg-indigo text-white"
                    : "bg-surface text-inksoft ring-1 ring-line hover:text-ink"
                }`}
              >
                {kb} KB
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Framing, Rotate, Zoom & Background Card */}
      <div className="space-y-3 rounded-xl border border-line/80 bg-canvas/60 p-3">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-inksoft">
          3. Framing &amp; Canvas Background
        </span>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-line bg-surface p-0.5">
            <button
              type="button"
              onClick={() => onUpdateSettings({ fitMode: "crop" })}
              aria-pressed={settings.fitMode === "crop"}
              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-semibold transition ${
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
              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                settings.fitMode === "fit"
                  ? "bg-indigo text-white"
                  : "text-inksoft hover:text-ink"
              }`}
            >
              Fit + Padding
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                rotation: (((settings.rotation + 90) % 360) as 0 | 90 | 180 | 270),
              })
            }
            className="min-h-[36px] rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
          >
            Rotate 90° ({settings.rotation}°)
          </button>
        </div>

        {/* Zoom slider */}
        <div>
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
            className="mt-1.5 h-6 w-full cursor-pointer accent-indigo"
          />
        </div>

        {/* Background swatches */}
        <div>
          <span className="block text-xs font-medium text-inksoft">
            Background / Padding Color
          </span>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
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
                  className={`h-8 w-8 rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo ${
                    active ? "ring-2 ring-indigo ring-offset-2 border-indigo" : "border-line"
                  }`}
                />
              );
            })}
            {settings.format !== "image/jpeg" && (
              <button
                type="button"
                onClick={() => onUpdateSettings({ paddingColor: "transparent" })}
                aria-pressed={settings.paddingColor === "transparent"}
                className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold ${
                  settings.paddingColor === "transparent"
                    ? "border-indigo bg-indigo-soft text-indigo-deep"
                    : "border-line bg-surface text-inksoft hover:bg-raised"
                }`}
              >
                Transparent
              </button>
            )}
          </div>
        </div>

        {/* Signature ink & photo clarity enhancement */}
        {settings.mode === "signature" ? (
          <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs">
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
        ) : (
          <label className="flex min-h-[42px] cursor-pointer items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs">
            <span className="font-medium text-ink">
              Auto enhance clarity &amp; contrast
            </span>
            <input
              type="checkbox"
              checked={Boolean(settings.enhanceImage)}
              onChange={(e) => onUpdateSettings({ enhanceImage: e.target.checked })}
              className="h-4 w-4 accent-indigo"
            />
          </label>
        )}
      </div>

      {/* Output verification & Feasibility status */}
      <div aria-live="polite">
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
      <div className="space-y-2">
        <button
          type="button"
          disabled={!hasSource || !output || processing}
          onClick={onDownload}
          className="min-h-[46px] w-full rounded-xl bg-indigo px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-deep disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2"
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
          className="min-h-[40px] w-full rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          {copiedShare ? "Copied Shareable Preset Link!" : "Copy Shareable Settings Link"}
        </button>
      </div>
    </aside>
  );
}
