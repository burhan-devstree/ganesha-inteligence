"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { DashId, RoleId } from "@/content/roles";

type Demo = {
  /** who is looking at the product frames */
  role: RoleId;
  setRole: (r: RoleId) => void;
  /** which Phase 1 dashboard is open */
  dash: DashId;
  setDash: (d: DashId) => void;
  /** a brief point being pointed at from a "covers" list, e.g. "3.1:4" */
  focusPoint: string | null;
  setFocusPoint: (id: string | null) => void;
};

const DemoContext = createContext<Demo | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<RoleId>("leadership");
  const [dash, setDash] = useState<DashId>("executive");
  const [focusPoint, setFocusPoint] = useState<string | null>(null);

  const value = useMemo(
    () => ({ role, setRole, dash, setDash, focusPoint, setFocusPoint }),
    [role, dash, focusPoint],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): Demo {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
