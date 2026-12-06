import { clamp } from "../image/render";
import type { AgentAction, AgentContextSnapshot, AgentResponse } from "./actions";
import { EXAM_CATALOG } from "./knowledge";
import {
  analyzeNotificationRulesText,
  type NotificationAttachment,
} from "./notification-reader";

export function runLocalAgentFallback(
  query: string,
  ctx: AgentContextSnapshot,
  attachmentOrList?: NotificationAttachment | NotificationAttachment[] | null
): AgentResponse {
  const q = query.trim().toLowerCase();
  const actions: AgentAction[] = [];
  const notes: string[] = [];

  const attachments: NotificationAttachment[] = Array.isArray(attachmentOrList)
    ? attachmentOrList
    : attachmentOrList
    ? [attachmentOrList]
    : [];

  if (attachments.length > 0) {
    const isSheet = !!ctx.sheetWorkspace || ctx.route.includes("sheet-workspace");
    const combinedExtracted = attachments
      .map((a) => a.extractedText || "")
      .filter(Boolean)
      .join("\n");
    const imageAttachments = attachments.filter((a) => a.kind === "image");

    const wantsLayoutOrCanvas =
      imageAttachments.length >= 2 ||
      /\b(vertical|portrait|9:16|landscape|16:9|below|under|beneath|side by side|stack|combine|merge|candidate|face|signature|arrange|sheet|workspace)\b/.test(
        q
      );

    if (wantsLayoutOrCanvas && imageAttachments.length > 0) {
      const wantsVertical = /\b(vertical|portrait|9:16|tall)\b/.test(q);
      const wantsSideBySide = /\b(side by side|horizontal row)\b/.test(q);

      if (!isSheet) {
        actions.push({ type: "navigate", path: "/sheet-workspace/" });
      }
      if (wantsVertical) {
        actions.push({
          type: "sheet_export_settings",
          patch: { canvasWidth: 720, canvasHeight: 1280 },
        });
      }
      actions.push({
        type: "sheet_add_uploaded",
        layout: wantsSideBySide
          ? "side_by_side"
          : wantsVertical
          ? "vertical_stack"
          : "photo_with_signature_below",
      });
      if (q.includes("download")) {
        actions.push({ type: "sheet_download" });
      }
      return {
        reply: `Loaded your ${imageAttachments.length} uploaded image(s) onto the ${
          wantsVertical ? "vertical (720 × 1280 px)" : "16:9 (1280 × 720 px)"
        } canvas and auto-classified candidate photo/face vs signature (${
          wantsSideBySide ? "side by side" : "signature placed neatly below"
        }).`,
        actions,
        source: "local",
        model: "formfit-local-agent",
      };
    }

    const hasExplicitRules =
      combinedExtracted.length > 20 ||
      /\b(\d{2,4}\s*[x×*]\s*\d{2,4}|kb|ssc|upsc|ibps|rrb|notice|notification|rules|criteria|admit card)\b/.test(
        q
      );

    const hasExplicitSingleEdit =
      imageAttachments.length === 1 &&
      !ctx.hasSourceImage &&
      !isSheet &&
      /\b(resize|compress|crop|fit|zoom|rotate|enhance|sharpen|download|px|kb|ssc|upsc|ibps|passport|signature|png|jpg|jpeg|webp)\b/.test(
        q
      );

    if (hasExplicitRules && !hasExplicitSingleEdit) {
      const parsed = analyzeNotificationRulesText({
        text: `${combinedExtracted}\n${query}`.trim(),
        fileName: attachments.map((a) => a.fileName).join(", "),
        hasSourceImage: ctx.hasSourceImage,
        isSheetContext: isSheet,
        sheetLayerCount: ctx.sheetWorkspace?.layers.length,
      });
      return {
        reply: parsed.reply,
        actions: parsed.actions,
        links: parsed.links,
        source: "local",
        model: "formfit-local-agent",
      };
    }

    if (!hasExplicitSingleEdit) {
      // General non-notification image query offline ("What is this image?" etc.)
      const summaryList = attachments
        .map(
          (a) =>
            `• ${a.fileName} (${a.kind.toUpperCase()}${
              a.width && a.height ? `, ${a.width} × ${a.height} px` : ""
            })`
        )
        .join("\n");
      return {
        reply: `Received your uploaded file(s):\n${summaryList}\n\nVisual object/animal recognition needs the live AI endpoint (offline mode inspected image metadata cleanly). You can still command any pixel/KB edit or combine images (e.g. "Make vertical 9:16 and put signature below photo").`,
        actions: [],
        source: "local",
        model: "formfit-local-agent",
      };
    }
  }

  // Offline handling for visual inspection queries on already-loaded canvas images
  const isVisualIdentifyQuery =
    /\b(what is (?:this|in (?:the|this))|which animal|what animal|describe (?:this|the) image|identify|what do you see|tell me about (?:this|the) image)\b/.test(
      q
    );
  if (isVisualIdentifyQuery && (ctx.hasSourceImage || (ctx.sheetWorkspace?.layers.length ?? 0) > 0)) {
    const details = ctx.sheetWorkspace?.layers.length
      ? ctx.sheetWorkspace.layers
          .map((l) => `• ${l.label} (${l.fileName}: ${l.width} × ${l.height} px)`)
          .join("\n")
      : ctx.sourceMeta
      ? `• Editor Image (${ctx.sourceMeta.width} × ${ctx.sourceMeta.height} px)`
      : "• Active canvas image";
    return {
      reply: `Active workspace image(s) detected:\n${details}\n\nVisual scene/animal recognition requires the live AI endpoint (configure your AI endpoint under API if offline). Canvas resizing, cropping, KB compression, and downloads continue working locally.`,
      actions: [],
      source: "local",
      model: "formfit-local-agent",
    };
  }

  // 0. 16:9 Sheet Workspace agentic commands
  const isSheetContext = !!ctx.sheetWorkspace || ctx.route.includes("sheet-workspace");
  const layerCount = ctx.sheetWorkspace?.layers.length ?? 0;
  const wantsSheet =
    q.includes("16:9") ||
    q.includes("workspace") ||
    q.includes("sheet") ||
    q.includes("below") ||
    q.includes("side by side") ||
    (isSheetContext &&
      (q.includes("photo") ||
        q.includes("signature") ||
        q.includes("arrange") ||
        q.includes("maximize") ||
        q.includes("minimize") ||
        q.includes("fill") ||
        q.includes("fit") ||
        q.includes("enhance") ||
        q.includes("increase") ||
        q.includes("decrease") ||
        q.includes("bigger") ||
        q.includes("smaller") ||
        q.includes("shrink") ||
        q.includes("expand") ||
        q.includes("download") ||
        q.includes("rotate") ||
        q.includes("undo") ||
        q.includes("revert") ||
        q.includes("go back") ||
        q.includes("restore previous") ||
        q.includes("remaining") ||
        q.includes("occupy") ||
        q.includes("white background") ||
        q.includes("white space") ||
        q.includes("empty space") ||
        q.includes("gap")));

  if (wantsSheet) {
    if (!isSheetContext) {
      actions.push({ type: "navigate", path: "/sheet-workspace/" });
      notes.push("Opening the Multi-Image Sheet Workspace.");
    }

    if (q.includes("add") || q.includes("sample") || (!layerCount && (q.includes("photo") || q.includes("signature")))) {
      if (q.includes("photo") && q.includes("sig")) {
        actions.push({
          type: "sheet_add_sample",
          kind: "both",
          layout: q.includes("side") ? "side_by_side" : "photo_with_signature_below",
        });
        notes.push("Added passport photo and placed signature below it on the workspace.");
      } else if (q.includes("sig")) {
        actions.push({ type: "sheet_add_sample", kind: "signature" });
        notes.push("Added signature to the workspace.");
      } else if (q.includes("photo")) {
        actions.push({ type: "sheet_add_sample", kind: "photo" });
        notes.push("Added passport photo to the workspace.");
      }
    }

    const fitTarget =
      q.includes("bottom") || q.includes("lower") || q.includes("second")
        ? "bottom"
        : q.includes("top") || q.includes("upper") || q.includes("first")
        ? "top"
        : layerCount <= 1
        ? "all"
        : "selected";

    if (
      q.includes("undo") ||
      q.includes("revert") ||
      q.includes("go back") ||
      q.includes("restore previous")
    ) {
      actions.push({ type: "sheet_undo" });
      notes.push("Reverted the previous workspace change.");
    } else if (
      q.includes("remaining") ||
      q.includes("white background") ||
      q.includes("white space") ||
      q.includes("empty space") ||
      q.includes("gap")
    ) {
      actions.push({
        type: "sheet_fit_layer",
        target: fitTarget === "all" && layerCount > 1 ? "bottom" : fitTarget,
        mode: "fill_remaining",
      });
      notes.push("Expanded the target image into the remaining white space without stretching or covering other layers.");
    } else if (
      q.includes("fill") ||
      q.includes("full screen") ||
      q.includes("fullscreen") ||
      (q.includes("fit") && (q.includes("screen") || q.includes("canvas")))
    ) {
      actions.push({
        type: "sheet_fit_layer",
        target: fitTarget,
        mode: q.includes("fill") || q.includes("full") ? "fill" : "maximize",
      });
      notes.push("Expanded image to fit the workspace cleanly.");
    } else if (q.includes("maximize") || (q.includes("increase") && q.includes("image")) || (q.includes("bigger") && q.includes("image"))) {
      actions.push({
        type: "sheet_fit_layer",
        target: fitTarget,
        mode: "maximize",
      });
      notes.push("Maximized image inside the workspace.");
    } else if (
      q.includes("minimize") ||
      q.includes("shrink") ||
      (q.includes("decrease") && q.includes("image")) ||
      (q.includes("smaller") && q.includes("image")) ||
      q.includes("reduce image")
    ) {
      actions.push({
        type: "sheet_fit_layer",
        target: fitTarget,
        mode: "minimize",
      });
      notes.push("Minimized image cleanly inside the workspace.");
    } else if (q.includes("16:9") && layerCount > 0 && !q.includes("only canvas")) {
      actions.push({
        type: "sheet_fit_layer",
        target: fitTarget,
        mode: "aspect_16_9",
      });
      notes.push("Adjusted workspace and filled the image to 16:9.");
    }

    // Explicit photo/signature dimension overrides on sheet
    const photoDim = q.match(/photo[^0-9]{0,25}(\d{2,4})\s*[x×*]\s*(\d{2,4})/);
    if (photoDim) {
      actions.push({
        type: "sheet_update_layer",
        target: "passport_photo",
        patch: {
          width: Number(photoDim[1]),
          height: Number(photoDim[2]),
        },
      });
      notes.push(`Resized passport photo layer to ${photoDim[1]} × ${photoDim[2]} px.`);
    }

    const sigDim = q.match(/(?:signature|sig)[^0-9]{0,25}(\d{2,4})\s*[x×*]\s*(\d{2,4})/);
    if (sigDim) {
      actions.push({
        type: "sheet_update_layer",
        target: "signature",
        patch: {
          width: Number(sigDim[1]),
          height: Number(sigDim[2]),
        },
      });
      notes.push(`Resized signature layer to ${sigDim[1]} × ${sigDim[2]} px.`);
    }

    // Generic width/height edit on selected layer
    if (!photoDim && !sigDim) {
      const genDim = q.match(/(\d{2,4})\s*[x×*]\s*(\d{2,4})/);
      if (genDim && !q.includes("1920") && !q.includes("1280")) {
        const target = q.includes("sig")
          ? "signature"
          : q.includes("photo")
          ? "passport_photo"
          : "selected";
        actions.push({
          type: "sheet_update_layer",
          target,
          patch: { width: Number(genDim[1]), height: Number(genDim[2]) },
        });
        notes.push(`Resized ${target} layer to ${genDim[1]} × ${genDim[2]} px.`);
      }
    }

    if (q.includes("rotate")) {
      actions.push({
        type: "sheet_update_layer",
        target: "selected",
        patch: { rotation: 90 },
      });
      notes.push("Rotated selected layer 90°.");
    }

    if (q.includes("enhance") || q.includes("clarity") || q.includes("sharpen") || q.includes("brighten")) {
      actions.push({
        type: "sheet_enhance",
        target: layerCount <= 1 ? "all" : "selected",
        enhance: true,
      });
      notes.push("Enhanced image clarity and contrast.");
    }

    if (q.includes("below") || q.includes("arrange")) {
      actions.push({
        type: "sheet_arrange",
        layout: q.includes("side") ? "side_by_side" : "photo_with_signature_below",
      });
      notes.push("Auto-arranged passport photo with signature centered below.");
    }

    const expPatch: Extract<AgentAction, { type: "sheet_export_settings" }>["patch"] = {};
    if ((q.includes("increase") || q.includes("bigger") || q.includes("larger") || q.includes("expand")) && (q.includes("workspace") || q.includes("canvas"))) {
      expPatch.scale = "increase";
      notes.push("Increased workspace resolution.");
    } else if ((q.includes("decrease") || q.includes("smaller") || q.includes("reduce") || q.includes("shrink")) && (q.includes("workspace") || q.includes("canvas"))) {
      expPatch.scale = "decrease";
      notes.push("Decreased workspace resolution.");
    } else if (q.includes("vertical") || q.includes("9:16") || q.includes("portrait")) {
      expPatch.canvasWidth = 720;
      expPatch.canvasHeight = 1280;
      notes.push("Set workspace to 720 × 1280 vertical (9:16).");
    } else if (q.includes("1920")) {
      expPatch.canvasWidth = 1920;
      expPatch.canvasHeight = 1080;
      notes.push("Set 16:9 canvas to 1920 × 1080 px.");
    } else if (q.includes("1280") || q.includes("16:9")) {
      expPatch.canvasWidth = 1280;
      expPatch.canvasHeight = 720;
      notes.push("Set 16:9 canvas to 1280 × 720 px.");
    }
    const maxKbMatch = q.match(/(?:under|below|max|<=?)\s*(\d{1,4})\s*kb/);
    if (maxKbMatch) {
      expPatch.maxKb = Number(maxKbMatch[1]);
      notes.push(`Set export Max KB to ${expPatch.maxKb} KB.`);
    }
    if (/\bpng\b/.test(q)) expPatch.format = "image/png";
    else if (/\bwebp\b/.test(q)) expPatch.format = "image/webp";
    else if (/\b(jpg|jpeg)\b/.test(q)) expPatch.format = "image/jpeg";

    if (Object.keys(expPatch).length > 0) {
      actions.push({ type: "sheet_export_settings", patch: expPatch });
    }

    if (q.includes("download") || q.includes("save")) {
      actions.push({ type: "sheet_download" });
      notes.push("Downloading your workspace image.");
    }

    if (actions.length > 0) {
      return {
        reply: notes.join(" "),
        actions,
        source: "local",
        model: "JOB AI",
      };
    }
  }

  // 1. Exam / Job / Latest openings overview queries
  if (
    q.includes("which exam") ||
    q.includes("coming") ||
    q.includes("upcoming") ||
    q.includes("all exam") ||
    q.includes("list exam") ||
    q.includes("latest job") ||
    q.includes("job") ||
    q.includes("vacancy") ||
    q.includes("recruitment") ||
    q.includes("apply")
  ) {
    const summary = EXAM_CATALOG.slice(0, 7)
      .map((e) => `• ${e.name}: Photo ${e.photoSpec} | Sig ${e.signatureSpec} (${e.typicalCycle})`)
      .join("\n");
    return {
      reply: `Here are the top official job & exam portals plus document specs (connect your Lambda endpoint for live Google web search extraction):\n\n${summary}\n\nTell me any exam or field and I will configure your photo/signature preset automatically.`,
      actions: q.includes("open") ? [{ type: "navigate", path: "/exams/" }] : [],
      links: [
        { title: "SSC Official Portal (ssc.gov.in)", url: "https://ssc.gov.in/" },
        { title: "UPSC Official Portal (upsc.gov.in)", url: "https://upsc.gov.in/" },
        { title: "IBPS Banking Portal (ibps.in)", url: "https://www.ibps.in/" },
        { title: "National Career Service Jobs (ncs.gov.in)", url: "https://www.ncs.gov.in/" },
        { title: "Railway RRB Apply (rrbapply.gov.in)", url: "https://www.rrbapply.gov.in/" },
      ],
      source: "local",
      model: "JOB AI",
    };
  }

  // 2. Exam / Visa preset intents
  if (q.includes("thumb") || q.includes("declaration") || q.includes("ibps") || q.includes("sbi") || q.includes("bank")) {
    if (q.includes("thumb")) {
      actions.push({ type: "apply_preset", presetId: "sig-banking-thumb" });
      notes.push("Configured **IBPS / SBI Left Thumb Impression** (240 × 240 px, 20–50 KB JPEG).");
    } else if (q.includes("declaration")) {
      actions.push({ type: "apply_preset", presetId: "sig-banking-declaration" });
      notes.push("Configured **IBPS / SBI Handwritten Declaration** (800 × 400 px, 50–100 KB JPEG).");
    } else if (q.includes("signature") || q.includes("sig")) {
      actions.push({ type: "apply_preset", presetId: "sig-ssc-ibps" });
      notes.push("Configured **IBPS / SBI Signature** (140 × 60 px, 10–20 KB JPEG).");
    } else {
      actions.push({ type: "apply_preset", presetId: "photo-ibps" });
      notes.push("Configured **IBPS / SBI Banking Photo** (200 × 230 px, 20–50 KB JPEG). Remember Banking forms also need Signature (140×60), Left Thumb (240×240), and Declaration (800×400).");
    }
  } else if (q.includes("ssc") && (q.includes("cgl") || q.includes("chsl") || q.includes("mts") || q.includes("gd") || q.includes("photo") || q.includes("sig"))) {
    if (q.includes("sig")) {
      actions.push({ type: "apply_preset", presetId: "sig-ssc-ibps" });
      notes.push("Configured **SSC Signature** (140 × 60 px, 10–20 KB JPEG).");
    } else {
      actions.push({ type: "apply_preset", presetId: "photo-upsc-ssc" });
      notes.push("Configured **SSC Photo** (200 × 230 px, 20–50 KB JPEG).");
    }
  } else if (q.includes("upsc") || q.includes("otr") || q.includes("cse")) {
    if (q.includes("sig")) {
      actions.push({ type: "apply_preset", presetId: "sig-upsc" });
      notes.push("Configured **UPSC Signature** (350 × 150 px, 20–300 KB JPEG).");
    } else {
      actions.push({ type: "apply_preset", presetId: "photo-upsc-ssc" });
      notes.push("Configured **UPSC Photo** (200 × 230 px, 20–50 KB JPEG).");
    }
  } else if (q.includes("neet") || q.includes("jee") || q.includes("nta") || q.includes("cuet")) {
    if (q.includes("sig")) {
      actions.push({ type: "apply_preset", presetId: "sig-nta" });
      notes.push("Configured **NTA / NEET / JEE Signature** (280 × 120 px, 4–30 KB JPEG).");
    } else {
      actions.push({ type: "apply_preset", presetId: "photo-nta" });
      notes.push("Configured **NTA / NEET / JEE Photo** (200 × 230 px, 10–200 KB JPEG).");
    }
  } else if (q.includes("gate") || q.includes("jam")) {
    if (q.includes("sig")) {
      actions.push({ type: "apply_preset", presetId: "sig-gate" });
      notes.push("Configured **GATE Signature** (560 × 160 px, 5–200 KB JPEG).");
    } else {
      actions.push({ type: "apply_preset", presetId: "photo-gate" });
      notes.push("Configured **GATE / JAM Photo** (480 × 640 px, 10–200 KB JPEG).");
    }
  } else if (q.includes("rrb") || q.includes("railway") || q.includes("ntpc") || q.includes("agniveer")) {
    actions.push({ type: "apply_preset", presetId: "photo-rrb" });
    notes.push("Configured **RRB Railway / Defence Photo** (200 × 230 px, 20–50 KB JPEG).");
  } else if (q.includes("hsc") || q.includes("board") || q.includes("12th") || q.includes("10th") || q.includes("cet")) {
    actions.push({ type: "apply_preset", presetId: "photo-hsc-board" });
    notes.push("Configured **HSC / Board & State CET Photo** (200 × 230 px, 10–100 KB JPEG).");
  } else if (q.includes("us visa") || q.includes("ds-160") || q.includes("ds160") || q.includes("2x2")) {
    actions.push({ type: "apply_preset", presetId: "photo-us-visa" });
    notes.push("Configured **US Visa / DS-160 2×2** (600 × 600 px, ≤ 240 KB JPEG).");
  } else if (q.includes("uk") || q.includes("schengen") || q.includes("35x45")) {
    actions.push({ type: "apply_preset", presetId: "photo-uk-schengen" });
    notes.push("Configured **UK / Schengen 35×45 mm** (413 × 531 px, ≤ 500 KB JPEG).");
  }

  // 3. Explicit pixel dimensions like 300x400 or 200 x 230
  const patch: Extract<AgentAction, { type: "update_settings" }>["patch"] = {};
  const dimMatch = q.match(/(\d{2,4})\s*[x×*]\s*(\d{2,4})/);
  if (dimMatch) {
    patch.width = Math.round(clamp(Number(dimMatch[1]), 16, 4096));
    patch.height = Math.round(clamp(Number(dimMatch[2]), 16, 4096));
    notes.push(`Set dimensions to ${patch.width} × ${patch.height} px.`);
  }

  // 4. KB limits like "20 to 50 kb", "20-50kb", "under 20 kb"
  const rangeKbMatch = q.match(/(\d{1,4})\s*(?:-|to)\s*(\d{1,4})\s*kb/);
  const underKbMatch = q.match(/(?:under|below|max|<=?)\s*(\d{1,4})\s*kb/);
  if (rangeKbMatch) {
    patch.minKb = Number(rangeKbMatch[1]);
    patch.maxKb = Math.max(patch.minKb, Number(rangeKbMatch[2]));
    notes.push(`Set KB range to ${patch.minKb}–${patch.maxKb} KB.`);
  } else if (underKbMatch) {
    patch.minKb = 0;
    patch.maxKb = Number(underKbMatch[1]);
    notes.push(`Set Max KB ceiling to ${patch.maxKb} KB.`);
  }

  // 5. Format, fit mode, background, ink cleanup
  if (/\bpng\b/.test(q)) patch.format = "image/png";
  else if (/\bwebp\b/.test(q)) patch.format = "image/webp";
  else if (/\b(jpg|jpeg)\b/.test(q)) patch.format = "image/jpeg";

  if (q.includes("crop")) patch.fitMode = "crop";
  if (q.includes("fit") || q.includes("padding")) patch.fitMode = "fit";

  if (q.includes("white background") || q.includes("white bg")) patch.paddingColor = "#FFFFFF";
  if (q.includes("transparent")) patch.paddingColor = "transparent";
  if (q.includes("clean") || q.includes("ink")) {
    patch.enhanceSignatureInk = true;
    notes.push("Enabled signature ink cleanup.");
  }
  if (q.includes("enhance") || q.includes("clarity") || q.includes("sharpen") || q.includes("brighten") || q.includes("contrast")) {
    patch.enhanceImage = true;
    if (ctx.settings.mode === "signature") patch.enhanceSignatureInk = true;
    notes.push("Enhanced image clarity and contrast.");
  }
  if (q.includes("maximize") || q.includes("fit screen") || q.includes("fill screen")) {
    patch.zoom = 1.5;
    patch.fitMode = "crop";
    notes.push("Maximized image framing to fill canvas.");
  } else if (q.includes("minimize") || q.includes("shrink")) {
    patch.zoom = 0.65;
    patch.fitMode = "fit";
    notes.push("Minimized image framing inside canvas.");
  }

  // 6. Framing: zoom, pan, rotate
  const zoomPct = q.match(/zoom\s*(?:to)?\s*(\d{2,3})\s*%/);
  const zoomFloat = q.match(/zoom\s*(?:to)?\s*(\d(?:\.\d+)?)\s*x?/);
  if (zoomPct) {
    patch.zoom = clamp(Number(zoomPct[1]) / 100, 0.5, 4.0);
    notes.push(`Zoomed to ${Math.round(patch.zoom * 100)}%.`);
  } else if (zoomFloat) {
    patch.zoom = clamp(Number(zoomFloat[1]), 0.5, 4.0);
    notes.push(`Zoomed to ${Math.round(patch.zoom * 100)}%.`);
  } else if (q.includes("zoom in") || q.includes("closer") || q.includes("tighter")) {
    patch.zoom = clamp(ctx.settings.zoom + 0.25, 0.5, 4.0);
    notes.push(`Zoomed in to ${Math.round(patch.zoom * 100)}%.`);
  } else if (q.includes("zoom out")) {
    patch.zoom = clamp(ctx.settings.zoom - 0.25, 0.5, 4.0);
    notes.push(`Zoomed out to ${Math.round(patch.zoom * 100)}%.`);
  }

  if (q.includes("rotate")) {
    const nextRot = ((ctx.settings.rotation + 90) % 360) as 0 | 90 | 180 | 270;
    patch.rotation = nextRot;
    notes.push(`Rotated to ${nextRot}°.`);
  }
  if (q.includes("move up") || q.includes("shift up") || q.includes("pan up")) {
    patch.panY = clamp(ctx.settings.panY - 0.12, -1, 1);
  }
  if (q.includes("move down") || q.includes("shift down") || q.includes("pan down")) {
    patch.panY = clamp(ctx.settings.panY + 0.12, -1, 1);
  }
  if (q.includes("move left") || q.includes("shift left") || q.includes("pan left")) {
    patch.panX = clamp(ctx.settings.panX - 0.12, -1, 1);
  }
  if (q.includes("move right") || q.includes("shift right") || q.includes("pan right")) {
    patch.panX = clamp(ctx.settings.panX + 0.12, -1, 1);
  }

  if (Object.keys(patch).length > 0) {
    actions.push({ type: "update_settings", patch });
  }

  // 7. Utility actions
  if (q.includes("reset")) actions.push({ type: "reset_framing" });
  if (q.includes("sample") && q.includes("sig")) actions.push({ type: "load_sample", sample: "signature" });
  else if (q.includes("sample")) actions.push({ type: "load_sample", sample: "photo" });

  if (q.includes("inspect") || q.includes("100%")) {
    actions.push({ type: "toggle_inspect_100", enabled: !q.includes("exit") && !q.includes("close") });
  }
  if (q.includes("download")) {
    actions.push({ type: "trigger_download" });
  }

  if (actions.length > 0) {
    const finalActions =
      attachments.some((a) => a.kind === "image") &&
      !ctx.hasSourceImage &&
      !isSheetContext &&
      !actions.some((a) => a.type === "load_uploaded" || a.type === "load_sample")
        ? ([{ type: "load_uploaded" }, ...actions] as AgentAction[])
        : actions;
    return {
      reply: notes.length > 0 ? notes.join(" ") : "Done—applied your changes to the editor.",
      actions: finalActions,
      source: "local",
      model: "formfit-local-agent",
    };
  }

  return {
    reply:
      "I can configure presets, resize to exact pixels/KB, pan/zoom/rotate/crop your image, or explain upcoming Indian & global exam photo specs. Try asking: \"Set for SSC CGL photo 200x230 20-50 KB\", \"Which exams are coming?\", or \"Zoom 130% and rotate 90°\".",
    actions: [],
    source: "local",
    model: "formfit-local-agent",
  };
}
