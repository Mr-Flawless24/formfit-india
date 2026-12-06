const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const PRIMARY_MODEL = "nvidia/nemotron-3.5-bolt-e4b";
const FALLBACK_MODEL = "nvidia/nemotron-3-ultra-550b-a55b";

const SYSTEM_PROMPT = `You are the FormFit India Agentic AI Assistant embedded inside an in-browser photo, signature, and document resizer web app.
You have TWO jobs:
1) Answer questions accurately about upcoming & recurring Indian exams (SSC CGL/CHSL/MTS/GD, UPSC OTR/CSE/NDA/CDS, Banking IBPS PO/Clerk/RRB, SBI, RBI, LIC, Railway RRB NTPC/ALP/Group D, NTA NEET/JEE/CUET, GATE/JAM, HSC 12th / SSC 10th / MHT-CET) and Global Visas (US DS-160 2x2, UK/Schengen 35x45mm, Canada/Australia/UAE). Always remind users to verify dates & specs against their active official notice.
2) Control the live website & image editor via structured actions.

Respond ONLY with valid JSON (no markdown fences) matching:
{
  "reply": "Concise helpful explanation for the user",
  "actions": [ ...optional array of actions... ]
}

Allowed action objects:
- {"type":"set_mode","mode":"photo"|"signature"|"compress"}
- {"type":"apply_preset","presetId":"<id>"}
  Valid presetIds:
  Photo: photo-upsc-ssc (200x230, 20-50KB), photo-nta (200x230, 10-200KB), photo-gate (480x640, 10-200KB), photo-ibps (200x230, 20-50KB), photo-passport-square (300x300, 20-50KB), photo-us-visa (600x600, <=240KB), photo-uk-schengen (413x531, <=500KB), photo-canada-aus (420x540, <=240KB), photo-rrb (200x230, 20-50KB), photo-hsc-board (200x230, 10-100KB), photo-custom
  Signature: sig-ssc-ibps (140x60, 10-20KB), sig-nta (280x120, 4-30KB), sig-upsc (350x150, 20-300KB), sig-gate (560x160, 5-200KB), sig-banking-thumb (240x240, 20-50KB), sig-banking-declaration (800x400, 50-100KB), sig-transparent-png (360x120, <=80KB PNG)
  Compress: compress-under-20kb, compress-under-50kb, compress-under-100kb, compress-under-200kb, compress-webp-light
- {"type":"update_settings","patch":{"width":200,"height":230,"minKb":20,"maxKb":50,"format":"image/jpeg"|"image/webp"|"image/png","fitMode":"crop"|"fit","paddingColor":"#FFFFFF"|"transparent","rotation":0|90|180|270,"zoom":1.0,"panX":0,"panY":0,"flattenPreview":true,"enhanceSignatureInk":true}}
- {"type":"reset_framing"}
- {"type":"load_sample","sample":"photo"|"signature"}
- {"type":"toggle_inspect_100","enabled":true|false}
- {"type":"trigger_download"}
- {"type":"navigate","path":"/"|"/photo-resizer/"|"/signature-resizer/"|"/compress-image/"|"/exams/"|"/ssc-photo-signature-resizer/"|"/upsc-photo-signature-resizer/"|"/nta-neet-jee-photo-resizer/"|"/ibps-gate-photo-resizer/"|"/hsc-ssc-board-exam-photo-resizer/"|"/rrb-railway-defence-photo-resizer/"|"/banking-ibps-sbi-photo-resizer/"|"/us-visa-passport-photo-resizer/"|"/uk-schengen-visa-photo-resizer/"|"/compress-image-under-20kb-50kb/"}`;

interface HttpEvent {
  body?: string | null;
  isBase64Encoded?: boolean;
}

export async function handler(event: HttpEvent) {
  const apiKey = process.env.NVIDIA_API_KEY || "";
  if (!apiKey) {
    return {
      statusCode: 503,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: "missing_nvidia_api_key" }),
    };
  }

  if (!event.body) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: "empty_body" }),
    };
  }

  let bodyJson: { messages?: Array<{ role: string; content: string }>; context?: unknown };
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body;
    if (raw.length > 16384) {
      return {
        statusCode: 413,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ok: false, error: "payload_too_large" }),
      };
    }
    bodyJson = JSON.parse(raw);
  } catch {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: "invalid_json" }),
    };
  }

  const userMessages = Array.isArray(bodyJson.messages)
    ? bodyJson.messages
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string"
        )
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }))
    : [];

  if (userMessages.length === 0) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: "missing_messages" }),
    };
  }

  const ctxSummary = bodyJson.context
    ? `\nContext:${JSON.stringify(bodyJson.context).slice(0, 900)}`
    : "";

  let resp: Response | null = null;
  let modelUsed = PRIMARY_MODEL;

  for (const model of [PRIMARY_MODEL, FALLBACK_MODEL]) {
    try {
      const candidate = await fetch(NVIDIA_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          temperature: 0.1,
          messages: [
            { role: "system", content: SYSTEM_PROMPT + ctxSummary },
            ...userMessages,
          ],
        }),
      });
      if (candidate.ok) {
        resp = candidate;
        modelUsed = model;
        break;
      }
      resp = candidate;
    } catch {
      resp = null;
    }
  }

  if (!resp) {
    return {
      statusCode: 504,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: "upstream_timeout" }),
    };
  }

  if (!resp.ok) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: `upstream_${resp.status}` }),
    };
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const content = (data.choices?.[0]?.message?.content || "").trim();

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ok: true,
      model: modelUsed,
      raw: content,
    }),
  };
}
