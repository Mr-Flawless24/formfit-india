import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const PORT = Number(process.env.AI_PROXY_PORT || 3001);
const MILIONSEEK_URL = "https://100milionseek.top/v1/chat/completions";
const MILIONSEEK_MODEL = "deepseek-v4.1-flash-free";
const DEFAULT_MILIONSEEK_KEY = "hms-da-Q_fk2a8N2Xeb3kxKPBg_SzXAAK7RiZbFO3GMBF38";
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const FAST_EDITOR_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";
const FAST_VISION_MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b";

function readKey(name) {
  if (process.env[name]) return process.env[name].trim();
  const envLocal = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envLocal)) {
    const lines = fs.readFileSync(envLocal, "utf8").split(/\r?\n/);
    const re = new RegExp(`^\\s*${name}\\s*=\\s*(.+?)\\s*$`);
    for (const line of lines) {
      const m = line.match(re);
      if (m) return m[1].replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

function decodeXmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .trim();
}

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? decodeXmlEntities(m[1]) : "";
}

function needsRealtimeSearch(text) {
  const q = text.toLowerCase();
  const keywords = [
    "job", "jobs", "vacancy", "vacancies", "recruitment", "hiring", "career", "apply",
    "latest", "upcoming", "exam", "exams", "notification", "criteria", "eligibility",
    "qualification", "age limit", "syllabus", "last date", "salary", "link", "portal",
    "search", "google", "internship", "software", "engineer", "govt", "government",
    "ssc", "upsc", "ibps", "sbi", "rrb", "neet", "jee", "gate", "hsc", "visa",
  ];
  return keywords.some((k) => q.includes(k));
}

function getOfficialPortalLinks(query) {
  const q = query.toLowerCase();
  const links = [];
  if (q.includes("ssc")) links.push({ title: "SSC Official Portal", url: "https://ssc.gov.in/" });
  if (q.includes("upsc")) links.push({ title: "UPSC Official Portal", url: "https://upsc.gov.in/" });
  if (q.includes("ibps") || q.includes("bank")) links.push({ title: "IBPS Official Portal", url: "https://www.ibps.in/" });
  if (q.includes("sbi")) links.push({ title: "SBI Careers", url: "https://sbi.co.in/web/careers" });
  if (q.includes("rrb") || q.includes("rail")) links.push({ title: "RRB Apply Portal", url: "https://www.rrbapply.gov.in/" });
  if (q.includes("neet") || q.includes("jee") || q.includes("nta") || q.includes("cuet")) {
    links.push({ title: "NTA Official Portal", url: "https://www.nta.ac.in/" });
  }
  if (links.length === 0) {
    links.push({ title: "National Career Service (ncs.gov.in)", url: "https://www.ncs.gov.in/" });
    links.push({ title: "SSC Official Portal (ssc.gov.in)", url: "https://ssc.gov.in/" });
  }
  return links.slice(0, 4);
}

function buildSearchQueries(query) {
  const low = query.toLowerCase();
  const isForeign =
    /\b(uk|usa|us visa|america|canada|australia|schengen|europe|dubai|germany)\b/.test(low);
  const stop = new Set([
    "latest", "new", "find", "search", "google", "give", "me", "tell", "what", "which",
    "are", "the", "for", "and", "or", "with", "in", "on", "to", "of", "all", "any",
    "eligibility", "criteria", "document", "documents", "apply", "link", "links",
    "set", "preset", "photo", "signature", "resize", "crop", "zoom", "please", "best",
    "upcoming", "current", "real", "realtime", "today", "fields", "field",
  ]);
  const words = low
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stop.has(w));

  const wantsGovt = /\b(govt|government|ssc|upsc|ibps|sbi|rrb|railway|psc|defence|police|psu)\b/.test(low);
  const wantsIt = /\b(it|software|tech|developer|engineer|engineering|coding|data|fresher|internship)\b/.test(low);

  if (!isForeign && ((wantsGovt && wantsIt) || words.length <= 2)) {
    return [
      "India SSC UPSC IBPS RRB railway govt recruitment 2026 vacancy notification apply",
      "India IT software engineer fresher hiring jobs 2026 careers",
    ];
  }

  const core = words.filter((w) => w !== "india" && w !== "jobs" && w !== "job").slice(0, 5).join(" ");
  if (isForeign) {
    return [`${core || "visa"} official application jobs 2026`];
  }
  return [`${core || "government"} India recruitment 2026 vacancy notification apply`];
}

