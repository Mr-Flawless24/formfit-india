import { describe, expect, it } from "vitest";
import { getDefaultSettingsForMode } from "../presets";
import { decodeShareParams, encodeShareParams } from "../share";

describe("versioned share-link codec", () => {
  it("round-trips photo, signature, and compress settings cleanly", () => {
    const photo = {
      ...getDefaultSettingsForMode("photo", "photo-nta"),
      width: 240,
      height: 300,
      minKb: 15,
      maxKb: 80,
      rotation: 90 as const,
      zoom: 1.45,
      panX: -0.25,
      panY: 0.3,
    };

    const qs = encodeShareParams(photo);
    expect(qs).toContain("v=1");
    expect(qs).not.toContain("data:");

    const decoded = decodeShareParams(qs);
    expect(decoded.hasShareParams).toBe(true);
    expect(decoded.warnings).toEqual([]);
    expect(decoded.settings).toMatchObject({
      mode: "photo",
      presetId: "photo-nta",
      width: 240,
      height: 300,
      minKb: 15,
      maxKb: 80,
      rotation: 90,
      zoom: 1.45,
      panX: -0.25,
      panY: 0.3,
    });

    const sig = {
      ...getDefaultSettingsForMode("signature", "sig-transparent-png"),
      enhanceSignatureInk: true,
    };
    const sigDecoded = decodeShareParams(encodeShareParams(sig));
    expect(sigDecoded.settings.paddingColor).toBe("transparent");
    expect(sigDecoded.settings.format).toBe("image/png");
    expect(sigDecoded.settings.enhanceSignatureInk).toBe(true);
  });

  it("clamps out-of-range numbers and rejects malicious/invalid values safely", () => {
    const decoded = decodeShareParams(
      "?v=1&m=photo&p=photo-upsc-ssc&w=999999&h=-5&min=200&max=50&bg=javascript:alert(1)&rot=45&z=99&px=-5"
    );
    expect(decoded.hasShareParams).toBe(true);
    expect(decoded.settings.width).toBe(4096);
    expect(decoded.settings.height).toBe(16);
    expect(decoded.settings.maxKb).toBe(50);
    expect(decoded.settings.minKb).toBe(50); // clamped <= maxKb
    expect(decoded.settings.paddingColor).toBe("#FFFFFF");
    expect(decoded.settings.rotation).toBe(0);
    expect(decoded.settings.zoom).toBe(4);
    expect(decoded.settings.panX).toBe(-1);
    expect(decoded.warnings.length).toBeGreaterThan(0);
  });

  it("handles unsupported share version gracefully", () => {
    const decoded = decodeShareParams("?v=99&m=signature", "signature");
    expect(decoded.hasShareParams).toBe(false);
    expect(decoded.settings.mode).toBe("signature");
    expect(decoded.warnings[0]).toContain("Unsupported share link version");
  });
});
