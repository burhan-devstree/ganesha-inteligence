"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, useReducedMotion } from "motion/react";
import { num } from "@/components/charts";
import { Icon } from "@/components/ui/Icon";

/** A figure that counts to its new value when it changes. */
export function AnimatedNumber({ value, digits = 0, className = "" }: { value: number; digits?: number; className?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce) {
      from.current = value;
      const t = window.setTimeout(() => setShown(value), 0);
      return () => window.clearTimeout(t);
    }
    const controls = animate(from.current, value, {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(v),
      onComplete: () => {
        from.current = value;
      },
    });
    return () => {
      controls.stop();
      from.current = value;
    };
  }, [value, reduce]);
  return <span className={"t-num " + className}>{num(shown, digits)}</span>;
}

/** A short hint beside an interesting control. */
export function TryThis({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={"flex items-start gap-2 t-small text-ink-2 " + className}>
      <Icon name="hand" size={16} className="mt-0.5 shrink-0 text-[var(--color-pet)]" />
      <span>{children}</span>
    </p>
  );
}

/** Diagonal hatching for "already promised" and "short" parts of a bar. */
export const HATCH_GREY = "repeating-linear-gradient(135deg, #b7c8c0 0 6px, #dfe8e3 6px 12px)";
export const HATCH_RED = "repeating-linear-gradient(135deg, #dc3c3d 0 6px, #f6c9c9 6px 12px)";

/** A card that behaves as a button: picks a view, shows it is picked. */
export function PickCard({
  on,
  onPick,
  label,
  children,
  className = "",
}: {
  on: boolean;
  onPick: () => void;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={on}
      aria-label={label}
      onClick={onPick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick();
        }
      }}
      className={
        "cursor-pointer rounded-[20px] outline-none transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--color-pet)] " +
        (on ? "ring-2 ring-[var(--color-pet)] ring-offset-2 ring-offset-[var(--color-card)]" : "") +
        " " +
        className
      }
    >
      {children}
    </div>
  );
}

/** Up, down or new, as icon and word, never colour alone. */
export function Delta({ pct, isNew = false }: { pct: number; isNew?: boolean }) {
  if (isNew)
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fb] px-2.5 py-0.5 t-micro font-semibold text-[#1c5fa8]">
        <Icon name="plus" size={12} /> New this month
      </span>
    );
  const up = pct >= 0;
  return (
    <span
      className={
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 t-micro font-semibold " +
        (up ? "bg-[#e3f5e6] text-[var(--color-good-ink)]" : "bg-[#fdecec] text-critical-ink")
      }
    >
      <Icon name="arrowRight" size={12} className={up ? "-rotate-45" : "rotate-45"} />
      {up ? "Up" : "Down"} {num(Math.abs(pct), 0)}%
    </span>
  );
}
