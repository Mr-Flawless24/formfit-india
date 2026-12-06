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
}): Promise<AgentResponse> {
  const endpoint = params.endpoint ?? resolveAiEndpoint();
  const mode = params.mode ?? "job";
  const attachment = params.attachment ?? null;
  const latestUserText =
    [...params.messages].reverse().find((m) => m.role === "user")?.content ?? "";

  if (!endpoint) {
    return runLocalAgentFallback(latestUserText, params.context, attachment);
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 55000);
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode,
        messages: params.messages.slice(-8),
        context: params.context,
        attachment: attachment
          ? {
              kind: attachment.kind,
              fileName: attachment.fileName,
              dataUrl: attachment.dataUrl,
              extractedText: attachment.extractedText,
            }
          : undefined,
      }),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!resp.ok) {
      throw new Error(`AI proxy returned HTTP ${resp.status}`);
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

    return runLocalAgentFallback(latestUserText, params.context, attachment);
  } catch {
    const fallback = runLocalAgentFallback(latestUserText, params.context, attachment);
    return {
      ...fallback,
      reply: `${fallback.reply}\n\n_(Live AI endpoint unreachable right now—answered using built-in offline mode.)_`,
    };
  }
}
