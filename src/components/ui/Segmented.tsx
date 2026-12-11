"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";

/** A small set of exclusive choices. The thumb slides to the choice. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  className = "",
  audit = false,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  /** names the group for assistive tech */
  label: string;
  size?: "sm" | "md";
  className?: string;
  /** mark each choice for the requirement audit, which presses every one */
  audit?: boolean;
}) {
  const id = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={
        "inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[10px] border border-[var(--rule)] p-0.5 scroll-thin " +
        className
      }
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-audit-tab={audit ? "" : undefined}
            onClick={() => onChange(o.value)}
            className={
              "relative shrink-0 rounded-lg font-medium whitespace-nowrap transition-colors duration-200 " +
              (size === "sm" ? "px-2.5 py-1 text-[0.8rem] " : "px-3.5 py-1.5 text-[0.9rem] ") +
              (active ? "text-[var(--on-accent)]" : "text-[var(--fg-2)] hover:text-[var(--fg)]")
            }
          >
            {active ? (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-lg bg-[var(--accent)]"
                transition={{ duration: 0.35, ease: EASE_OUT }}
              />
            ) : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