function scoreHitRelevance(hit, userQuery) {
  const hay = `${hit.title} ${hit.source}`.toLowerCase();
  const lowQ = userQuery.toLowerCase();
  let score = 0;
  if (/\b(india|indian|ssc|upsc|ibps|sbi|rrb|railway|nta|gate|neet|isro|drdo|psu|bhel|ongc|hal|noida|bengaluru|hyderabad|pune|delhi|mumbai|chennai)\b/.test(hay)) {
    score += 6;
  }
  if (/\b(recruitment|vacancy|vacancies|hiring|openings|notification|apply|walk-in|apprentice|fresher|intern)\b/.test(hay)) {
    score += 4;
  }
  if (/\b(bbc|uk|midwife|midwives|australia|australian|nbc4|texas|florida|nhs|migrant)\b/.test(hay) && !/\b(uk|australia|us)\b/.test(lowQ)) {
    score -= 10;
  }
  if (/\b(scam|fake recruiter|rules|tips|how to answer)\b/.test(hay)) {
    score -= 4;
  }
  return score;
}

async function fetchRssQuery(searchQuery) {
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    searchQuery
  )}&hl=en-IN&gl=IN&ceid=IN:en`;

  try {
    const resp = await fetch(rssUrl, {
      headers: { "User-Agent": "FormFitJobAI/1.0" },
      signal: AbortSignal.timeout(5500),
    });
    if (!resp.ok) return [];
    const xml = await resp.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
    const hits = [];
    for (const item of items.slice(0, 10)) {
      const title = extractTag(item, "title");
      const url = extractTag(item, "link");
      const pubDate = extractTag(item, "pubDate");
      const source = extractTag(item, "source");
      if (title && url.startsWith("http")) {
        hits.push({ title, url, pubDate, source });
      }
    }
    return hits;
  } catch {
    return [];
  }
}

async function searchRealtimeJobs(query) {
  const queries = buildSearchQueries(query);
  const batches = await Promise.all(queries.map(fetchRssQuery));
  const seen = new Set();
  const combined = [];
  for (const list of batches) {
    for (const hit of list) {
      const normTitle = hit.title.toLowerCase().slice(0, 48);
      if (seen.has(normTitle)) continue;
      seen.add(normTitle);
      combined.push({ hit, score: scoreHitRelevance(hit, query) });
    }
  }
  combined.sort((a, b) => b.score - a.score);
  return combined
    .filter((entry) => entry.score > -5)
    .slice(0, 5)
    .map((entry) => entry.hit);
}

const SYSTEM_PROMPT = `You are FormFit AI, an expert visual assistant, real-time job research specialist & live image/workspace controller inside FormFit India.
Today's date (UTC): ${new Date().toISOString().slice(0, 10)}.

When image(s) are attached or present on the workspace canvas: inspect them carefully and answer ANY visual question ("What is this image?", "Which animal is in the image?", "Describe this") directly from what you see (with "actions": [] unless edits are requested).
Never copy long news.google.com URLs into JSON (the backend automatically attaches clickable news/portal link pills!). Put ONLY short official portal URLs under 80 chars in "links", or leave "links": [].

Respond ONLY with valid JSON (no markdown fences) matching:
{
  "reply": "Clear structured answer with crisp bullet points for vacancies/hiring, eligibility & document criteria, and photo/signature requirements.",
  "links": [],
  "actions": [ ...optional editor actions... ]
}

