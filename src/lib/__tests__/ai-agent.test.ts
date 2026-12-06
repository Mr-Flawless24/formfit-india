import { describe, expect, it } from "vitest";
import { parseAgentJsonPayload, sanitizeActions, sanitizeLinks } from "../ai/actions";
import { runLocalAgentFallback } from "../ai/local-fallback";
import { getDefaultSettingsForMode } from "../presets";

describe("AI agent action sanitization & local fallback", () => {
  it("parses markdown-fenced cloud JSON and clamps/validates actions and links safely", () => {
    const raw = `\`\`\`json
{
  "reply": "Updated photo for SSC and zoomed in.",
  "links": [
    { "title": "SSC Official", "url": "https://ssc.gov.in/" },
    { "title": "Bad Link", "url": "javascript:alert(1)" }
  ],
  "actions": [
    { "type": "apply_preset", "presetId": "photo-upsc-ssc" },
    { "type": "update_settings", "patch": { "width": 99999, "zoom": 9.5, "panX": -5, "rotation": 90 } },
    { "type": "navigate", "path": "https://evil.example.com" },
    { "type": "navigate", "path": "/banking-ibps-sbi-photo-resizer" }
  ]
}
\`\`\``;

    const parsed = parseAgentJsonPayload(raw, "cloud", "JOB AI");
    expect(parsed.source).toBe("cloud");
    expect(parsed.links).toEqual([{ title: "SSC Official", url: "https://ssc.gov.in/" }]);
    expect(sanitizeLinks([{ title: "Bad", url: "data:text/html,hi" }])).toEqual([]);
    expect(parsed.actions).toHaveLength(3);
    expect(parsed.actions[1]).toEqual({
      type: "update_settings",
      patch: { width: 4096, zoom: 4, panX: -1, rotation: 90 },
    });
    expect(parsed.actions[2]).toEqual({
      type: "navigate",
      path: "/banking-ibps-sbi-photo-resizer/",
    });
  });

  it("drops unknown presets and invalid formats", () => {
    const safe = sanitizeActions([
      { type: "apply_preset", presetId: "nonexistent" },
      { type: "update_settings", patch: { format: "image/svg+xml", paddingColor: "red" } },
    ]);
    expect(safe).toEqual([]);
  });

  it("handles exam calendar questions and natural-language resize/crop commands", () => {
    const baseCtx = {
      route: "/",
      hasSourceImage: false,
      settings: getDefaultSettingsForMode("photo"),
    };

    const exams = runLocalAgentFallback("Which exams are coming and what formats?", baseCtx);
    expect(exams.reply).toContain("SSC");
    expect(exams.reply).toContain("IBPS");
    expect(exams.reply).toContain("UPSC");
    expect(exams.links?.length).toBeGreaterThan(0);

    const cmd = runLocalAgentFallback(
      "Set IBPS Left Thumb Impression 240x240 20 to 50 kb zoom 135% rotate",
      baseCtx
    );
    expect(cmd.actions[0]).toEqual({ type: "apply_preset", presetId: "sig-banking-thumb" });
    expect(cmd.actions[1]).toMatchObject({
      type: "update_settings",
      patch: { width: 240, height: 240, minKb: 20, maxKb: 50, zoom: 1.35, rotation: 90 },
    });
  });

  it("recovers clean reply and actions from truncated cloud JSON without leaking raw JSON", () => {
    const truncated = `{
  "reply": "• Top India openings updated cleanly.\\n• Photo: 200x230 px JPEG.",
  "actions": [{"type":"apply_preset","presetId":"photo-upsc-ssc"}],
  "links": [{"title":"Cut off link","url":"https://news.google.com/rss/articles/CBMiTRUNCA`;

    const parsed = parseAgentJsonPayload(truncated, "cloud", "JOB AI", [
      { title: "SSC Official Portal", url: "https://ssc.gov.in/" },
    ]);

    expect(parsed.reply).toBe("• Top India openings updated cleanly.\n• Photo: 200x230 px JPEG.");
    expect(parsed.reply).not.toContain('"links"');
    expect(parsed.actions).toEqual([{ type: "apply_preset", presetId: "photo-upsc-ssc" }]);
    expect(parsed.links).toEqual([{ title: "SSC Official Portal", url: "https://ssc.gov.in/" }]);
  });

  it("strips accidental AI model names and supports load_uploaded + canvas inspection fallback", () => {
    const cleaned = parseAgentJsonPayload(
      JSON.stringify({
        reply: "Powered by DeepSeek Vision and NVIDIA Nemotron.",
        actions: [{ type: "load_uploaded" }],
      }),
      "cloud",
      "Editor AI"
    );
    expect(cleaned.reply).not.toMatch(/DeepSeek|Nemotron|NVIDIA/i);
    expect(cleaned.reply).toContain("claude fable5.2");
    expect(cleaned.actions).toEqual([{ type: "load_uploaded" }]);

    const withCanvas = runLocalAgentFallback("Which animal is in the image?", {
      route: "/sheet-workspace/",
      hasSourceImage: false,
      settings: getDefaultSettingsForMode("photo"),
      sheetWorkspace: {
        canvasWidth: 1280,
        canvasHeight: 720,
        backgroundColor: "#FFFFFF",
        format: "image/jpeg",
        maxKb: 200,
        selectedLayerId: "l1",
        layers: [
          {
            id: "l1",
            label: "Passport Photo",
            fileName: "panda.jpg",
            role: "passport_photo",
            detectedReason: "Aspect ratio",
            x: 10,
            y: 10,
            width: 300,
            height: 300,
            rotation: 0,
          },
        ],
      },
    });
    expect(withCanvas.reply).toContain("panda.jpg");
    expect(withCanvas.reply).not.toMatch(/DeepSeek|Nemotron/i);

    const undoRes = runLocalAgentFallback("undo changes", {
      route: "/sheet-workspace/",
      hasSourceImage: false,
      settings: getDefaultSettingsForMode("photo"),
      sheetWorkspace: withCanvas.actions.length === 0 ? {
        canvasWidth: 720,
        canvasHeight: 1280,
        backgroundColor: "#FFFFFF",
        format: "image/jpeg",
        maxKb: 100,
        selectedLayerId: "l1",
        layers: [],
      } : undefined,
    });
    expect(undoRes.actions).toEqual([{ type: "sheet_undo" }]);

    const fillRemainingRes = runLocalAgentFallback("bottom image must occupy the remaining white background", {
      route: "/sheet-workspace/",
      hasSourceImage: false,
      settings: getDefaultSettingsForMode("photo"),
      sheetWorkspace: {
        canvasWidth: 720,
        canvasHeight: 1280,
        backgroundColor: "#FFFFFF",
        format: "image/jpeg",
        maxKb: 100,
        selectedLayerId: "l1",
        layers: [
          {
            id: "l1",
            label: "Top",
            fileName: "top.jpg",
            role: "document",
            detectedReason: "test",
            x: 0,
            y: 0,
            width: 720,
            height: 400,
            rotation: 0,
          },
          {
            id: "l2",
            label: "Bottom",
            fileName: "bottom.jpg",
            role: "document",
            detectedReason: "test",
            x: 100,
            y: 450,
            width: 300,
            height: 200,
            rotation: 0,
          },
        ],
      },
    });
    expect(fillRemainingRes.actions).toEqual([
      { type: "sheet_fit_layer", target: "bottom", mode: "fill_remaining" },
    ]);
  });
});
