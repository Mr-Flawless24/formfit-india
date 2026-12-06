import { describe, expect, it } from "vitest";
import { parseAgentJsonPayload, sanitizeActions } from "../ai/actions";
import { runLocalAgentFallback } from "../ai/local-fallback";
import { getDefaultSettingsForMode } from "../presets";

describe("AI agent action sanitization & local fallback", () => {
  it("parses markdown-fenced MiniMax JSON and clamps/validates actions safely", () => {
    const raw = `\`\`\`json
{
  "reply": "Updated photo for SSC and zoomed in.",
  "actions": [
    { "type": "apply_preset", "presetId": "photo-upsc-ssc" },
    { "type": "update_settings", "patch": { "width": 99999, "zoom": 9.5, "panX": -5, "rotation": 90 } },
    { "type": "navigate", "path": "https://evil.example.com" },
    { "type": "navigate", "path": "/banking-ibps-sbi-photo-resizer" }
  ]
}
\`\`\``;

    const parsed = parseAgentJsonPayload(raw, "minimax", "minimaxai/minimax-m3.1-flash");
    expect(parsed.source).toBe("minimax");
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
});
