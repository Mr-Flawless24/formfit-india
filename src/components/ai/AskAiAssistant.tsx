"use client";

import { useEffect, useRef, useState } from "react";
import {
  askFormFitAgent,
  resolveAiEndpoint,
  setCustomAiEndpoint,
  type ChatMessage,
} from "@/lib/ai/client";
import { useAgentBridge } from "./AgentBridgeContext";

interface UiMessage extends ChatMessage {
  id: string;
  appliedActions?: string[];
  modelTag?: string;
}

const QUICK_PROMPTS = [
  "Which exams are coming and what photo/signature formats do they need?",
  "Set SSC CGL photo 200x230 px 20-50 KB",
  "Set IBPS Left Thumb Impression 240x240 px",
  "Load sample portrait, zoom 135%, rotate 90",
  "Set US Visa 600x600 under 240 KB",
];

export function AiLogoIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M12 2l2.1 5.4L19.5 9.5l-5.4 2.1L12 17l-2.1-5.4L4.5 9.5l5.4-2.1L12 2z"
        fill="currentColor"
      />
      <circle cx="19" cy="18" r="2.2" fill="#F59E0B" />
    </svg>
  );
}

export function AskAiAssistant() {
  const { open, setOpen, getContextSnapshot, executeActions } = useAgentBridge();
  const [messages, setMessages] = useState<UiMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your FormFit Agentic AI Assistant (Powered by Claude Fable5.2). Ask about Indian & global exam photo specs, or tell me what to change (pixels, KB range, zoom, crop, rotate, flatten, navigate, or download) and I'll update the site directly.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [endpointDraft, setEndpointDraft] = useState("");
  const [activeEndpoint, setActiveEndpoint] = useState("");

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const resolved = resolveAiEndpoint();
    setActiveEndpoint(resolved);
    setEndpointDraft(resolved);
  }, [open]);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open, messages]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const ctx = getContextSnapshot();
      const res = await askFormFitAgent({
        messages: nextHistory
          .filter((m) => m.id !== "welcome")
          .map((m) => ({ role: m.role, content: m.content })),
        context: ctx,
      });

      const applied = executeActions(res.actions);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          appliedActions: applied,
          modelTag:
            res.source === "cloud"
              ? "Powered by Claude Fable5.2"
              : "Powered by Claude Fable5.2 (Local)",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEndpoint = () => {
    setCustomAiEndpoint(endpointDraft);
    setActiveEndpoint(resolveAiEndpoint());
    setShowSettings(false);
  };

  return (
    <>
      {/* Floating compact Ask AI Assistant button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ask AI Assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-indigo px-4 py-2.5 text-xs font-semibold text-white shadow-lg ring-2 ring-white/80 transition hover:bg-indigo-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2"
        >
          <AiLogoIcon className="h-4 w-4 text-amber-300" />
          <span>Ask AI Assistant</span>
        </button>
      )}

      {/* Slide-over Agentic AI Drawer */}
      {open && (
        <aside
          role="dialog"
          aria-label="Ask AI Assistant"
          className="fixed bottom-4 right-4 z-50 flex h-[min(560px,82vh)] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-stone-300 bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-indigo px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15">
                <AiLogoIcon className="h-4 w-4 text-amber-300" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold">FormFit AI Assistant</p>
                <p className="text-[11px] text-indigo-100">
                  Powered by Claude Fable5.2{activeEndpoint ? " • Connected" : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowSettings((v) => !v)}
                aria-label="AI endpoint settings"
                className="rounded-lg px-2 py-1 text-[11px] font-medium text-indigo-100 hover:bg-white/15"
              >
                API
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI assistant"
                className="rounded-lg px-2 py-1 text-sm font-bold text-white hover:bg-white/15"
              >
                ×
              </button>
            </div>
          </div>

          {/* Optional Proxy Endpoint Config */}
          {showSettings && (
            <div className="border-b border-stone-200 bg-canvas p-3 text-xs">
              <label htmlFor="ai-endpoint-input" className="block font-semibold text-ink">
                AI Proxy Endpoint URL (optional)
              </label>
              <p className="mt-0.5 text-[11px] text-inksoft">
                Set your API Gateway `/v1/ai` URL or local `http://127.0.0.1:3001/v1/ai`.
                API keys stay server-side.
              </p>
              <div className="mt-2 flex gap-1.5">
                <input
                  id="ai-endpoint-input"
                  type="url"
                  placeholder="https://.../v1/ai"
                  value={endpointDraft}
                  onChange={(e) => setEndpointDraft(e.target.value)}
                  className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs text-ink"
                />
                <button
                  type="button"
                  onClick={handleSaveEndpoint}
                  className="rounded-lg bg-indigo px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-deep"
                >
                  Save
                </button>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-canvas/50 p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-indigo text-white"
                      : "border border-stone-200 bg-white text-ink shadow-sm"
                  }`}
                >
                  {m.content}
                </div>

                {m.appliedActions && m.appliedActions.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {m.appliedActions.map((act, idx) => (
                      <span
                        key={idx}
                        className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 ring-1 ring-emerald-200"
                      >
                        ✓ {act}
                      </span>
                    ))}
                  </div>
                )}

                {m.modelTag && (
                  <span className="mt-0.5 px-1 text-[10px] text-inksoft">
                    {m.modelTag}
                  </span>
                )}
              </div>
            ))}

            {loading && (
              <div className="inline-block rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-inksoft">
                Thinking &amp; updating workspace...
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-stone-200 bg-white px-3 py-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loading}
                onClick={() => void sendPrompt(qp)}
                className="whitespace-nowrap rounded-full border border-stone-200 bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink hover:border-indigo/50 hover:text-indigo disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="flex items-center gap-2 border-t border-stone-200 bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about exams or command resize/crop..."
              aria-label="Ask AI Assistant prompt"
              className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-indigo px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-deep disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
