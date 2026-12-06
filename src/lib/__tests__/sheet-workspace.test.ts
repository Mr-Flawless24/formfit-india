import { describe, expect, it } from "vitest";
import { sanitizeActions } from "../ai/actions";
import {
  arrangeSheetLayers,
  clampLayerToCanvas,
  classifySheetImage,
  computeInitialLayerPlacement,
  fitSheetLayerToCanvas,
  resolveSheetTargetLayers,
  stepWorkspaceResolution,
  type SheetLayer,
} from "../sheet/workspace";

describe("16:9 sheet workspace classifier and layout", () => {
  it("classifies signatures via filename, transparency+aspect, and ink strip heuristics", () => {
    expect(
      classifySheetImage({
        width: 240,
        height: 200,
        hasTransparency: false,
        fileName: "my-sign.png",
      }).role
    ).toBe("signature");

    expect(
      classifySheetImage({
        width: 320,
        height: 110,
        hasTransparency: true,
        fileName: "scan1.png",
      }).role
    ).toBe("signature");

    expect(
      classifySheetImage({
        width: 360,
        height: 120,
        hasTransparency: false,
        brightPixelRatio: 0.85,
        darkPixelRatio: 0.08,
      }).role
    ).toBe("signature");
  });

  it("classifies passport photos and document scans accurately", () => {
    expect(
      classifySheetImage({
        width: 400,
        height: 460,
        hasTransparency: false,
        fileName: "candidate.jpg",
      }).role
    ).toBe("passport_photo");

    expect(
      classifySheetImage({
        width: 1200,
        height: 850,
        hasTransparency: false,
        fileName: "certificate.png",
      }).role
    ).toBe("document");
  });

  it("places signature directly below passport photo by default", () => {
    const photoBox = computeInitialLayerPlacement({
      role: "passport_photo",
      sourceWidth: 400,
      sourceHeight: 460,
      canvasWidth: 1280,
      canvasHeight: 720,
      existingLayers: [],
    });

    const photoLayer: SheetLayer = {
      id: "layer-photo",
      label: "Passport Photo",
      fileName: "photo.png",
      role: "passport_photo",
      detectedReason: "test",
      sourceWidth: 400,
      sourceHeight: 460,
      hasTransparency: false,
      rotation: 0,
      ...photoBox,
    };

    const sigBox = computeInitialLayerPlacement({
      role: "signature",
      sourceWidth: 320,
      sourceHeight: 110,
      canvasWidth: 1280,
      canvasHeight: 720,
      existingLayers: [photoLayer],
    });

    expect(sigBox.y).toBeGreaterThanOrEqual(photoLayer.y + photoLayer.height + 20);
    expect(sigBox.x + sigBox.width / 2).toBeCloseTo(photoLayer.x + photoLayer.width / 2, -1);
  });

  it("arranges layers cleanly in photo_with_signature_below and side_by_side modes", () => {
    const base: SheetLayer[] = [
      {
        id: "p1",
        label: "Passport Photo",
        fileName: "p1.png",
        role: "passport_photo",
        detectedReason: "test",
        sourceWidth: 400,
        sourceHeight: 460,
        hasTransparency: false,
        x: 50,
        y: 50,
        width: 240,
        height: 280,
        rotation: 0,
      },
      {
        id: "s1",
        label: "Signature",
        fileName: "s1.png",
        role: "signature",
        detectedReason: "test",
        sourceWidth: 300,
        sourceHeight: 100,
        hasTransparency: true,
        x: 900,
        y: 50,
        width: 300,
        height: 100,
        rotation: 0,
      },
    ];

    const stacked = arrangeSheetLayers(base, "photo_with_signature_below", 1280, 720);
    expect(stacked[1].y).toBeGreaterThan(stacked[0].y + stacked[0].height);
    expect(stacked[0].x).toBe(Math.round((1280 - 240) / 2));

    const side = arrangeSheetLayers(base, "side_by_side", 1280, 720);
    expect(side[1].x).toBeGreaterThan(side[0].x + side[0].width);
    expect(side[0].y).toBe(Math.round((720 - 280) / 2));
  });

  it("clamps layers safely inside 16:9 canvas bounds", () => {
    const clamped = clampLayerToCanvas(
      {
        id: "x",
        label: "Other",
        fileName: "x.png",
        role: "other",
        detectedReason: "test",
        sourceWidth: 500,
        sourceHeight: 500,
        hasTransparency: false,
        x: 1250,
        y: 700,
        width: 200,
        height: 200,
        rotation: 0,
      },
      1280,
      720
    );
    expect(clamped.x).toBe(1080);
    expect(clamped.y).toBe(520);
  });

  it("sanitizes sheet_* AI agent actions with strict bounds", () => {
    const actions = sanitizeActions([
      {
        type: "sheet_add_sample",
        kind: "both",
        layout: "photo_with_signature_below",
      },
      {
        type: "sheet_update_layer",
        target: "passport_photo",
        patch: { width: 99999, height: 10, role: "passport_photo", rotation: 90 },
      },
      {
        type: "sheet_arrange",
        layout: "side_by_side",
      },
      {
        type: "sheet_export_settings",
        patch: { canvasWidth: 1920, canvasHeight: 1080, maxKb: 150, format: "jpeg" },
      },
      {
        type: "sheet_fit_layer",
        target: "all",
        mode: "maximize",
      },
      {
        type: "sheet_enhance",
        target: "all",
        enhance: true,
      },
      {
        type: "sheet_download",
      },
    ]);

    expect(actions).toHaveLength(7);
    expect(actions[1]).toEqual({
      type: "sheet_update_layer",
      target: "passport_photo",
      patch: { width: 3840, height: 24, role: "passport_photo", rotation: 90 },
    });
    expect(actions[3]).toEqual({
      type: "sheet_export_settings",
      patch: {
        canvasWidth: 1920,
        canvasHeight: 1080,
        maxKb: 150,
        format: "image/jpeg",
      },
    });
    expect(actions[4]).toEqual({
      type: "sheet_fit_layer",
      target: "all",
      mode: "maximize",
    });
    expect(actions[5]).toEqual({
      type: "sheet_enhance",
      target: "all",
      enhance: true,
    });
  });

  it("maximizes, fills, minimizes layers and steps workspace resolution cleanly", () => {
    const layer: SheetLayer = {
      id: "l1",
      label: "Passport Photo",
      fileName: "photo.jpg",
      role: "passport_photo",
      detectedReason: "test",
      sourceWidth: 400,
      sourceHeight: 500,
      hasTransparency: false,
      x: 400,
      y: 150,
      width: 240,
      height: 300,
      rotation: 0,
    };

    const maxed = fitSheetLayerToCanvas(layer, 1280, 720, "maximize");
    expect(maxed.height).toBeCloseTo(Math.round(720 * 0.92), -1);

    const filled = fitSheetLayerToCanvas(layer, 1280, 720, "fill");
    expect(filled.width).toBe(1280);
    expect(filled.height).toBe(720);
    expect(filled.fitMode).toBe("cover");

    const minimized = fitSheetLayerToCanvas(filled, 1280, 720, "minimize");
    expect(minimized.height).toBeLessThan(260);
    expect(minimized.fitMode).toBe("contain");

    expect(stepWorkspaceResolution(1280, 720, "increase")).toEqual({
      canvasWidth: 1920,
      canvasHeight: 1080,
    });
    expect(stepWorkspaceResolution(1280, 720, "decrease")).toEqual({
      canvasWidth: 960,
      canvasHeight: 540,
    });
    expect(stepWorkspaceResolution(720, 1280, "increase")).toEqual({
      canvasWidth: 1080,
      canvasHeight: 1920,
    });
  });

  it("resolves positional targets (top/bottom) and fills remaining white space without stretching over other layers", () => {
    const topLayer: SheetLayer = {
      id: "top-1",
      label: "Top Image",
      fileName: "top.jpg",
      role: "document",
      detectedReason: "test",
      sourceWidth: 720,
      sourceHeight: 400,
      hasTransparency: false,
      x: 0,
      y: 0,
      width: 720,
      height: 400,
      rotation: 0,
    };
    const bottomLayer: SheetLayer = {
      id: "bot-2",
      label: "Bottom Image",
      fileName: "bottom.jpg",
      role: "document",
      detectedReason: "test",
      sourceWidth: 720,
      sourceHeight: 440,
      hasTransparency: false,
      x: 180,
      y: 450,
      width: 360,
      height: 220,
      rotation: 0,
    };

    expect(Array.from(resolveSheetTargetLayers([topLayer, bottomLayer], "top", "top-1"))).toEqual(["top-1"]);
    expect(Array.from(resolveSheetTargetLayers([topLayer, bottomLayer], "bottom", "top-1"))).toEqual(["bot-2"]);

    const fitted = fitSheetLayerToCanvas(bottomLayer, 720, 1280, "fill_remaining", undefined, [topLayer]);
    expect(fitted.y).toBeGreaterThanOrEqual(400);
    expect(fitted.fitMode).toBe("contain");
    expect(fitted.width).toBe(720);
    expect(fitted.height).toBe(440);
  });
});
