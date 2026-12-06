import {
  parseAgentJsonPayload,
  type AgentContextSnapshot,
  type AgentResponse,
} from "./actions";
import { runLocalAgentFallback } from "./local-fallback";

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
}): Promise<AgentResponse> {
  const endpoint = params.endpoint ?? resolveAiEndpoint();
  const latestUserText =
    [...params.messages].reverse().find((m) => m.role === "user")?.content ?? "";

  if (!endpoint) {
    return runLocalAgentFallback(latestUserText, params.context);
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 22000);
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: params.messages.slice(-8),
        context: params.context,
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
      raw?: string;
      model?: string;
    };

    if (typeof data.reply === "string") {
      return parseAgentJsonPayload(
        JSON.stringify({ reply: data.reply, actions: data.actions ?? [] }),
        "minimax",
        data.model || "minimaxai/minimax-m3.1-flash"
      );
    }

    if (typeof data.raw === "string") {
      return parseAgentJsonPayload(
        data.raw,
        "minimax",
        data.model || "minimaxai/minimax-m3.1-flash"
      );
    }

    return runLocalAgentFallback(latestUserText, params.context);
  } catch {
    // Seamless fallback to local deterministic agent when proxy is offline/unreached
    const fallback = runLocalAgentFallback(latestUserText, params.context);
    return {
      ...fallback,
      reply: `${fallback.reply}\n\n_(Cloud MiniMax proxy unreachable right now—executed via built-in local agent.)_`,
    };
  }
}
