import {
  parseAgentJsonPayload,
  sanitizeLinks,
  type AgentContextSnapshot,
  type AgentLink,
  type AgentResponse,
} from "./actions";
import { runLocalAgentFallback } from "./local-fallback";
import type { NotificationAttachment } from "./notification-reader";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const ENDPOINT_STORAGE_KEY = "formfit_ai_endpoint";

export function resolveAiEndpoint(): string {
  if (typeof window !== "undefined") {
    try {
      const override = window.localStorage.getItem(ENDPOINT_STORAGE_KEY)?.trim();
      if (override) return override;
    } catch {
      // Ignore storage errors
    }
  }
  const envEndpoint = process.env.NEXT_PUBLIC_AI_ENDPOINT?.trim();
  if (envEndpoint) return envEndpoint;

  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ) {
    return "http://127.0.0.1:3001/v1/ai";
  }
  return "";
}

export function setCustomAiEndpoint(url: string): void {
  if (typeof window === "undefined") return;
  try {
    const clean = url.trim();
    if (!clean) window.localStorage.removeItem(ENDPOINT_STORAGE_KEY);
    else window.localStorage.setItem(ENDPOINT_STORAGE_KEY, clean);
  } catch {
    // Ignore storage errors
  }
}

export async function askFormFitAgent(params: {
  messages: ChatMessage[];
  context: AgentContextSnapshot;
  endpoint?: string;
  mode?: "job" | "editor";
  attachment?: NotificationAttachment | null;
  attachments?: NotificationAttachment[];
  visionAttachments?: NotificationAttachment[];
}): Promise<AgentResponse> {
  const endpoint = params.endpoint ?? resolveAiEndpoint();
  const mode = params.mode ?? "job";
  const attachmentList =
    params.attachments && params.attachments.length > 0
      ? params.attachments
      : params.attachment
      ? [params.attachment]
      : [];
  const outboundAttachments = (
    params.visionAttachments && params.visionAttachments.length > 0
      ? params.visionAttachments
      : attachmentList
  ).slice(0, 4);
  const latestUserText =
    [...params.messages].reverse().find((m) => m.role === "user")?.content ?? "";

  if (!endpoint) {
    return runLocalAgentFallback(latestUserText, params.context, attachmentList);
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 45000);
  try {
    const serializedAttachments = outboundAttachments.map((a) => ({
      kind: a.kind,
      fileName: a.fileName,
      dataUrl: a.dataUrl,
      extractedText: a.extractedText,
    }));
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode,
        messages: params.messages.slice(-8),
        context: params.context,
        attachments: serializedAttachments.length > 0 ? serializedAttachments : undefined,
        attachment: serializedAttachments[0],
      }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      let errCode = `http_${resp.status}`;
      try {
        const errBody = (await resp.json()) as { error?: string };
        if (typeof errBody.error === "string" && errBody.error.trim()) {
          errCode = errBody.error.trim();
        }
      } catch {
        // ignore non-JSON error body
      }
      throw new Error(errCode);
    }

    const data = (await resp.json()) as {
      ok?: boolean;
      reply?: string;
      actions?: unknown;
      links?: AgentLink[];
      raw?: string;
      model?: string;
    };

    const serverLinks = sanitizeLinks(data.links);

    if (typeof data.reply === "string") {
      return parseAgentJsonPayload(
        JSON.stringify({
          reply: data.reply,
          actions: data.actions ?? [],
          links: serverLinks,
        }),
        "cloud",
        mode === "job" ? "Job AI Assistant" : "Editor AI",
        serverLinks
      );
    }

    if (typeof data.raw === "string") {
      return parseAgentJsonPayload(
        data.raw,
        "cloud",
        mode === "job" ? "Job AI Assistant" : "Editor AI",
        serverLinks
      );
    }

    return runLocalAgentFallback(latestUserText, params.context, attachmentList);
  } catch (err) {
    const code = err instanceof Error ? err.message : "";
    const fallback = runLocalAgentFallback(latestUserText, params.context, attachmentList);
    const note =
      code === "link_required"
        ? "_(Live AI API key needs account verification on its provider dashboard—answered using built-in offline mode.)_"
        : "_(Live AI endpoint unreachable right now—answered using built-in offline mode.)_";
    return {
      ...fallback,
      reply: `${fallback.reply}\n\n${note}`,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
