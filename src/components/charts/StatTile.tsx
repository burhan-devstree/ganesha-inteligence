import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

export type Delta = {
  /** signed and with its unit, e.g. "+3.2%" */
  text: string;
  dir: "up" | "down" | "flat";
  /** whether this direction is good news for this measure */
  good: boolean;
  /** the named period it compares with, e.g. "vs day before" */
  vs: string;
};

/**
 * A figure with its label, an optional change against a named period, and an
 * optional small trend. Tiles sit in ruled grids, not in separate cards.
 */
export function StatTile({
  label,
  value,
  unit,
  delta,
  hint,
  children,
  hero = false,
  className = "",
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  delta?: Delta;
  /** one quiet line under the figure */
  hint?: ReactNode;
  /** e.g. a Sparkline or a Meter */
  children?: ReactNode;
  /** the one figure a view leads with */
  hero?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <p className="t-small text-[var(--fg-2)]">{label}</p>
      <p
        className={
          "flex flex-wrap items-baseline gap-x-1.5 font-semibold text-[var(--fg)] " +
          (hero ? "text-[clamp(2.4rem,3.4vw,3.4rem)] leading-none tracking-[-0.02em]" : "text-[1.7rem] leading-none tracking-[-0.015em]")
        }
      >
        <span>{value}</span>
        {unit ? (
          <span className={(hero ? "text-[1.1rem]" : "text-[0.95rem]") + " font-medium text-[var(--fg-3)] tracking-normal"}>
            {unit}
          </span>
        ) : null}
      </p>
      {delta ? (
        <p className="flex flex-wrap items-center gap-x-1.5 t-micro">
          <span
            className={
              "inline-flex items-center gap-0.5 font-semibold t-num " +
              (delta.dir === "flat"
                ? "text-[var(--fg-2)]"
                : delta.good
                  ? "text-[var(--color-good-ink)]"
                  : "text-[var(--color-critical-ink)]")
            }
          >
            {delta.dir !== "flat" ? (
              <Icon
                name="arrowUpRight"
                size={12}
                strokeWidth={2.4}
                className={delta.dir === "down" ? "rotate-90" : undefined}
                title={delta.dir === "up" ? "up" : "down"}
              />
            ) : null}
            {delta.text}
          </span>
          <span className="text-[var(--fg-3)]">{delta.vs}</span>
        </p>
      ) : null}
      {hint ? <p className="t-micro text-[var(--fg-3)]">{hint}</p> : null}
      {children ? <div className="mt-1">{children}</div> : null}
    </div>
  );
}
