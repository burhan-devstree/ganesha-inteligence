"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { axisLabel, niceScale } from "./format";

export type ColumnDatum = {
  label: string;
  value: number;
  /** a per-column reference, e.g. installed capacity, drawn as a tick over the column */
  ref?: number;
  /** extra tooltip line */
  note?: string;
  /** colour of this column; defaults to the chart colour */
  color?: string;
  /** a column that is not the subject, e.g. a comparison period */
  muted?: boolean;
};

/**
 * Columns from one baseline. Marks are thin (24px cap), square at the baseline,
 * 4px at the data end. Hover or focus a column for its exact values.
 */
export function ColumnChart({
  data,
  height = 200,
  unit = "",
  format = axisLabel,
  color = "var(--color-pet)",
  refName,
  target,
  showValues = true,
  ariaLabel,
  max,
  selected,
  onSelect,
}: {
  data: ColumnDatum[];
  height?: number;
  unit?: string;
  format?: (v: number) => string;
  color?: string;
  /** names the per-column reference tick in the legend and tooltip */
  refName?: string;
  /** one reference line across the plot */
  target?: { value: number; label: string };
  showValues?: boolean;
  ariaLabel: string;
  max?: number;
  /** index of the column picked; others dim */
  selected?: number | null;
  /** makes each column a button */
  onSelect?: (i: number) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const peak = Math.max(
    max ?? 0,
    target?.value ?? 0,
    ...data.map((d) => Math.max(d.value, d.ref ?? 0)),
  );
  const scale = niceScale(peak * 1.05, 4);
  const y = (v: number) => (v / scale.top) * 100;

  return (
    <figure className="w-full" aria-label={ariaLabel}>
      <div className="flex gap-2">
        {/* y axis */}
        <div
          className="relative shrink-0 t-micro t-num text-[var(--fg-3)]"
          style={{ height, width: "2.6em" }}
          aria-hidden
        >
          {scale.values.map((v) => (
            <span
              key={v}
              className="absolute right-0 -translate-y-1/2 leading-none"
              style={{ bottom: `calc(${y(v)}% - 0.5em)` }}
            >
              {format(v)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1" style={{ height }}>
          {/* grid */}
          {scale.values.map((v) => (
            <div
              key={v}
              aria-hidden
              className="absolute inset-x-0 border-t border-[var(--rule)]"
              style={{ bottom: `${y(v)}%`, opacity: v === 0 ? 1 : 0.55 }}
            />
          ))}

          {target ? (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 z-[1] border-t-[1.5px] border-dashed border-[var(--fg-3)]"
              style={{ bottom: `${y(target.value)}%` }}
            >
              <span className="absolute right-0 bottom-1 rounded bg-[var(--surface)] px-1 t-micro t-num text-[var(--fg-2)]">
                {target.label} {format(target.value)}
                {unit ? ` ${unit}` : ""}
              </span>
            </div>
          ) : null}

          {/* columns */}
          <div className="absolute inset-0 flex items-end">
            {data.map((d, i) => {
              const active = hover === i;
              const dim = selected !== undefined && selected !== null && selected !== i;
              return (
                <div
                  key={d.label}
                  className={
                    "group/col relative flex h-full min-w-0 flex-1 items-end justify-center outline-none transition-opacity duration-300 " +
                    (onSelect ? "cursor-pointer " : "") +
                    (dim ? "opacity-35" : "")
                  }
                  tabIndex={0}
                  role={onSelect ? "button" : "img"}
                  aria-pressed={onSelect ? selected === i : undefined}
                  onClick={onSelect ? () => onSelect(i) : undefined}
                  onKeyDown={
                    onSelect
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onSelect(i);
                          }
                        }
                      : undefined
                  }
                  aria-label={`${d.label}: ${format(d.value)}${unit ? ` ${unit}` : ""}${
                    d.ref !== undefined && refName ? `, ${refName} ${format(d.ref)}` : ""
                  }`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                >
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute inset-x-0.5 inset-y-0 rounded-md bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]"
                    />
                  ) : null}
                  <div
                    className="relative flex h-full w-[min(24px,56%)] items-end"
                    style={{ minWidth: 6 }}
                  >
                    <motion.div
                      className="relative w-full rounded-t-[4px]"
                      style={{
                        height: `${y(d.value)}%`,
                        background: d.color ?? color,
                        opacity: d.muted ? 0.38 : 1,
                        transformOrigin: "bottom",
                      }}
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.7, ease: EASE_OUT, delay: Math.min(i * 0.035, 0.35) }}
                    >
                      {showValues ? (
                        <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 t-micro t-num whitespace-nowrap text-[var(--fg)]">
                          {format(d.value)}
                        </span>
                      ) : null}
                    </motion.div>
                    {d.ref !== undefined ? (
                      <span
                        aria-hidden
                        className="absolute -inset-x-1.5 h-0.5 rounded-full bg-[var(--fg-2)]"
                        style={{ bottom: `calc(${y(d.ref)}% - 1px)` }}
                      />
                    ) : null}
                  </div>

                  {active ? (
                    <div
                      role="tooltip"
                      className={
                        "pointer-events-none absolute bottom-[calc(100%+6px)] z-10 w-max max-w-[220px] rounded-lg bg-[var(--fg)] px-2.5 py-1.5 text-left text-[0.78rem] leading-snug text-[var(--bg)] shadow-[var(--shadow-lift)] " +
                        (i < data.length / 2 ? "left-0" : "right-0")
                      }
                    >
                      <p className="font-semibold">{d.label}</p>
                      <p className="t-num">
                        {format(d.value)}
                        {unit ? ` ${unit}` : ""}
                      </p>
                      {d.ref !== undefined && refName ? (
                        <p className="t-num opacity-80">
                          {refName} {format(d.ref)}
                          {unit ? ` ${unit}` : ""}
                        </p>
                      ) : null}
                      {d.note ? <p className="opacity-80">{d.note}</p> : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* x labels */}
      <div className="mt-1.5 flex gap-2" aria-hidden>
        <div style={{ width: "2.6em" }} className="shrink-0" />
        <div className="flex min-w-0 flex-1">
          {data.map((d, i) => {
            // month-long charts: label every nth column so labels never collide
            const every = data.length > 12 ? Math.ceil(data.length / 10) : 1;
            const show = i % every === 0 || i === data.length - 1;
            return (
              <span
                key={d.label}
                className={"min-w-0 flex-1 px-0.5 text-center t-micro leading-tight text-[var(--fg-3)] " + (every > 1 ? "overflow-visible whitespace-nowrap" : "break-words")}
              >
                {show ? d.label : ""}
              </span>
            );
          })}
        </div>
      </div>

      {refName ? (
        <figcaption className="mt-2 flex items-center gap-4 t-micro text-[var(--fg-2)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: color }} />
            Actual
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3.5 rounded-full bg-[var(--fg-2)]" />
            {refName}
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}
