import { describe, expect, it } from "vitest";
import { runLocalAgentFallback } from "../ai/local-fallback";
import {
  analyzeNotificationRulesText,
  extractTextFromPdfBytes,
  type NotificationAttachment,
} from "../ai/notification-reader";
import { getDefaultSettingsForMode } from "../presets";

describe("notification reader & rule extractor", () => {
  it("extracts text cleanly from uncompressed PDF content streams", async () => {
    const samplePdf =
      "%PDF-1.4\n1 0 obj\n<< /Length 72 >>\nstream\nBT /F1 12 Tf 72 720 Td (SSC Photo 240x300 px 20 to 50 KB JPEG white background) Tj ET\nendstream\nendobj\n%%EOF";
    const bytes = new TextEncoder().encode(samplePdf);
    const extracted = await extractTextFromPdfBytes(bytes);

    expect(extracted).toContain("SSC Photo 240x300 px 20 to 50 KB JPEG white background");
  });

  it("extracts exact photo dimensions, KB range, format, and queues download when source image is loaded", () => {
    const res = analyzeNotificationRulesText({
      text: "SSC Official Notice: Upload passport photograph 240x300 px between 15 to 45 KB in JPEG format with white background.",
      fileName: "ssc-notice.pdf",
      hasSourceImage: true,
      isSheetContext: false,
    });

    expect(res.reply).toContain("240 × 300 px");
    expect(res.reply).toContain("15–45 KB");
    expect(res.actions).toContainEqual({ type: "set_mode", mode: "photo" });
    expect(res.actions).toContainEqual({
      type: "update_settings",
      patch: {
        width: 240,
        height: 300,
        minKb: 15,
        maxKb: 45,
        format: "image/jpeg",
        paddingColor: "#FFFFFF",
      },
    });
    expect(res.actions).toContainEqual({ type: "trigger_download" });
    expect(res.links).toContainEqual({
      title: "SSC Official Portal",
      url: "https://ssc.gov.in/",
    });
  });

  it("handles signature notifications cleanly and skips auto-download when no image is loaded", () => {
    const res = analyzeNotificationRulesText({
      text: "Upload Signature 140x60 px 10-20 KB PNG.",
      fileName: "sig-rules.png",
      hasSourceImage: false,
      isSheetContext: false,
    });

    expect(res.actions).toContainEqual({ type: "set_mode", mode: "signature" });
    expect(res.actions.some((a) => a.type === "trigger_download")).toBe(false);
  });

  it("configures 16:9 sheet workspace layers and triggers sheet_download when layers exist", () => {
    const res = analyzeNotificationRulesText({
      text: "Photo size 320x360 px max 150 KB JPEG",
      fileName: "drdo.pdf",
      hasSourceImage: false,
      isSheetContext: true,
      sheetLayerCount: 2,
    });

    expect(res.actions).toContainEqual({
      type: "sheet_update_layer",
      target: "passport_photo",
      patch: { width: 320, height: 360 },
    });
    expect(res.actions).toContainEqual({
      type: "sheet_export_settings",
      patch: { maxKb: 150, format: "image/jpeg" },
    });
    expect(res.actions).toContainEqual({ type: "sheet_download" });
  });

  it("answers general non-exam image queries without forcing exam-notification assumptions", () => {
    const imgAtt: NotificationAttachment = {
      id: "att-1",
      fileName: "random-desk.jpg",
      kind: "image",
      width: 1024,
      height: 768,
    };
    const res = runLocalAgentFallback(
      "What is this image?",
      { route: "/", hasSourceImage: false, settings: getDefaultSettingsForMode("photo") },
      [imgAtt]
    );
    expect(res.reply).toContain("random-desk.jpg");
    expect(res.reply).toContain("1024 × 768 px");
    expect(res.reply).not.toContain("Extracted Notification Rules");
  });

  it("arranges two uploaded images vertically with signature below candidate photo on request", () => {
    const atts: NotificationAttachment[] = [
      { id: "a1", fileName: "face.jpg", kind: "image", width: 400, height: 500 },
      { id: "a2", fileName: "sign.png", kind: "image", width: 300, height: 100 },
    ];
    const res = runLocalAgentFallback(
      "Make it vertical, add the signature below to the candidate's face, and download",
      { route: "/", hasSourceImage: false, settings: getDefaultSettingsForMode("photo") },
      atts
    );
    expect(res.actions).toContainEqual({ type: "navigate", path: "/sheet-workspace/" });
    expect(res.actions).toContainEqual({
      type: "sheet_export_settings",
      patch: { canvasWidth: 720, canvasHeight: 1280 },
    });
    expect(res.actions).toContainEqual({
      type: "sheet_add_uploaded",
      layout: "vertical_stack",
    });
    expect(res.actions).toContainEqual({ type: "sheet_download" });
  });
});
