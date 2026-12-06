"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentLink } from "@/lib/ai/actions";
import {
  askFormFitAgent,
  resolveAiEndpoint,
  setCustomAiEndpoint,
  type ChatMessage,
} from "@/lib/ai/client";
import {
  prepareNotificationAttachment,
  type NotificationAttachment,
} from "@/lib/ai/notification-reader";
import { type AiTabMode, useAgentBridge } from "./AgentBridgeContext";

interface UiMessage extends ChatMessage {
  id: string;
  appliedActions?: string[];
  links?: AgentLink[];
  modelTag?: string;
  attachmentName?: string;
}

const JOB_QUICK_PROMPTS = [
  "Latest govt & IT jobs in India + apply links",
  "Upcoming SSC, Banking & Railway jobs & photo criteria",
  "Latest software / engineering jobs & eligibility",
  "UPSC & GATE upcoming notification + document rules",
];

const EDITOR_QUICK_PROMPTS = [
  "Open 16:9 workspace & add photo + signature below",
  "Set SSC CGL photo 200x230 px 20-50 KB",
  "Set IBPS Left Thumb Impression 240x240 px",
  "Load sample portrait, zoom 135%, rotate 90",
  "Resize photo 300x345, signature below, download 16:9",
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

const WELCOME_JOB: UiMessage = {
  id: "welcome-job",
  role: "assistant",
  content:
    "Hi! I'm your Job AI Assistant. Ask me to search real-time latest Govt, SSC, UPSC, Banking, Railway & IT/Engineering jobs with eligibility, document criteria & official apply links.",
};

const WELCOME_EDITOR: UiMessage = {
  id: "welcome-editor",
  role: "assistant",
  content:
    "Hi! I'm Editor AI. Tell me to resize pixels, compress to Min/Max KB, crop, zoom, rotate, enhance signature ink, combine Photo + Signature on the 16:9 workspace, or download directly.",
};

export function AskAiAssistant() {
  const { open, setOpen, activeTab, setActiveTab, getContextSnapshot, executeActions } =
    useAgentBridge();
  const [jobMessages, setJobMessages] = useState<UiMessage[]>([WELCOME_JOB]);
  const [editorMessages, setEditorMessages] = useState<UiMessage[]>([WELCOME_EDITOR]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [endpointDraft, setEndpointDraft] = useState("");
  const [activeEndpoint, setActiveEndpoint] = useState("");
  const [attachment, setAttachment] = useState<NotificationAttachment | null>(null);
  const [attaching, setAttaching] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileUploadRef = useRef<HTMLInputElement | null>(null);

  const activeMessages = activeTab === "job" ? jobMessages : editorMessages;
  const activePrompts = activeTab === "job" ? JOB_QUICK_PROMPTS : EDITOR_QUICK_PROMPTS;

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
  }, [open, activeTab, jobMessages, editorMessages]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const appendMessage = (tab: AiTabMode, msg: UiMessage) => {
    if (tab === "job") {
      setJobMessages((prev) => [...prev, msg]);
    } else {
      setEditorMessages((prev) => [...prev, msg]);
    }
  };

  const handleAttachFile = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setAttaching(true);
    try {
      const prepared = await prepareNotificationAttachment(file);
      setAttachment(prepared);
    } catch {
      appendMessage(activeTab, {
        id: `a-err-${Date.now()}`,
        role: "assistant",
        content: `Could not read ${file.name}. Please upload a valid PNG/JPEG/WebP screenshot or PDF notice.`,
      });
    } finally {
      setAttaching(false);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        const blob = item.getAsFile();
        if (blob) {
          e.preventDefault();
          const f = new File([blob], "pasted-notification.png", { type: blob.type });
          const dt = new DataTransfer();
          dt.items.add(f);
          void handleAttachFile(dt.files);
          break;
        }
      }
    }
  };

  const sendPrompt = async (promptText: string, explicitTab?: AiTabMode) => {
    const rawText = promptText.trim();
    const attached = attachment;
    if ((!rawText && !attached) || loading || attaching) return;

    const clean =
      rawText ||
      `Analyze ${attached?.fileName ?? "this notification"}: extract exact photo/signature rules & regulations, configure canvas, and download.`;

    const tab = explicitTab ?? activeTab;
    const baseHistory = tab === "job" ? jobMessages : editorMessages;

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
      attachmentName: attached?.fileName,
    };
    const nextHistory = [...baseHistory, userMsg];
    if (tab === "job") setJobMessages(nextHistory);
    else setEditorMessages(nextHistory);

    setInput("");
    setAttachment(null);
    setLoading(true);

    try {
      const ctx = getContextSnapshot();
      const res = await askFormFitAgent({
        mode: tab,
        messages: nextHistory
          .filter((m) => !m.id.startsWith("welcome-"))
          .map((m) => ({ role: m.role, content: m.content })),
        context: ctx,
        attachment: attached,
      });

      const applied = executeActions(res.actions);
      appendMessage(tab, {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        appliedActions: applied,
        links: res.links,
        modelTag:
          tab === "job"
            ? res.source === "cloud"
              ? "Job AI Assistant • Live Search"
              : "Job AI Assistant (Local)"
            : res.source === "cloud"
            ? "Editor AI • Instant Workspace Control"
            : "Editor AI (Local)",
      });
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
      {/* Floating compact AI launcher button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ask AI Assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-indigo px-4 py-2.5 text-xs font-semibold text-white shadow-lg ring-2 ring-white/80 transition hover:bg-indigo-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2"
        >
          <AiLogoIcon className="h-4 w-4 text-amber-300" />
          <span>Job &amp; Editor AI</span>
        </button>
      )}

      {/* Slide-over Dual-Tab AI Drawer (dvh + overscroll-contain eliminates mobile Chrome/Firefox jitter) */}
      {open && (
        <aside
          role="dialog"
          aria-label="Ask AI Assistant"
          onPaste={handlePaste}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            if (e.dataTransfer.files?.length) {
              e.preventDefault();
              void handleAttachFile(e.dataTransfer.files);
            }
          }}
          className="fixed inset-x-2 bottom-2 z-50 flex h-[min(600px,82dvh)] max-h-[calc(100dvh-1rem)] flex-col overflow-hidden rounded-2xl border border-stone-300 bg-white shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[440px]"
        >
          {/* Header */}
          <div className="bg-indigo px-4 pt-3 pb-2.5 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15">
                  <AiLogoIcon className="h-4 w-4 text-amber-300" />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-bold">
                    {activeTab === "job" ? "Job AI Assistant" : "Editor AI"}
                  </p>
                  <p className="text-[11px] text-indigo-100">
                    {activeTab === "job"
                      ? `Real-Time Job & Exam Search${activeEndpoint ? " • Live Connected" : ""}`
                      : `Resize, Compress KB & 16:9 Sheet Control`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowSettings((v) => !v)}
                  aria-label="AI endpoint settings"
                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg px-2.5 py-1 text-[11px] font-semibold text-indigo-100 hover:bg-white/15"
                >
                  API
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI assistant"
                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg px-2 py-1 text-base font-bold text-white hover:bg-white/15"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Separate Tabs: Job AI Assistant vs Editor AI */}
            <div
              role="tablist"
              aria-label="AI Assistant Mode"
              className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-white/10 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "job"}
                onClick={() => setActiveTab("job")}
                className={`min-h-[44px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === "job"
                    ? "bg-white text-indigo-deep shadow-sm"
                    : "text-indigo-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                Job AI Assistant
                <span className="block text-[10px] font-normal opacity-80">
                  Real-Time Jobs &amp; Criteria
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "editor"}
                onClick={() => setActiveTab("editor")}
                className={`min-h-[44px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === "editor"
                    ? "bg-white text-indigo-deep shadow-sm"
                    : "text-indigo-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                Editor AI
                <span className="block text-[10px] font-normal opacity-80">
                  Resize, KB &amp; 16:9 Edits
                </span>
              </button>
            </div>
          </div>

          {/* Optional Proxy Endpoint Config */}
          {showSettings && (
            <div className="border-b border-stone-200 bg-canvas p-3 text-xs">
              <label htmlFor="ai-endpoint-input" className="block font-semibold text-ink">
                AI Endpoint URL (optional)
              </label>
              <p className="mt-0.5 text-[11px] text-inksoft">
                Set your AWS Lambda / API Gateway URL or local `http://127.0.0.1:3001/v1/ai`.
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
          <div
            className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-canvas/50 p-3.5 text-xs"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {activeMessages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[92%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-indigo text-white"
                      : "border border-stone-200 bg-white text-ink shadow-sm"
                  }`}
                >
                  {m.attachmentName && (
                    <div
                      className={`mb-1.5 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        m.role === "user"
                          ? "bg-white/20 text-white"
                          : "bg-indigo-soft text-indigo-deep"
                      }`}
                    >
                      <span>📄 {m.attachmentName}</span>
                    </div>
                  )}
                  <div>{m.content}</div>
                </div>

                {m.links && m.links.length > 0 && (
                  <div className="mt-1.5 flex max-w-[92%] flex-wrap gap-1.5">
                    {m.links.map((link, idx) => (
                      <a
                        key={idx}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo/30 bg-indigo-soft px-2.5 py-1 text-[11px] font-semibold text-indigo-deep hover:bg-indigo hover:text-white"
                      >
                        <span>↗ {link.title}</span>
                      </a>
                    ))}
                  </div>
                )}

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
                {activeTab === "job"
                  ? "Searching live job & exam updates..."
                  : "Applying live workspace edits..."}
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick prompts per tab */}
          <div
            className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-stone-200 bg-white px-3 py-2"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {activePrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loading}
                onClick={() => void sendPrompt(qp)}
                className="min-h-[34px] shrink-0 whitespace-nowrap rounded-full border border-stone-200 bg-canvas px-3 py-1 text-[11px] font-medium text-ink hover:border-indigo/50 hover:text-indigo disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Attached Screenshot / PDF Pill */}
          {(attachment || attaching) && (
            <div className="flex items-center justify-between gap-2 border-t border-indigo/20 bg-indigo-soft/70 px-3 py-2 text-xs">
              {attaching ? (
                <span className="font-medium text-indigo-deep">
                  Reading notification file...
                </span>
              ) : attachment ? (
                <>
                  <div className="flex min-w-0 items-center gap-2">
                    {attachment.dataUrl ? (
                      <img
                        src={attachment.dataUrl}
                        alt="Notification preview"
                        className="h-8 w-8 shrink-0 rounded border border-indigo/30 object-cover"
                      />
                    ) : (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-indigo text-[10px] font-bold text-white">
                        PDF
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-indigo-deep">
                        {attachment.fileName}
                      </p>
                      <p className="text-[10px] text-inksoft">
                        {attachment.extractedText
                          ? `${attachment.extractedText.length} chars extracted • Ready to apply rules`
                          : "Screenshot attached • Ready to analyze & configure"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove attachment"
                    onClick={() => setAttachment(null)}
                    className="shrink-0 rounded-md px-2 py-1 text-xs font-bold text-indigo-deep hover:bg-white/70"
                  >
                    ×
                  </button>
                </>
              ) : null}
            </div>
          )}

          {/* Input with + Upload Button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="flex items-center gap-2 border-t border-stone-200 bg-white p-3"
          >
            <input
              ref={fileUploadRef}
              type="file"
              accept="image/*,application/pdf,.pdf"
              aria-label="Notification file upload input"
              className="sr-only"
              onChange={(e) => {
                void handleAttachFile(e.target.files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={loading || attaching}
              onClick={() => fileUploadRef.current?.click()}
              aria-label="Upload job notification screenshot or PDF"
              title="Upload job notice screenshot or PDF (or paste Ctrl+V)"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-300 bg-canvas text-base font-bold text-indigo-deep hover:border-indigo hover:bg-indigo-soft disabled:opacity-50"
            >
              +
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                attachment
                  ? "Optional note (or press Send to analyze & apply rules)..."
                  : activeTab === "job"
                  ? "Ask jobs, or click + to upload notice PDF/screenshot..."
                  : "Command resize px, KB, crop, zoom, 16:9 sheet, download..."
              }
              aria-label="Ask AI Assistant prompt"
              className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
            />
            <button
              type="submit"
              disabled={loading || attaching || (!input.trim() && !attachment)}
              className="min-h-[36px] shrink-0 rounded-xl bg-indigo px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-deep disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