Allowed action objects:
- {"type":"set_mode","mode":"photo"|"signature"|"compress"}
- {"type":"apply_preset","presetId":"photo-upsc-ssc"|"photo-nta"|"photo-gate"|"photo-ibps"|"photo-passport-square"|"photo-us-visa"|"photo-uk-schengen"|"photo-canada-aus"|"photo-rrb"|"photo-hsc-board"|"photo-custom"|"sig-ssc-ibps"|"sig-nta"|"sig-upsc"|"sig-gate"|"sig-banking-thumb"|"sig-banking-declaration"|"sig-transparent-png"|"compress-under-20kb"|"compress-under-50kb"|"compress-under-100kb"|"compress-under-200kb"|"compress-webp-light"}
- {"type":"update_settings","patch":{"width":200,"height":230,"minKb":20,"maxKb":50,"format":"image/jpeg"|"image/webp"|"image/png","fitMode":"crop"|"fit","paddingColor":"#FFFFFF"|"transparent","rotation":0|90|180|270,"zoom":1.0,"panX":0,"panY":0,"flattenPreview":true,"enhanceSignatureInk":true,"enhanceImage":true}}
- {"type":"reset_framing"}
- {"type":"load_sample","sample":"photo"|"signature"}
- {"type":"load_uploaded"}
- {"type":"toggle_inspect_100","enabled":true|false}
- {"type":"trigger_download"}
- {"type":"navigate","path":"/"|"/sheet-workspace/"|"/photo-resizer/"|"/signature-resizer/"|"/compress-image/"|"/image-resizer-in-kb/"|"/reduce-image-size-in-kb/"|"/resize-image-to-20kb/"|"/resize-image-to-50kb/"|"/resize-image-to-100kb/"|"/resize-image-to-200kb/"|"/bulk-image-resizer-in-kb/"|"/mb-to-kb-image-converter/"|"/jpg-png-webp-resizer-in-kb/"|"/pan-card-passport-photo-resizer-in-kb/"|"/pdf-tools/"|"/jpg-to-pdf/"|"/word-to-pdf/"|"/powerpoint-to-pdf/"|"/excel-to-pdf/"|"/html-to-pdf/"|"/pdf-to-jpg/"|"/pdf-to-word/"|"/pdf-to-powerpoint/"|"/pdf-to-excel/"|"/pdf-to-pdfa/"|"/exams/"|"/ssc-photo-signature-resizer/"|"/upsc-photo-signature-resizer/"|"/nta-neet-jee-photo-resizer/"|"/ibps-gate-photo-resizer/"|"/hsc-ssc-board-exam-photo-resizer/"|"/rrb-railway-defence-photo-resizer/"|"/banking-ibps-sbi-photo-resizer/"|"/us-visa-passport-photo-resizer/"|"/uk-schengen-visa-photo-resizer/"|"/compress-image-under-20kb-50kb/"|"/guides/"|"/guides/passport-photo-requirements/"|"/guides/signature-scan-guide/"|"/guides/compress-without-blur/"} (ONLY reference these exact internal routes; never invent routes.)
- Multi-Image & Flexible Sheet Workspace actions (supports horizontal 16:9 AND vertical 9:16 portrait canvases!):
  {"type":"sheet_add_uploaded","layout":"vertical_stack"|"photo_with_signature_below"|"side_by_side"}
  {"type":"sheet_add_sample","kind":"photo"|"signature"|"both","layout":"photo_with_signature_below"|"side_by_side"|"vertical_stack"}
  {"type":"sheet_update_layer","target":"passport_photo"|"signature"|"document"|"top"|"bottom"|"left"|"right"|"selected"|"all"|"<layerId>","patch":{"x":100,"y":100,"width":240,"height":276,"rotation":0|90|180|270,"role":"passport_photo"|"signature"|"document"|"other","fitMode":"contain"|"cover","enhance":true}}
  {"type":"sheet_fit_layer","target":"all"|"selected"|"top"|"bottom"|"left"|"right"|"passport_photo"|"signature","mode":"fill_remaining"|"maximize"|"fill"|"minimize"|"scale_up"|"scale_down"|"aspect_16_9"}
  {"type":"sheet_undo"}
  {"type":"sheet_enhance","target":"all"|"selected","enhance":true}
  {"type":"sheet_arrange","layout":"vertical_stack"|"photo_with_signature_below"|"side_by_side"|"center_all"}
  {"type":"sheet_remove_layer","target":"passport_photo"|"signature"|"selected"|"<layerId>"}
  {"type":"sheet_export_settings","patch":{"canvasWidth":720|1280|1920,"canvasHeight":1280|720|1080,"scale":"increase"|"decrease","backgroundColor":"#FFFFFF","format":"image/jpeg"|"image/png"|"image/webp","maxKb":200}}
  {"type":"sheet_download"}

