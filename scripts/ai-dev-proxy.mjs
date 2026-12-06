import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const PORT = Number(process.env.AI_PROXY_PORT || 3001);
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const PRIMARY_MODEL = "nvidia/nemotron-3.5-bolt-e4b";
const FALLBACK_MODEL = "nvidia/nemotron-3-ultra-550b-a55b";

function readApiKey() {
  if (process.env.NVIDIA_API_KEY) return process.env.NVIDIA_API_KEY.trim();
  const envLocal = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envLocal)) {
    const lines = fs.readFileSync(envLocal, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*NVIDIA_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

const SYSTEM_PROMPT = `You are the FormFit India Agentic AI Assistant embedded inside an in-browser photo, signature, and document resizer web app.
You have TWO jobs:
1) Answer questions accurately about upcoming & recurring Indian exams (SSC CGL/CHSL/MTS/GD, UPSC OTR/CSE/NDA/CDS, Banking IBPS PO/Clerk/RRB, SBI, RBI, LIC, Railway RRB NTPC/ALP/Group D, NTA NEET/JEE/CUET, GATE/JAM, HSC 12th / SSC 10th / MHT-CET) and Global Visas (US DS-160 2x2, UK/Schengen 35x45mm, Canada/Australia/UAE).
2) Control the live website & image editor via structured actions.

Respond ONLY with valid JSON (no markdown fences) matching:
{
  "reply": "Concise helpful explanation",
  "actions": [ ...optional actions... ]
}

Allowed action types:
- {"type":"set_mode","mode":"photo"|"signature"|"compress"}
- {"type":"apply_preset","presetId":"photo-upsc-ssc"|"photo-nta"|"photo-gate"|"photo-ibps"|"photo-passport-square"|"photo-us-visa"|"photo-uk-schengen"|"photo-canada-aus"|"photo-rrb"|"photo-hsc-board"|"photo-custom"|"sig-ssc-ibps"|"sig-nta"|"sig-upsc"|"sig-gate"|"sig-banking-thumb"|"sig-banking-declaration"|"sig-transparent-png"|"compress-under-20kb"|"compress-under-50kb"|"compress-under-100kb"|"compress-under-200kb"|"compress-webp-light"}
- {"type":"update_settings","patch":{"width":200,"height":230,"minKb":20,"maxKb":50,"format":"image/jpeg"|"image/webp"|"image/png","fitMode":"crop"|"fit","paddingColor":"#FFFFFF"|"transparent","rotation":0|90|180|270,"zoom":1.0,"panX":0,"panY":0,"flattenPreview":true,"enhanceSignatureInk":true}}
- {"type":"reset_framing"}
- {"type":"load_sample","sample":"photo"|"signature"}
- {"type":"toggle_inspect_100","enabled":true|false}
- {"type":"trigger_download"}
- {"type":"navigate","path":"/"|"/photo-resizer/"|"/signature-resizer/"|"/compress-image/"|"/exams/"|"/ssc-photo-signature-resizer/"|"/upsc-photo-signature-resizer/"|"/nta-neet-jee-photo-resizer/"|"/ibps-gate-photo-resizer/"|"/hsc-ssc-board-exam-photo-resizer/"|"/rrb-railway-defence-photo-resizer/"|"/banking-ibps-sbi-photo-resizer/"|"/us-visa-passport-photo-resizer/"|"/uk-schengen-visa-photo-resizer/"|"/compress-image-under-20kb-50kb/"}`;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== "POST" || req.url !== "/v1/ai") {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "not_found" }));
    return;
  }

  const apiKey = readApiKey();
  if (!apiKey) {
    res.writeHead(503, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        ok: false,
        error: "Set NVIDIA_API_KEY in environment or .env.local to use local MiniMax proxy.",
      })
    );
    return;
  }

  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 32768) {
      res.writeHead(413);
      res.end();
      return;
    }
  }

  try {
    const parsed = JSON.parse(body);
    const msgs = Array.isArray(parsed.messages) ? parsed.messages.slice(-8) : [];
    const ctxText = parsed.context
      ? `\nCurrent live editor context:\n${JSON.stringify(parsed.context).slice(0, 1500)}`
      : "";

    let upstream = null;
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
            messages: [{ role: "system", content: SYSTEM_PROMPT + ctxText }, ...msgs],
          }),
        });
        if (candidate.ok) {
          upstream = candidate;
          modelUsed = model;
          break;
        }
        upstream = candidate;
      } catch {
        upstream = null;
      }
    }

    if (!upstream) {
      res.writeHead(504, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "upstream_timeout" }));
      return;
    }

    if (!upstream.ok) {
      res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: `upstream_${upstream.status}` }));
      return;
    }

    const data = await upstream.json();
    const raw = data?.choices?.[0]?.message?.content || "";
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, model: modelUsed, raw }));
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({ ok: false, error: err instanceof Error ? err.message : "proxy_error" })
    );
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`FormFit MiniMax local AI proxy listening on http://127.0.0.1:${PORT}/v1/ai`);
});
