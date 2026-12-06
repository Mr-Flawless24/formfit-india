"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import {
  describeAction,
  type AgentAction,
  type AgentContextSnapshot,
} from "@/lib/ai/actions";
import { findPresetById, getDefaultSettingsForMode } from "@/lib/presets";
import { encodeShareParams } from "@/lib/share";

export interface EditorController {
  getContext: () => AgentContextSnapshot;
  applyActions: (actions: AgentAction[]) => void;
}

interface AgentBridgeValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  registerEditor: (controller: EditorController | null) => void;
  getContextSnapshot: () => AgentContextSnapshot;
  executeActions: (actions: AgentAction[]) => string[];
}

const AgentBridgeContext = createContext<AgentBridgeValue | null>(null);

export function AgentBridgeProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const controllerRef = useRef<EditorController | null>(null);

  const registerEditor = useCallback((controller: EditorController | null) => {
    controllerRef.current = controller;
  }, []);

  const getContextSnapshot = useCallback((): AgentContextSnapshot => {
    if (controllerRef.current) {
      return controllerRef.current.getContext();
    }
    return {
      route: pathname,
      hasSourceImage: false,
      settings: getDefaultSettingsForMode("photo"),
    };
  }, [pathname]);

  const executeActions = useCallback(
    (actions: AgentAction[]): string[] => {
      if (actions.length === 0) return [];
      const labels = actions.map(describeAction);

      const navAction = actions.find(
        (a): a is Extract<AgentAction, { type: "navigate" }> => a.type === "navigate"
      );

      if (controllerRef.current && !navAction) {
        controllerRef.current.applyActions(actions);
        return labels;
      }

      // Compute settings if user issued editor commands from a non-editor route (e.g. /exams/)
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
      value={{ open, setOpen, registerEditor, getContextSnapshot, executeActions }}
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