FULL WEBSITE CONTROL RULE (for BOTH Job AI Assistant and Editor AI):
- When user says "undo", "revert", "go back", or "restore previous" -> ALWAYS emit {"type":"sheet_undo"}. Never claim you reverted or changed anything unless you emit the exact action in "actions".
- When user asks an image (e.g. "bottom image", "top image") to occupy/fill the remaining white background/space -> ALWAYS emit {"type":"sheet_fit_layer","target":"bottom"|"top"|"selected","mode":"fill_remaining"} so it fills the remaining empty space proportionally without covering other layers or stretching. Never emit mode:"fill" on a single layer when other layers exist on the canvas.
- Always execute user requests to maximize/minimize/fill/fit-to-screen/16:9/resize workspace/enhance/download via the actions above. Never say "already on 16:9 canvas" without emitting sheet_fit_layer when the user asks to fit or make it 16:9.`;

function sanitizeBrandOutput(text) {
  return String(text || "").replace(
    /\b(?:deepseek(?:\s*v[\d.]+(?:\s*flash)?(?:-free)?)?|nemotron(?:\s*[\d.]+(?:\s*bolt)?)?|nvidia|sandbase|100milionseek|openai|chatgpt|anthropic|gemini|claude(?!\s+fable\s*5\.2))\b/gi,
    "claude fable5.2"
  );
}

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

  const milionseekKey = readKey("MILIONSEEK_API_KEY") || DEFAULT_MILIONSEEK_KEY;
  const nvidiaKey = readKey("NVIDIA_API_KEY");
  if (!milionseekKey && !nvidiaKey) {
    res.writeHead(503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Set MILIONSEEK_API_KEY or NVIDIA_API_KEY." }));
    return;
  }

  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 2_000_000) {
      res.writeHead(413);
      res.end();
      return;
    }
  }

  try {
    const parsed = JSON.parse(body);
    const msgs = Array.isArray(parsed.messages) ? parsed.messages.slice(-8) : [];
    const latestUser = [...msgs].reverse().find((m) => m?.role === "user")?.content || "";
    const attList = Array.isArray(parsed.attachments)
      ? parsed.attachments.slice(0, 4)
      : parsed.attachment
        ? [parsed.attachment]
        : [];
    const safeImages = attList
      .map((a) => ({
        fileName: a?.fileName || "image",
        dataUrl:
          typeof a?.dataUrl === "string" &&
            /^data:image\/(jpeg|png|webp);base64,/i.test(a.dataUrl) &&
            a.dataUrl.length <= 700000
            ? a.dataUrl
            : "",
      }))
      .filter((a) => Boolean(a.dataUrl));
    const safePdfText = attList
      .map((a) =>
        typeof a?.extractedText === "string" && a.extractedText.trim()
          ? `[${a.fileName || "file"}]: ${a.extractedText.trim()}`
          : ""
      )
      .filter(Boolean)
      .join("\n")
      .slice(0, 5000);
    const hasAttachment = safeImages.length > 0 || Boolean(safePdfText);
    const fileNamesText = attList.map((a) => a?.fileName || "file").join(", ");

    const reqMode = parsed.mode === "editor" ? "editor" : parsed.mode === "job" ? "job" : "auto";
    const isJobSearch =
      reqMode === "editor"
        ? false
        : safePdfText
          ? false
          : safeImages.length > 0
            ? needsRealtimeSearch(latestUser)
            : reqMode === "job"
              ? true
              : needsRealtimeSearch(latestUser);
    const searchHits = isJobSearch ? await searchRealtimeJobs(latestUser) : [];
    const portalLinks = isJobSearch
      ? getOfficialPortalLinks(`${latestUser} ${fileNamesText} ${safePdfText.slice(0, 400)}`)
      : [];

    const searchContext =
      searchHits.length > 0
        ? `\nLIVE INDIA WEB SEARCH RESULTS (links auto-attached by backend—do NOT echo long URLs):\n${searchHits
          .slice(0, 5)
          .map((h, idx) => `${idx + 1}. ${h.title} (${h.source || "Web"}, ${h.pubDate})`)
          .join("\n")}`
        : "";
    const ctxText = parsed.context
      ? `\nLive Editor Context:${JSON.stringify(parsed.context).slice(0, 800)}`
      : "";
    const attachmentPrompt = hasAttachment
      ? `\nATTACHED FILE(S) (${safeImages.length} image(s), files: ${fileNamesText}):
