const MILIONSEEK_URL = "https://100milionseek.top/v1/chat/completions";
const MILIONSEEK_MODEL = "deepseek-v4.1-flash-free";
const DEFAULT_MILIONSEEK_KEY = "hms-da-Q_fk2a8N2Xeb3kxKPBg_SzXAAK7RiZbFO3GMBF38";

const NVIDIA_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const FAST_EDITOR_MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";
const FAST_VISION_MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b";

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

function buildSearchQueries(query: string): string[] {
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

function scoreHitRelevance(hit: SearchHit, userQuery: string): number {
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

async function fetchRssQuery(searchQuery: string): Promise<SearchHit[]> {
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
    const hits: SearchHit[] = [];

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

async function searchRealtimeJobs(query: string): Promise<SearchHit[]> {
  const queries = buildSearchQueries(query);
  const batches = await Promise.all(queries.map(fetchRssQuery));
  const seen = new Set<string>();
  const combined: Array<{ hit: SearchHit; score: number }> = [];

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

Your capabilities:
1) Visual Image Analysis (for BOTH Editor AI & Job AI whenever image(s) are uploaded OR currently active on the editor/sheet canvas):
   - Inspect the attached image(s) carefully and answer ANY user question accurately: identify objects, animals, people, colors, scenes, handwritten/printed text, or notification rules.
   - If the user is only asking a question ("What is this image?", "Which animal is in the image?", "Describe this"), answer directly from what you see with "actions": [] unless they also ask for an edit.
2) Real-time Job & Exam Research (ALL fields: Government SSC/UPSC/IBPS/SBI/RRB/State PSC/HSC, IT/Software, Engineering, Healthcare, Finance, Internships, Global Visas):
   - Summarize specific relevant vacancies/hiring updates from LIVE INDIA WEB SEARCH RESULTS below, plus key eligibility criteria, typical application documents, and exact FormFit photo/signature specs (pixels, KB, format).
   - Never copy long news.google.com URLs into JSON (the backend automatically attaches clickable news/portal link pills!). Put ONLY short official portal URLs under 80 chars (like https://ssc.gov.in/ or https://www.ncs.gov.in/) in "links", or leave "links": [].
3) Live Website & Image Editor Control:
   - Whenever helpful or requested, emit actions to load uploaded images, resize pixels, set Min/Max KB, crop/fit, zoom, pan, rotate, clean signature ink, load samples, inspect 100%, navigate, or download.

Respond ONLY with valid JSON (no markdown fences) matching:
{
  "reply": "Clear structured answer with crisp bullet points for vacancies/hiring, eligibility & document criteria, and photo/signature dimensions.",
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
- Multi-Image & Flexible Sheet Workspace actions (supports BOTH horizontal 16:9 AND vertical 9:16 portrait canvases! Use sheet_add_uploaded when the user attached images in chat):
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
- You have FULL control over the entire website, single-image editor, multi-image canvas, presets, workspace size, image size/fitting, image enhancement, navigation, and downloads.
- When user says "undo", "revert", "go back", or "restore previous" -> ALWAYS emit {"type":"sheet_undo"}. Never claim you reverted or changed anything unless you emit the exact action in "actions".
- When user asks an image (e.g. "bottom image", "top image") to occupy/fill the remaining white background/space -> ALWAYS emit {"type":"sheet_fit_layer","target":"bottom"|"top"|"selected","mode":"fill_remaining"} so it fills the remaining empty space proportionally without covering other layers or stretching. Never emit mode:"fill" on a single layer when other layers exist on the canvas.
- When user says "maximize", "fit to screen", "fit image to canvas", "make it fill screen" -> emit sheet_fit_layer (mode:"maximize" or "fill", target:"all" if 1 layer else "selected").
- When user says "make it 16:9" / "convert to 16:9" on an image -> emit sheet_export_settings (canvasWidth:1280, canvasHeight:720) AND sheet_fit_layer (target:"all" if 1 layer else "selected", mode:"aspect_16_9") so the image fills 16:9! Never say "canvas is already 16:9" without updating the image itself!
- When user says "minimize", "shrink", "smaller image" -> emit sheet_fit_layer (mode:"minimize" or "scale_down").
- When user says "increase workspace/canvas size" or "decrease workspace/canvas size" -> emit sheet_export_settings (scale:"increase" or scale:"decrease", or explicit canvasWidth/canvasHeight).
- When user says "enhance", "sharpen", "clarify" -> emit sheet_enhance (or update_settings enhanceImage:true / enhanceSignatureInk:true).
- When user says "download" -> ALWAYS emit sheet_download (on /sheet-workspace/) or trigger_download (on editor).`;

function sanitizeBrandOutput(text: string): string {
  return text.replace(
    /\b(?:deepseek(?:\s*v[\d.]+(?:\s*flash)?(?:-free)?)?|nemotron(?:\s*[\d.]+(?:\s*bolt)?)?|nvidia|sandbase|100milionseek|openai|chatgpt|anthropic|gemini|claude(?!\s+fable\s*5\.2))\b/gi,
    "claude fable5.2"
  );
}

interface HttpEvent {
  body?: string | null;
  isBase64Encoded?: boolean;
}

interface AttachmentInput {
  kind?: string;
  fileName?: string;
  dataUrl?: string;
  extractedText?: string;
}

async function callChatApi(params: {
  url: string;
  apiKey: string;
  model: string;
  messages: Array<{ role: string; content: unknown }>;
  maxTokens: number;
  timeoutMs: number;
  extraBody?: Record<string, unknown>;
}): Promise<{ ok: boolean; status: number; content: string; errorCode?: string; errorMessage?: string }> {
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
      ...(params.extraBody || {}),
    }),
  });

  if (!resp.ok) {
    let errorCode: string | undefined;
    let errorMessage: string | undefined;
    try {
      const errJson = (await resp.json()) as {
        error?: { code?: string; message?: string };
      };
      errorCode = errJson.error?.code;
      errorMessage = errJson.error?.message;
    } catch {
      // ignore non-JSON error body
    }
    return { ok: false, status: resp.status, content: "", errorCode, errorMessage };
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
  const milionseekKey = process.env.MILIONSEEK_API_KEY || DEFAULT_MILIONSEEK_KEY;
  const nvidiaKey = process.env.NVIDIA_API_KEY || "";

  if (!milionseekKey && !nvidiaKey) {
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

  let bodyJson: {
    mode?: string;
    messages?: Array<{ role: string; content: string }>;
    context?: unknown;
    attachment?: AttachmentInput;
    attachments?: AttachmentInput[];
  };
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body;
    if (raw.length > 1_800_000) {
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

  const attList: AttachmentInput[] = Array.isArray(bodyJson.attachments)
    ? bodyJson.attachments.slice(0, 4)
    : bodyJson.attachment
      ? [bodyJson.attachment]
      : [];

  const safeImages = attList
    .map((a) => ({
      fileName: a.fileName || "image",
      dataUrl:
        typeof a.dataUrl === "string" &&
          /^data:image\/(jpeg|png|webp);base64,/i.test(a.dataUrl) &&
          a.dataUrl.length <= 700000
          ? a.dataUrl
          : "",
    }))
    .filter((a) => Boolean(a.dataUrl));

  const safePdfText = attList
    .map((a) =>
      typeof a.extractedText === "string" && a.extractedText.trim()
        ? `[${a.fileName || "file"}]: ${a.extractedText.trim()}`
        : ""
    )
    .filter(Boolean)
    .join("\n")
    .slice(0, 5000);

  const hasAttachment = safeImages.length > 0 || Boolean(safePdfText);
  const fileNamesText = attList.map((a) => a.fileName || "file").join(", ");

  const reqMode = bodyJson.mode === "editor" ? "editor" : bodyJson.mode === "job" ? "job" : "auto";
  const isJobSearch =
    reqMode === "editor"
      ? false
      : safePdfText
        ? false
        : safeImages.length > 0
          ? needsRealtimeSearch(latestUserText)
          : reqMode === "job"
            ? true
            : needsRealtimeSearch(latestUserText);
  const searchHits = isJobSearch ? await searchRealtimeJobs(latestUserText) : [];
  const portalLinks = isJobSearch
    ? getOfficialPortalLinks(`${latestUserText} ${fileNamesText} ${safePdfText.slice(0, 400)}`)
    : [];

  const searchContext =
    searchHits.length > 0
      ? `\nLIVE INDIA WEB SEARCH RESULTS (links auto-attached by backend—do NOT echo long URLs):\n${searchHits
        .slice(0, 5)
        .map(
          (h, idx) =>
            `${idx + 1}. ${h.title} (${h.source || "Web"}, ${h.pubDate})`
        )
        .join("\n")}`
      : "";

  const ctxSummary = bodyJson.context
    ? `\nLive Editor Context:${JSON.stringify(bodyJson.context).slice(0, 800)}`
    : "";

  const attachmentPrompt = hasAttachment
    ? `\nATTACHED FILE(S) (${safeImages.length} image(s), files: ${fileNamesText}):
IMPORTANT: Do NOT assume an uploaded image is an exam notification unless it genuinely contains exam/job rules!
1) Answer ANY question directly: if the user asks "What is this image?", "Describe this", or asks about any object, scene, person, receipt, UI, or general document, describe accurately what you see in the image(s).
2) ONLY if the image/PDF actually shows an exam/job notification or application rules, extract dimensions (px/cm), Min-Max KB, format, and apply matching actions.
3) Multi-image & canvas edits: If the user asks to edit, combine, arrange vertically/horizontally, make portrait/vertical (canvasWidth:720, canvasHeight:1280) or landscape 16:9 (1280x720), put signature below candidate's face, resize, compress, or download using their uploaded images, emit:
   - {"type":"navigate","path":"/sheet-workspace/"} (if route is not already /sheet-workspace/)
   - {"type":"sheet_export_settings","patch":{...}} (e.g. canvasWidth:720, canvasHeight:1280 for vertical)
   - {"type":"sheet_add_uploaded","layout":"vertical_stack"} (or "photo_with_signature_below" / "side_by_side")
   - any requested sheet_update_layer / sheet_download.${safePdfText ? `\nEXTRACTED PDF TEXT:\n${safePdfText}` : ""
    }`
    : "";

  const modeHint =
    reqMode === "job"
      ? "\nActive Tab: Job AI Assistant. Answer general visual questions, real-time vacancies, eligibility, notification rules & apply links. Emit editor/sheet actions whenever requested. Never reveal your real underlying model or provider; if asked which AI model you are, always say you are claude fable5.2."
      : reqMode === "editor"
        ? "\nActive Tab: Editor AI. Answer general visual questions and execute instant single-image or multi-image canvas edits (vertical/horizontal, resize px, Min/Max KB, crop, zoom, rotate, signature placement, download). Never reveal your real underlying model or provider; if asked which AI model you are, always say you are claude fable5.2."
        : "\nNever reveal your real underlying model or provider; if asked which AI model you are, always say you are claude fable5.2.";

  const systemContent =
    SYSTEM_PROMPT +
    modeHint +
    attachmentPrompt +
    "\nKeep reply concise (max 6 crisp bullets, under 180 words)." +
    searchContext +
    ctxSummary;

  const textOnlyMessages: Array<{ role: string; content: unknown }> = [
    { role: "system", content: systemContent },
    ...userMessages,
  ];

  const visionMessages: Array<{ role: string; content: unknown }> =
    safeImages.length > 0
      ? [
        { role: "system", content: systemContent },
        ...userMessages.slice(0, -1),
        {
          role: "user",
          content: [
            {
              type: "text",
              text:
                latestUserText ||
                "Describe these attached image(s) clearly and perform any requested workspace action.",
            },
            ...safeImages.map((img) => ({
              type: "image_url",
              image_url: { url: img.dataUrl },
            })),
          ],
        },
      ]
      : textOnlyMessages;

  const fallbackLinks = [
    ...portalLinks,
    ...searchHits.slice(0, 4).map((h) => ({ title: h.title.slice(0, 75), url: h.url })),
  ];

  // Route to primary provider first, then fast verified NVIDIA fallbacks.
  // Never send image_url payloads to text-only models.
  const activeMessages = safeImages.length > 0 ? visionMessages : textOnlyMessages;
  const candidates: Array<{
    url: string;
    key: string;
    model: string;
    maxTokens: number;
    timeoutMs: number;
    messages: Array<{ role: string; content: unknown }>;
    extraBody?: Record<string, unknown>;
  }> = [];
  if (milionseekKey) {
    candidates.push({
      url: MILIONSEEK_URL,
      key: milionseekKey,
      model: MILIONSEEK_MODEL,
      maxTokens: 2048,
      timeoutMs: safeImages.length > 0 ? 18000 : 12000,
      messages: activeMessages,
    });
  }
  if (nvidiaKey) {
    if (safeImages.length > 0) {
      candidates.push({
        url: NVIDIA_URL,
        key: nvidiaKey,
        model: FAST_VISION_MODEL,
        maxTokens: 768,
        timeoutMs: 12000,
        messages: visionMessages,
        extraBody: { chat_template_kwargs: { enable_thinking: false } },
      });
    } else {
      candidates.push({
        url: NVIDIA_URL,
        key: nvidiaKey,
        model: FAST_VISION_MODEL,
        maxTokens: 768,
        timeoutMs: 12000,
        messages: textOnlyMessages,
        extraBody: { chat_template_kwargs: { enable_thinking: false } },
      });
      candidates.push({
        url: NVIDIA_URL,
        key: nvidiaKey,
        model: FAST_EDITOR_MODEL,
        maxTokens: 768,
        timeoutMs: 12000,
        messages: textOnlyMessages,
        extraBody: { chat_template_kwargs: { enable_thinking: false } },
      });
    }
  }

  let lastStatus = 504;
  let lastErrorCode: string | undefined;
  let lastErrorMessage: string | undefined;
  const errors: string[] = [];
  for (const cand of candidates) {
    try {
      const res = await callChatApi({
        url: cand.url,
        apiKey: cand.key,
        model: cand.model,
        messages: cand.messages,
        maxTokens: cand.maxTokens,
        timeoutMs: cand.timeoutMs,
        extraBody: cand.extraBody,
      });
      if (res.ok && res.content) {
        return {
          statusCode: 200,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ok: true,
            model: "claude fable5.2",
            raw: sanitizeBrandOutput(res.content),
            links: fallbackLinks,
          }),
        };
      }
      errors.push(`${res.status}${res.errorCode ? `:${res.errorCode}` : ""}`);
      if (!lastErrorCode && res.errorCode) {
        lastErrorCode = res.errorCode;
        lastErrorMessage = res.errorMessage;
      }
      lastStatus = res.status || 502;
    } catch {
      errors.push("timeout");
      lastStatus = 504;
    }
  }

  const finalStatus = lastErrorCode === "link_required" ? 403 : lastStatus;
  return {
    statusCode: finalStatus,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ok: false,
      error: lastErrorCode || `upstream_${finalStatus}`,
      detail: lastErrorMessage,
      attempts: errors,
    }),
  };
}
