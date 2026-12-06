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
  attachmentNames?: string[];
}

const JOB_QUICK_PROMPTS = [
  "Latest govt & IT jobs in India + apply links",
  "Upcoming SSC, Banking & Railway jobs & photo criteria",
  "Latest software / engineering jobs & eligibility",
  "UPSC & GATE upcoming notification + document rules",
];

const EDITOR_QUICK_PROMPTS = [
  "Maximize image to fill screen & enhance clarity",
  "Increase workspace size",
  "Decrease workspace size",
  "Minimize image on canvas",
  "Open 16:9 workspace & add photo + signature below",
  "Set SSC CGL photo 200x230 px 20-50 KB",
  "Load sample portrait, zoom 135%, rotate 90",
  "Download image",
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
  const {
    open,
    setOpen,
    activeTab,
    setActiveTab,
    stageUploadedFiles,
    getContextSnapshot,
    getVisualContext,
    executeActions,
  } = useAgentBridge();
  const [jobMessages, setJobMessages] = useState<UiMessage[]>([WELCOME_JOB]);
  const [editorMessages, setEditorMessages] = useState<UiMessage[]>([WELCOME_EDITOR]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [endpointDraft, setEndpointDraft] = useState("");
  const [activeEndpoint, setActiveEndpoint] = useState("");
  const [attachments, setAttachments] = useState<NotificationAttachment[]>([]);
  const [attaching, setAttaching] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileUploadRef = useRef<HTMLInputElement | null>(null);
  const lastTabImagesRef = useRef<Record<AiTabMode, NotificationAttachment[]>>({
    job: [],
    editor: [],
  });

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
    setAttaching(true);
    try {
      const incoming = Array.from(files).slice(0, 4);
      const prepared: NotificationAttachment[] = [];
      for (const file of incoming) {
        prepared.push(await prepareNotificationAttachment(file));
      }
      setAttachments((prev) => [...prev, ...prepared].slice(0, 4));
    } catch {
      appendMessage(activeTab, {
        id: `a-err-${Date.now()}`,
        role: "assistant",
        content:
          "Could not read one of the uploaded files. Please attach valid PNG/JPEG/WebP images or PDFs.",
      });
    } finally {
      setAttaching(false);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const dt = new DataTransfer();
    let count = 0;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        const blob = item.getAsFile();
        if (blob) {
          dt.items.add(
            new File([blob], `pasted-image-${count + 1}.png`, { type: blob.type })
          );
          count++;
        }
      }
    }
    if (count > 0) {
      e.preventDefault();
      void handleAttachFile(dt.files);
    }
  };

  const sendPrompt = async (promptText: string, explicitTab?: AiTabMode) => {
    const rawText = promptText.trim();
    const attached = attachments;
    if ((!rawText && attached.length === 0) || loading || attaching) return;

    const clean =
      rawText ||
      (attached.length > 1
        ? `Analyze these ${attached.length} uploaded images and apply the requested layout or edits.`
        : `Analyze ${attached[0]?.fileName ?? "this file"} and answer or apply edits.`);

    const tab = explicitTab ?? activeTab;
    const baseHistory = tab === "job" ? jobMessages : editorMessages;

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
      attachmentNames: attached.length > 0 ? attached.map((a) => a.fileName) : undefined,
    };
    const nextHistory = [...baseHistory, userMsg];
    if (tab === "job") setJobMessages(nextHistory);
    else setEditorMessages(nextHistory);

    setInput("");
    setAttachments([]);
    setLoading(true);

    try {
      const ctx = getContextSnapshot();
      const attachedImageItems = attached.filter((a) => a.kind === "image" && Boolean(a.dataUrl));
      if (attachedImageItems.length > 0) {
        lastTabImagesRef.current[tab] = attachedImageItems.slice(0, 3);
      }
      const canvasSnapshots = attached.length === 0 ? getVisualContext() : [];
      const visionAttachments =
        attached.length > 0
          ? attached
          : canvasSnapshots.length > 0
          ? canvasSnapshots
          : lastTabImagesRef.current[tab];

      const res = await askFormFitAgent({
        mode: tab,
        messages: nextHistory
          .filter((m) => !m.id.startsWith("welcome-"))
          .map((m) => ({ role: m.role, content: m.content })),
        context: ctx,
        attachments: attached,
        visionAttachments,
      });

      const uploadedImages = attached
        .map((a) => a.rawFile)
        .filter((f): f is File => Boolean(f && f.type.startsWith("image/")));

      let actionsToRun = [...res.actions];
      const hasSheetAct = actionsToRun.some((a) => a.type.startsWith("sheet_"));
      const hasAddUploaded = actionsToRun.some((a) => a.type === "sheet_add_uploaded");
      const hasAddSample = actionsToRun.some((a) => a.type === "sheet_add_sample");
      const hasLoadUploaded = actionsToRun.some((a) => a.type === "load_uploaded");
      const hasNavAct = actionsToRun.some((a) => a.type === "navigate");

      if (uploadedImages.length > 0) {
        stageUploadedFiles(uploadedImages);
        // Ensure freshly uploaded chat images land on the Sheet Workspace when sheet actions are emitted
        if (hasSheetAct && !hasAddUploaded && !hasAddSample) {
          actionsToRun = [
            ...actionsToRun.filter((a) => a.type === "navigate" || a.type === "sheet_export_settings"),
            { type: "sheet_add_uploaded", layout: "vertical_stack" },
            ...actionsToRun.filter(
              (a) =>
                a.type !== "navigate" &&
                a.type !== "sheet_export_settings"
            ),
          ];
        } else if (
          !hasSheetAct &&
          !hasNavAct &&
          !hasLoadUploaded &&
          !ctx.hasSourceImage &&
          !ctx.sheetWorkspace &&
          uploadedImages.length === 1 &&
          actionsToRun.some(
            (a) =>
              a.type === "apply_preset" ||
              a.type === "update_settings" ||
              a.type === "set_mode" ||
              a.type === "trigger_download"
          ) &&
          !/\b(notice|notification|admit card|rule|syllabus)\b/i.test(clean)
        ) {
          actionsToRun = [{ type: "load_uploaded" }, ...actionsToRun];
        }
      }

      const applied = executeActions(actionsToRun);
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
          className="fixed inset-x-2 bottom-2 z-50 flex h-[min(600px,82dvh)] max-h-[calc(100dvh-1rem)] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[440px]"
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
                    ? "bg-surface text-indigo-deep shadow-sm"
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
                    ? "bg-surface text-indigo-deep shadow-sm"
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
            <div className="border-b border-line bg-canvas p-3 text-xs">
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
                  className="flex-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink"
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
                      : "border border-line bg-surface text-ink shadow-sm"
                  }`}
                >
                  {m.attachmentNames && m.attachmentNames.length > 0 && (
                    <div className="mb-1.5 flex flex-wrap gap-1">
                      {m.attachmentNames.map((name, idx) => (
                        <span
                          key={idx}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                            m.role === "user"
                              ? "bg-white/20 text-white"
                              : "bg-indigo-soft text-indigo-deep"
                          }`}
                        >
                          <span>📎 {name}</span>
                        </span>
                      ))}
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
              <div className="inline-block rounded-xl border border-line bg-surface px-3 py-2 text-xs text-inksoft">
                {activeTab === "job"
                  ? "Searching live job & exam updates..."
                  : "Applying live workspace edits..."}
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick prompts per tab */}
          <div
            className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-line bg-surface px-3 py-2"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {activePrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loading}
                onClick={() => void sendPrompt(qp)}
                className="min-h-[34px] shrink-0 whitespace-nowrap rounded-full border border-line bg-canvas px-3 py-1 text-[11px] font-medium text-ink hover:border-indigo/50 hover:text-indigo disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Attached Images / PDFs Strip (supports multi-file upload) */}
          {(attachments.length > 0 || attaching) && (
            <div className="space-y-1.5 border-t border-indigo/20 bg-indigo-soft/70 px-3 py-2 text-xs">
              {attaching && (
                <p className="font-medium text-indigo-deep">Reading uploaded file(s)...</p>
              )}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex max-w-[200px] items-center gap-1.5 rounded-lg border border-indigo/30 bg-surface px-2 py-1"
                    >
                      {att.dataUrl ? (
                        <img
                          src={att.dataUrl}
                          alt={att.fileName}
                          className="h-6 w-6 shrink-0 rounded object-cover"
                        />
                      ) : (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-indigo text-[9px] font-bold text-white">
                          PDF
                        </span>
                      )}
                      <span className="truncate text-[11px] font-semibold text-indigo-deep">
                        {att.fileName}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${att.fileName}`}
                        onClick={() =>
                          setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                        }
                        className="shrink-0 rounded px-1 text-xs font-bold text-inksoft hover:bg-raised hover:text-ink"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Input with multi-file + Upload Button */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="flex items-center gap-2 border-t border-line bg-surface p-3"
          >
            <input
              ref={fileUploadRef}
              type="file"
              multiple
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
              aria-label="Upload images, screenshots, or PDFs"
              title="Upload one or more images / screenshots / PDFs (or paste Ctrl+V)"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-base font-bold text-indigo-deep hover:border-indigo hover:bg-indigo-soft disabled:opacity-50"
            >
              +
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                attachments.length > 0
                  ? "Ask anything about image(s), or command vertical/resize/download..."
                  : activeTab === "job"
                  ? "Ask jobs, or click + to upload any image / PDF..."
                  : "Command resize px, KB, vertical/16:9, below photo, download..."
              }
              aria-label="Ask AI Assistant prompt"
              className="flex-1 rounded-xl border border-line px-3 py-2 text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
            />
            <button
              type="submit"
              disabled={loading || attaching || (!input.trim() && attachments.length === 0)}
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
