"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import {
  describeAction,
  type AgentAction,
  type AgentContextSnapshot,
  type SheetContextSnapshot,
} from "@/lib/ai/actions";
import type { NotificationAttachment } from "@/lib/ai/notification-reader";
import { findPresetById, getDefaultSettingsForMode } from "@/lib/presets";
import { encodeShareParams } from "@/lib/share";

export interface EditorController {
  getContext: () => AgentContextSnapshot;
  getVisualAttachments?: () => NotificationAttachment[];
  applyActions: (actions: AgentAction[]) => void;
}

export interface SheetController {
  getSheetContext: () => SheetContextSnapshot;
  getVisualAttachments?: () => NotificationAttachment[];
  applySheetActions: (actions: AgentAction[]) => void;
}

const PENDING_SHEET_ACTIONS_KEY = "formfit_pending_sheet_actions";

export function consumePendingSheetActions(): AgentAction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(PENDING_SHEET_ACTIONS_KEY);
    if (!raw) return [];
    window.sessionStorage.removeItem(PENDING_SHEET_ACTIONS_KEY);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AgentAction[]) : [];
  } catch {
    return [];
  }
}

export type AiTabMode = "job" | "editor";

interface AgentBridgeValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  activeTab: AiTabMode;
  setActiveTab: (tab: AiTabMode) => void;
  registerEditor: (controller: EditorController | null) => void;
  registerSheet: (controller: SheetController | null) => void;
  stageUploadedFiles: (files: File[]) => void;
  consumeUploadedFiles: () => File[];
  getContextSnapshot: () => AgentContextSnapshot;
  getVisualContext: () => NotificationAttachment[];
  executeActions: (actions: AgentAction[]) => string[];
}

const AgentBridgeContext = createContext<AgentBridgeValue | null>(null);

export function AgentBridgeProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AiTabMode>("job");
  const controllerRef = useRef<EditorController | null>(null);
  const sheetControllerRef = useRef<SheetController | null>(null);
  const uploadedFilesRef = useRef<File[]>([]);

  const stageUploadedFiles = useCallback((files: File[]) => {
    uploadedFilesRef.current = files;
  }, []);

  const consumeUploadedFiles = useCallback(() => {
    const items = uploadedFilesRef.current;
    uploadedFilesRef.current = [];
    return items;
  }, []);

  const registerEditor = useCallback((controller: EditorController | null) => {
    controllerRef.current = controller;
  }, []);

  const registerSheet = useCallback((controller: SheetController | null) => {
    sheetControllerRef.current = controller;
  }, []);

  const getContextSnapshot = useCallback((): AgentContextSnapshot => {
    const base: AgentContextSnapshot = controllerRef.current
      ? controllerRef.current.getContext()
      : {
          route: pathname,
          hasSourceImage: false,
          settings: getDefaultSettingsForMode("photo"),
        };

    if (sheetControllerRef.current) {
      return {
        ...base,
        route: pathname,
        sheetWorkspace: sheetControllerRef.current.getSheetContext(),
      };
    }
    return base;
  }, [pathname]);

  const getVisualContext = useCallback((): NotificationAttachment[] => {
    if (sheetControllerRef.current?.getVisualAttachments) {
      return sheetControllerRef.current.getVisualAttachments();
    }
    if (controllerRef.current?.getVisualAttachments) {
      return controllerRef.current.getVisualAttachments();
    }
    return [];
  }, []);

  const executeActions = useCallback(
    (actions: AgentAction[]): string[] => {
      if (actions.length === 0) return [];
      const labels = actions.map(describeAction);

      const sheetActions = actions.filter((a) => a.type.startsWith("sheet_"));
      const navAction = actions.find(
        (a): a is Extract<AgentAction, { type: "navigate" }> => a.type === "navigate"
      );

      // Handle 16:9 sheet workspace actions
      if (sheetActions.length > 0) {
        if (sheetControllerRef.current && (!navAction || navAction.path === "/sheet-workspace/")) {
          sheetControllerRef.current.applySheetActions(sheetActions);
          if (!navAction || navAction.path === "/sheet-workspace/") {
            return labels;
          }
        } else {
          try {
            window.sessionStorage.setItem(
              PENDING_SHEET_ACTIONS_KEY,
              JSON.stringify(sheetActions)
            );
          } catch {
            // Ignore storage errors
          }
          router.push(navAction?.path || "/sheet-workspace/");
          return labels;
        }
      }

      if (controllerRef.current && !navAction) {
        controllerRef.current.applyActions(actions);
        return labels;
      }

      let targetSettings = getDefaultSettingsForMode("photo");
      let hasSettingsEdit = false;

      for (const action of actions) {
        if (action.type === "set_mode") {
          targetSettings = getDefaultSettingsForMode(action.mode);
          hasSettingsEdit = true;
        } else if (action.type === "apply_preset") {
          const p = findPresetById(action.presetId);
          if (p) {
            targetSettings = getDefaultSettingsForMode(p.mode, p.id);
            hasSettingsEdit = true;
          }
        } else if (action.type === "update_settings") {
          targetSettings = { ...targetSettings, ...action.patch };
          hasSettingsEdit = true;
        }
      }

      if (navAction) {
        const dest = hasSettingsEdit
          ? `${navAction.path}?${encodeShareParams(targetSettings)}`
          : navAction.path;
        router.push(dest);
        return labels;
      }

      if (hasSettingsEdit) {
        router.push(`/?${encodeShareParams(targetSettings)}`);
      } else if (controllerRef.current) {
        controllerRef.current.applyActions(actions);
      }

      return labels;
    },
    [router]
  );

  return (
    <AgentBridgeContext.Provider
      value={{
        open,
        setOpen,
        activeTab,
        setActiveTab,
        registerEditor,
        registerSheet,
        stageUploadedFiles,
        consumeUploadedFiles,
        getContextSnapshot,
        getVisualContext,
        executeActions,
      }}
    >
      {children}
    </AgentBridgeContext.Provider>
  );
}

export function useAgentBridge(): AgentBridgeValue {
  const ctx = useContext(AgentBridgeContext);
  if (!ctx) {
    throw new Error("useAgentBridge must be used within AgentBridgeProvider");
  }
  return ctx;
}
