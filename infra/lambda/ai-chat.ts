const SANDBASE_URL = "https://api.sandbase.ai/v1/chat/completions";
const SANDBASE_MODEL = "deepseek/deepseek-v4.1-flash:free";

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const FAST_EDITOR_MODEL = "nvidia/nemotron-3.5-bolt-e4b";

interface SearchHit {
  title: string;
  url: string;
  pubDate: string;
  source: string;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? decodeXmlEntities(m[1]) : "";
}

function needsRealtimeSearch(text: string): boolean {
  const q = text.toLowerCase();
  const keywords = [
    "job",
    "jobs",
    "vacancy",
    "vacancies",
    "recruitment",
    "hiring",
    "career",
    "apply",
    "latest",
    "upcoming",
    "exam",
    "exams",
    "notification",
    "criteria",
    "eligibility",
    "qualification",
    "age limit",
    "syllabus",
    "last date",
    "salary",
    "link",
    "portal",
    "search",
    "google",
    "internship",
    "software",
    "engineer",
    "govt",
    "government",
    "ssc",
    "upsc",
    "ibps",
    "sbi",
    "rrb",
    "neet",
    "jee",
    "gate",
    "hsc",
    "visa",
  ];
  return keywords.some((k) => q.includes(k));
}

function getOfficialPortalLinks(query: string): Array<{ title: string; url: string }> {
  const q = query.toLowerCase();
  const links: Array<{ title: string; url: string }> = [];
  if (q.includes("ssc")) links.push({ title: "SSC Official Portal", url: "https://ssc.gov.in/" });
  if (q.includes("upsc")) links.push({ title: "UPSC Official Portal", url: "https://upsc.gov.in/" });
  if (q.includes("ibps") || q.includes("bank")) {
    links.push({ title: "IBPS Official Portal", url: "https://www.ibps.in/" });
  }
  if (q.includes("sbi")) links.push({ title: "SBI Careers", url: "https://sbi.co.in/web/careers" });
  if (q.includes("rrb") || q.includes("rail")) {
    links.push({ title: "RRB Apply Portal", url: "https://www.rrbapply.gov.in/" });
  }
  if (q.includes("neet") || q.includes("jee") || q.includes("nta") || q.includes("cuet")) {
    links.push({ title: "NTA Official Portal", url: "https://www.nta.ac.in/" });
  }
  if (q.includes("gate")) links.push({ title: "GATE Official Portal", url: "https://gate2026.iitg.ac.in/" });
  if (q.includes("us visa") || q.includes("ds-160")) {
    links.push({ title: "US DS-160 Travel Portal", url: "https://ceac.state.gov/genniv/" });
  }
  if (links.length === 0) {
    links.push({ title: "National Career Service (ncs.gov.in)", url: "https://www.ncs.gov.in/" });
    links.push({ title: "SSC Official Portal (ssc.gov.in)", url: "https://ssc.gov.in/" });
  }
  return links.slice(0, 4);
}

function buildSearchKeywords(query: string): string {
  const stop = new Set([
    "latest", "new", "find", "search", "google", "give", "me", "tell", "what", "which",
    "are", "the", "for", "and", "or", "with", "in", "on", "to", "of", "all", "any",
    "eligibility", "criteria", "document", "documents", "apply", "link", "links",
    "set", "preset", "photo", "signature", "resize", "crop", "zoom", "please", "best",
  ]);
  const words = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stop.has(w));
  const core = words.slice(0, 5).join(" ");
  return core ? `${core} recruitment jobs` : "India government IT jobs recruitment";
}

async function searchRealtimeJobs(query: string): Promise<SearchHit[]> {
  const searchQuery = buildSearchKeywords(query);
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    searchQuery
  )}&hl=en-IN&gl=IN&ceid=IN:en`;

  try {
    const resp = await fetch(rssUrl, {
      headers: { "User-Agent": "FormFitJobAI/1.0" },
      signal: AbortSignal.timeout(6000),
    });
    if (!resp.ok) return [];
    const xml = await resp.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
    const hits: SearchHit[] = [];

    for (const item of items.slice(0, 7)) {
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

const SYSTEM_PROMPT = `You are JOB AI, an expert real-time job research & document preparation agent inside FormFit India.
Today's date (UTC): ${new Date().toISOString().slice(0, 10)}.

Your capabilities:
1) Real-time Job & Exam Research (ALL fields: Government SSC/UPSC/IBPS/SBI/RRB/State PSC/HSC, IT/Software, Engineering, Healthcare, Finance, Internships, Global Visas):
   - Extract the best, clearest info from the LIVE WEB SEARCH RESULTS provided below: role/exam name, key eligibility/criteria, required document/photo/signature formats (pixels, KB, background), and clickable links to read/apply.
   - Only cite URLs that appear in the provided search results or verified official domains (never invent fake URLs). Remind users to confirm deadlines on the official portal.
2) Live Website & Image Editor Control:
   - Whenever helpful or requested, emit actions to resize pixels, set Min/Max KB, crop/fit, zoom, pan, rotate, clean signature ink, load samples, inspect 100%, navigate, or download.