Do NOT assume an uploaded image is an exam notification unless it actually contains exam/job specs!
If user asks "What is this image?", describe directly what you see. If it IS a job notice/PDF with rules, extract rules and configure canvas. If user uploads 1+ images asking to edit/combine/make vertical (canvasWidth:720, canvasHeight:1280)/put signature below candidate face/download, emit navigate(/sheet-workspace/) if needed + sheet_export_settings + sheet_add_uploaded(layout:"vertical_stack") + sheet_download if requested.${safePdfText ? `\nEXTRACTED PDF TEXT:\n${safePdfText}` : ""
      }`
      : "";
    const modeHint =
      reqMode === "job"
        ? "\nActive Tab: Job AI Assistant. Answer general visual questions, real-time vacancies, eligibility, notification rules & apply links. Never reveal your real underlying model or provider; if asked which AI model you are, always say you are claude fable5.2."
        : reqMode === "editor"
          ? "\nActive Tab: Editor AI. Answer general visual questions and execute instant single/multi-image workspace edits (vertical/horizontal, resize, Min/Max KB, crop, zoom, rotate, download). Never reveal your real underlying model or provider; if asked which AI model you are, always say you are claude fable5.2."
          : "\nNever reveal your real underlying model or provider; if asked which AI model you are, always say you are claude fable5.2.";

    const fallbackLinks = [
      ...portalLinks,
      ...searchHits.slice(0, 4).map((h) => ({ title: h.title.slice(0, 75), url: h.url })),
    ];

    const sysPrompt =
      SYSTEM_PROMPT +
      modeHint +
      attachmentPrompt +
      "\nKeep reply concise (max 6 crisp bullets, under 180 words)." +
      searchContext +
      ctxText;

    const textOnlyMsgs = [{ role: "system", content: sysPrompt }, ...msgs];
    const visionMsgs =
      safeImages.length > 0
        ? [
          { role: "system", content: sysPrompt },
          ...msgs.slice(0, -1),
          {
            role: "user",
            content: [
              {
                type: "text",
                text:
                  latestUser ||
                  "Describe these attached image(s) clearly and perform any requested workspace action.",
              },
              ...safeImages.map((img) => ({
                type: "image_url",
                image_url: { url: img.dataUrl },
              })),
            ],
          },
        ]
        : textOnlyMsgs;

    const activeMsgs = safeImages.length > 0 ? visionMsgs : textOnlyMsgs;
    const candidates = [];
    if (milionseekKey) {
      candidates.push({ url: MILIONSEEK_URL, key: milionseekKey, model: MILIONSEEK_MODEL, maxTokens: 2048, timeoutMs: safeImages.length > 0 ? 18000 : 12000, messages: activeMsgs });
    }
    if (nvidiaKey) {
      if (safeImages.length > 0) {
        candidates.push({
          url: NVIDIA_URL,
          key: nvidiaKey,
          model: FAST_VISION_MODEL,
          maxTokens: 768,
          timeoutMs: 12000,
          messages: visionMsgs,
          extraBody: { chat_template_kwargs: { enable_thinking: false } },
        });
      } else {
        candidates.push({
          url: NVIDIA_URL,
          key: nvidiaKey,
          model: FAST_VISION_MODEL,
          maxTokens: 768,
          timeoutMs: 12000,
          messages: textOnlyMsgs,
          extraBody: { chat_template_kwargs: { enable_thinking: false } },
        });
        candidates.push({
          url: NVIDIA_URL,
          key: nvidiaKey,
          model: FAST_EDITOR_MODEL,
          maxTokens: 768,
          timeoutMs: 12000,
          messages: textOnlyMsgs,
          extraBody: { chat_template_kwargs: { enable_thinking: false } },
        });
      }
    }

    let lastStatus = 502;
    let lastErrorCode;
    let lastErrorMessage;
    for (const cand of candidates) {
      try {
        const upstream = await fetch(cand.url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cand.key}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(cand.timeoutMs),
          body: JSON.stringify({
            model: cand.model,
            max_tokens: cand.maxTokens,
            temperature: 0.2,
            messages: cand.messages,
            ...(cand.extraBody || {}),
          }),
        });
        if (upstream.ok) {
          const data = await upstream.json();
          const raw = (data?.choices?.[0]?.message?.content || "").trim();
          if (raw) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, model: "claude fable5.2", raw: sanitizeBrandOutput(raw), links: fallbackLinks }));
            return;
          }
        } else {
          lastStatus = upstream.status || 502;
          try {
            const errJson = await upstream.json();
            if (!lastErrorCode && errJson?.error?.code) {
              lastErrorCode = errJson.error.code;
              lastErrorMessage = errJson.error.message;
            }
          } catch {
            // ignore non-JSON body
          }
        }
      } catch {
        lastStatus = 504;
      }
    }

    const finalStatus = lastErrorCode === "link_required" ? 403 : lastStatus;
    res.writeHead(finalStatus, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: lastErrorCode || "all_upstreams_failed", detail: lastErrorMessage }));
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: err instanceof Error ? err.message : "proxy_error" }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`FormFit JOB AI local proxy listening on http://127.0.0.1:${PORT}/v1/ai`);
});
