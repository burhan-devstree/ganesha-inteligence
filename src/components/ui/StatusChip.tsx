import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export type Status = "good" | "warn" | "serious" | "critical" | "neutral" | "info";

const STYLE: Record<Status, { icon: IconName; light: string; dark: string }> = {
  good: {
    icon: "check",
    light: "bg-[#e3f5e6] text-[var(--color-good-ink)]",
    dark: "bg-[rgb(10_172_35/0.18)] text-[#7fe08d]",
  },
  warn: {
    icon: "clock",
    light: "bg-[#fff1cf] text-[var(--color-warn-ink)]",
    dark: "bg-[rgb(251_179_21/0.16)] text-[#fbc75a]",
  },
  serious: {
    icon: "alert",
    light: "bg-[#fde6da] text-[#8f3d12]",
    dark: "bg-[rgb(241_138_89/0.18)] text-[#f5a882]",
  },
  critical: {
    icon: "alert",
    light: "bg-[#fbe0e0] text-[var(--color-critical-ink)]",
    dark: "bg-[rgb(220_60_61/0.22)] text-[#f39a9a]",
  },
  neutral: {
    icon: "dot",
    light: "bg-[var(--color-paper-2)] text-[var(--color-ink-2)]",
    dark: "bg-[rgb(255_255_255/0.08)] text-[#a9c0b4]",
  },
  info: {
    icon: "info",
    light: "bg-[var(--color-water-soft)] text-[#114a8f]",
    dark: "bg-[rgb(51_140_237/0.18)] text-[#8fc1f7]",
  },
};

/** A state is never colour alone: an icon and a word travel with it. */
export function StatusChip({
  status,
  children,
  icon,
  onDark = false,
  className = "",
}: {
  status: Status;
  children: ReactNode;
  icon?: IconName;
  onDark?: boolean;
  className?: string;
}) {
  const s = STYLE[status];
  return (
    <span
      className={
        "inline-flex items-center gap-1 rounded-full py-[3px] pr-2.5 pl-1.5 text-[0.76rem] leading-tight font-semibold whitespace-nowrap " +
        (onDark ? s.dark : s.light) +
        " " +
        className
      }
    >
      <Icon name={icon ?? s.icon} size={12} strokeWidth={2.4} />
      {children}
    </span>
  );
}