Respond ONLY with valid JSON (no markdown fences) matching:
{
  "reply": "Clear structured answer with bullet points for jobs, eligibility/document criteria, and photo/signature requirements.",
  "links": [{"title": "Short link label", "url": "https://..."}],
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
- 16:9 Multi-Image Sheet Workspace actions (inspect Live Editor Context sheetWorkspace.layers[].role: passport_photo|signature|document|other to decide placement):
  {"type":"sheet_add_sample","kind":"photo"|"signature"|"both","layout":"photo_with_signature_below"|"side_by_side"}
  {"type":"sheet_update_layer","target":"passport_photo"|"signature"|"selected"|"all"|"<layerId>","patch":{"x":100,"y":100,"width":240,"height":276,"rotation":0|90|180|270,"role":"passport_photo"|"signature"|"document"|"other"}}
  {"type":"sheet_arrange","layout":"photo_with_signature_below"|"side_by_side"|"center_all"}
  {"type":"sheet_remove_layer","target":"passport_photo"|"signature"|"selected"|"<layerId>"}
  {"type":"sheet_export_settings","patch":{"canvasWidth":1280,"canvasHeight":720,"backgroundColor":"#FFFFFF","format":"image/jpeg"|"image/png"|"image/webp","maxKb":200}}
  {"type":"sheet_download"}`;

interface HttpEvent {
  body?: string | null;
  isBase64Encoded?: boolean;
}

async function callChatApi(params: {
  url: string;
  apiKey: string;
  model: string;
  messages: Array<{ role: string; content: string }>;
  maxTokens: number;
  timeoutMs: number;
}): Promise<{ ok: boolean; status: number; content: string }> {
  const resp = await fetch(params.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(params.timeoutMs),
    body: JSON.stringify({
      model: params.model,
      max_tokens: params.maxTokens,
      temperature: 0.2,
      messages: params.messages,
    }),
  });

  if (!resp.ok) {
    return { ok: false, status: resp.status, content: "" };
  }

  const data = (await resp.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  return {
    ok: true,
    status: 200,
    content: (data.choices?.[0]?.message?.content || "").trim(),
  };
}

export async function handler(event: HttpEvent) {
  const sandbaseKey = process.env.SANDBASE_API_KEY || "";
  const nvidiaKey = process.env.NVIDIA_API_KEY || "";

  if (!sandbaseKey && !nvidiaKey) {
    return {
      statusCode: 503,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: "missing_api_key" }),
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

  const latestUserText =
    [...userMessages].reverse().find((m) => m.role === "user")?.content || "";

  const isJobSearch = needsRealtimeSearch(latestUserText);
  const searchHits = isJobSearch ? await searchRealtimeJobs(latestUserText) : [];
  const portalLinks = isJobSearch ? getOfficialPortalLinks(latestUserText) : [];

  const searchContext =
    searchHits.length > 0
      ? `\nLIVE GOOGLE WEB SEARCH RESULTS:\n${searchHits
          .slice(0, 4)
          .map(
            (h, idx) =>
              `${idx + 1}. ${h.title} (${h.source || "Web"}, ${h.pubDate}) -> ${h.url}`
          )
          .join("\n")}`
      : "";

  const ctxSummary = bodyJson.context
    ? `\nLive Editor Context:${JSON.stringify(bodyJson.context).slice(0, 800)}`
    : "";

  const fullMessages = [
    {
      role: "system",
      content:
        SYSTEM_PROMPT +
        "\nKeep reply concise (max 5 crisp bullets, under 150 words)." +
        searchContext +
        ctxSummary,
    },
    ...userMessages,
  ];

  const fallbackLinks = [
    ...portalLinks,
    ...searchHits.slice(0, 4).map((h) => ({ title: h.title.slice(0, 75), url: h.url })),
  ];

  // Route heavy/job queries to Sandbase DeepSeek v4.1 Flash (:free first, fast fallback if busy)
  const candidates: Array<{ url: string; key: string; model: string; maxTokens: number; timeoutMs: number }> = [];
  if (sandbaseKey && (isJobSearch || !nvidiaKey)) {
    candidates.push({
      url: SANDBASE_URL,
      key: sandbaseKey,
      model: SANDBASE_MODEL,
      maxTokens: 1200,
      timeoutMs: 10000,
    });
    candidates.push({
      url: SANDBASE_URL,
      key: sandbaseKey,
      model: "deepseek/deepseek-v4.1-flash",
      maxTokens: 1200,
      timeoutMs: 15000,
    });
  }
  if (nvidiaKey) {
    candidates.push({
      url: NVIDIA_URL,
      key: nvidiaKey,
      model: FAST_EDITOR_MODEL,
      maxTokens: 1024,
      timeoutMs: 18000,
    });
  }
  if (sandbaseKey && !isJobSearch && nvidiaKey) {
    candidates.push({
      url: SANDBASE_URL,
      key: sandbaseKey,
      model: SANDBASE_MODEL,
      maxTokens: 1200,
      timeoutMs: 22000,
    });
  }

  let lastStatus = 504;
  for (const cand of candidates) {
    try {
      const res = await callChatApi({
        url: cand.url,
        apiKey: cand.key,
        model: cand.model,
        messages: fullMessages,
        maxTokens: cand.maxTokens,
        timeoutMs: cand.timeoutMs,
      });
      if (res.ok && res.content) {
        return {
          statusCode: 200,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ok: true,
            model: cand.model,
            raw: res.content,
            links: fallbackLinks,
          }),
        };
      }
      lastStatus = res.status || 502;
    } catch {
      lastStatus = 504;
    }
  }

  return {
    statusCode: lastStatus,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ok: false, error: `upstream_${lastStatus}` }),
  };
}
