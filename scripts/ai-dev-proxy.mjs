import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const PORT = Number(process.env.AI_PROXY_PORT || 3001);
const SANDBASE_URL = "https://api.sandbase.ai/v1/chat/completions";
const SANDBASE_MODEL = "deepseek/deepseek-v4.1-flash:free";
const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const FAST_EDITOR_MODEL = "nvidia/nemotron-3.5-bolt-e4b";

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

const SYSTEM_PROMPT = `You are JOB AI, an expert real-time job research & document preparation agent inside FormFit India.
Today's date (UTC): ${new Date().toISOString().slice(0, 10)}.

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
- {"type":"update_settings","patch":{"width":200,"height":230,"minKb":20,"maxKb":50,"format":"image/jpeg"|"image/webp"|"image/png","fitMode":"crop"|"fit","paddingColor":"#FFFFFF"|"transparent","rotation":0|90|180|270,"zoom":1.0,"panX":0,"panY":0,"flattenPreview":true,"enhanceSignatureInk":true}}
- {"type":"reset_framing"}
- {"type":"load_sample","sample":"photo"|"signature"}
- {"type":"toggle_inspect_100","enabled":true|false}
- {"type":"trigger_download"}
- {"type":"navigate","path":"/"|"/sheet-workspace/"|"/photo-resizer/"|"/signature-resizer/"|"/compress-image/"|"/exams/"|"/ssc-photo-signature-resizer/"|"/upsc-photo-signature-resizer/"|"/nta-neet-jee-photo-resizer/"|"/ibps-gate-photo-resizer/"|"/hsc-ssc-board-exam-photo-resizer/"|"/rrb-railway-defence-photo-resizer/"|"/banking-ibps-sbi-photo-resizer/"|"/us-visa-passport-photo-resizer/"|"/uk-schengen-visa-photo-resizer/"|"/compress-image-under-20kb-50kb/"}
- 16:9 Multi-Image Sheet Workspace actions (inspect sheetWorkspace.layers[].role: passport_photo|signature|document|other to decide placement):
  {"type":"sheet_add_sample","kind":"photo"|"signature"|"both","layout":"photo_with_signature_below"|"side_by_side"}
  {"type":"sheet_update_layer","target":"passport_photo"|"signature"|"selected"|"all"|"<layerId>","patch":{"x":100,"y":100,"width":240,"height":276,"rotation":0|90|180|270,"role":"passport_photo"|"signature"|"document"|"other"}}
  {"type":"sheet_arrange","layout":"photo_with_signature_below"|"side_by_side"|"center_all"}
  {"type":"sheet_remove_layer","target":"passport_photo"|"signature"|"selected"|"<layerId>"}
  {"type":"sheet_export_settings","patch":{"canvasWidth":1280,"canvasHeight":720,"backgroundColor":"#FFFFFF","format":"image/jpeg"|"image/png"|"image/webp","maxKb":200}}
  {"type":"sheet_download"}`;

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

  const sandbaseKey = readKey("SANDBASE_API_KEY");
  const nvidiaKey = readKey("NVIDIA_API_KEY");
  if (!sandbaseKey && !nvidiaKey) {
    res.writeHead(503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Set SANDBASE_API_KEY or NVIDIA_API_KEY." }));
    return;
  }

  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 1_500_000) {
      res.writeHead(413);
      res.end();
      return;
    }
  }

  try {
    const parsed = JSON.parse(body);
    const msgs = Array.isArray(parsed.messages) ? parsed.messages.slice(-8) : [];
    const latestUser = [...msgs].reverse().find((m) => m?.role === "user")?.content || "";
    const att = parsed.attachment;
    const safeImageUrl =
      att &&
      typeof att.dataUrl === "string" &&
      /^data:image\/(jpeg|png|webp);base64,/i.test(att.dataUrl) &&
      att.dataUrl.length <= 700000
        ? att.dataUrl
        : "";
    const safePdfText =
      att && typeof att.extractedText === "string"
        ? att.extractedText.trim().slice(0, 5000)
        : "";
    const hasAttachment = Boolean(safeImageUrl || safePdfText);

    const reqMode = parsed.mode === "editor" ? "editor" : parsed.mode === "job" ? "job" : "auto";
    const isJobSearch =
      hasAttachment
        ? false
        : reqMode === "job"
        ? true
        : reqMode === "editor"
        ? false
        : needsRealtimeSearch(latestUser);
    const searchHits = isJobSearch ? await searchRealtimeJobs(latestUser) : [];
    const portalLinks = isJobSearch
      ? getOfficialPortalLinks(`${latestUser} ${att?.fileName || ""} ${safePdfText.slice(0, 400)}`)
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
      ? `\nNOTIFICATION SCREENSHOT / PDF OCR TASK (file: ${att?.fileName || "notice"}):
Read ALL photo, signature, thumb & document rules from the attached image/PDF text. Summarize rules in "reply" and emit exact FormFit actions in "actions". If Live Editor Context has hasSourceImage:true or sheetWorkspace.layers has items, ALSO append trigger_download (or sheet_download).${
          safePdfText ? `\nEXTRACTED PDF TEXT:\n${safePdfText}` : ""
        }`
      : "";
    const modeHint =
      reqMode === "job"
        ? "\nActive Tab: Job AI Assistant. Focus on real-time vacancies, eligibility, documents & apply links. Never mention DeepSeek or any underlying AI model name."
        : reqMode === "editor"
        ? "\nActive Tab: Editor AI. Focus on instant image/16:9 workspace edits (resize, Min/Max KB, crop, zoom, rotate, download). Never mention any underlying AI model name."
        : "";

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
    const visionMsgs = safeImageUrl
      ? [
          { role: "system", content: sysPrompt },
          ...msgs.slice(0, -1),
          {
            role: "user",
            content: [
              { type: "text", text: latestUser || "Analyze this job notification and apply all rules." },
              { type: "image_url", image_url: { url: safeImageUrl } },
            ],
          },
        ]
      : textOnlyMsgs;

    const candidates = [];
    if (hasAttachment && sandbaseKey) {
      candidates.push({ url: SANDBASE_URL, key: sandbaseKey, model: SANDBASE_MODEL, maxTokens: 2048, timeoutMs: 14000, messages: visionMsgs });
      candidates.push({ url: SANDBASE_URL, key: sandbaseKey, model: "deepseek/deepseek-v4.1-flash", maxTokens: 2048, timeoutMs: 18000, messages: visionMsgs });
    } else if (reqMode === "editor") {
      if (nvidiaKey) {
        candidates.push({ url: NVIDIA_URL, key: nvidiaKey, model: FAST_EDITOR_MODEL, maxTokens: 1536, timeoutMs: 15000, messages: textOnlyMsgs });
      }
      if (sandbaseKey) {
        candidates.push({ url: SANDBASE_URL, key: sandbaseKey, model: SANDBASE_MODEL, maxTokens: 2048, timeoutMs: 12000, messages: textOnlyMsgs });
        candidates.push({ url: SANDBASE_URL, key: sandbaseKey, model: "deepseek/deepseek-v4.1-flash", maxTokens: 2048, timeoutMs: 15000, messages: textOnlyMsgs });
      }
    } else {
      if (sandbaseKey && (isJobSearch || !nvidiaKey)) {
        candidates.push({ url: SANDBASE_URL, key: sandbaseKey, model: SANDBASE_MODEL, maxTokens: 2048, timeoutMs: 10000, messages: textOnlyMsgs });
        candidates.push({ url: SANDBASE_URL, key: sandbaseKey, model: "deepseek/deepseek-v4.1-flash", maxTokens: 2048, timeoutMs: 15000, messages: textOnlyMsgs });
      }
      if (nvidiaKey) {
        candidates.push({ url: NVIDIA_URL, key: nvidiaKey, model: FAST_EDITOR_MODEL, maxTokens: 1536, timeoutMs: 18000, messages: textOnlyMsgs });
      }
      if (sandbaseKey && !isJobSearch && nvidiaKey) {
        candidates.push({ url: SANDBASE_URL, key: sandbaseKey, model: SANDBASE_MODEL, maxTokens: 2048, timeoutMs: 22000, messages: textOnlyMsgs });
      }
    }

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
          }),
        });
        if (upstream.ok) {
          const data = await upstream.json();
          const raw = (data?.choices?.[0]?.message?.content || "").trim();
          if (raw) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ ok: true, model: cand.model, raw, links: fallbackLinks }));
            return;
          }
        }
      } catch {
        // try next candidate
      }
    }

    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "all_upstreams_failed" }));
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: err instanceof Error ? err.message : "proxy_error" }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`FormFit JOB AI local proxy listening on http://127.0.0.1:${PORT}/v1/ai`);
});
