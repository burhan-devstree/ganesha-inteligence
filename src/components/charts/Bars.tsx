"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_OUT } from "@/lib/motion";
import { axisLabel } from "./format";

/* ---------- BarList: ranked horizontal bars, every value printed once ---------- */

export type BarDatum = {
  label: string;
  value: number;
  /** a second, quieter figure beside the value, e.g. a share */
  sub?: string;
  color?: string;
  /** a mark on the track, e.g. a contracted quantity behind a lifted one */
  ref?: number;
  tag?: ReactNode;
};

export function BarList({
  data,
  unit = "",
  format = axisLabel,
  color = "var(--color-pet)",
  max,
  labelWidth = "9.5em",
  ariaLabel,
  refName,
  selected,
  onSelect,
}: {
  data: BarDatum[];
  unit?: string;
  format?: (v: number) => string;
  color?: string;
  max?: number;
  labelWidth?: string;
  ariaLabel: string;
  refName?: string;
  /** label of the row picked; others dim */
  selected?: string | null;
  /** makes each row a button */
  onSelect?: (label: string) => void;
}) {
  const top = max ?? Math.max(...data.map((d) => Math.max(d.value, d.ref ?? 0)));
  return (
    <div role="table" aria-label={ariaLabel} className="w-full">
      {data.map((d, i) => (
        <div
          role="row"
          key={d.label}
          tabIndex={onSelect ? 0 : undefined}
          aria-selected={onSelect ? selected === d.label : undefined}
          onClick={onSelect ? () => onSelect(d.label) : undefined}
          onKeyDown={
            onSelect
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(d.label);
                  }
                }
              : undefined
          }
          className={
            "group/row grid items-center gap-x-3 rounded-md px-1 py-[5px] transition-[background-color,opacity] duration-300 hover:bg-[color-mix(in_oklab,var(--fg)_5%,transparent)] " +
            (onSelect ? "cursor-pointer " : "") +
            (selected && selected !== d.label ? "opacity-40 " : "") +
            (selected === d.label ? "bg-[color-mix(in_oklab,var(--fg)_7%,transparent)]" : "")
          }
          style={{ gridTemplateColumns: `${labelWidth} minmax(0,1fr) auto` }}
        >
          <span role="cell" className="flex min-w-0 items-center gap-1.5 t-small text-[var(--fg)]">
            <span className="min-w-0 break-words">{d.label}</span>
            {d.tag}
          </span>
          <span role="cell" className="relative block h-3">
            <span className="absolute inset-y-[5px] inset-x-0 rounded-full bg-[color-mix(in_oklab,var(--fg)_8%,transparent)]" />
            {d.ref !== undefined ? (
              <span
                className="absolute inset-y-[3px] left-0 rounded-r-[3px] bg-[color-mix(in_oklab,var(--fg)_20%,transparent)]"
                style={{ width: `${(d.ref / top) * 100}%` }}
                title={refName ? `${refName} ${format(d.ref)}${unit ? ` ${unit}` : ""}` : undefined}
              />
            ) : null}
            <motion.span
              className="absolute inset-y-0 left-0 rounded-r-[4px]"
              style={{
                width: `${(d.value / top) * 100}%`,
                background: d.color ?? color,
                transformOrigin: "left",
              }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: Math.min(i * 0.04, 0.3) }}
            />
          </span>
          <span role="cell" className="text-right t-small t-num whitespace-nowrap text-[var(--fg)]">
            {format(d.value)}
            {unit ? <span className="text-[var(--fg-3)]"> {unit}</span> : null}
            {d.sub ? <span className="block text-[var(--fg-3)] sm:ml-2 sm:inline">{d.sub}</span> : null}
          </span>
        </div>
      ))}
      {refName ? (
        <p className="mt-2 flex items-center gap-4 t-micro text-[var(--fg-2)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-3.5 rounded-[2px]" style={{ background: color }} />
            Actual
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-3.5 rounded-[2px] bg-[color-mix(in_oklab,var(--fg)_20%,transparent)]" />
            {refName}
          </span>
        </p>
      ) : null}
    </div>
  );
}

/* ---------- SegmentedBar: one whole split into named parts ---------- */

export type Part = { name: string; value: number; color: string; /** ink for a label printed inside the fill */ ink?: string };

export function SegmentedBar({
  parts,
  format = axisLabel,
  unit = "",
  tall = true,
  ariaLabel,
  legend = true,
}: {
  parts: Part[];
  format?: (v: number) => string;
  unit?: string;
  tall?: boolean;
  ariaLabel: string;
  legend?: boolean;
}) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const summary = parts
    .map((p) => `${p.name} ${format(p.value)}${unit ? ` ${unit}` : ""} (${Math.round((p.value / total) * 100)}%)`)
    .join(", ");
  return (
    <figure className="w-full">
      <div
        role="img"
        aria-label={`${ariaLabel}: ${summary}`}
        className={"flex w-full gap-0.5 " + (tall ? "h-7" : "h-2")}
      >
        {parts.map((p, i) => {
          const share = (p.value / total) * 100;
          if (share <= 0) return null;
          return (
            <motion.div
              key={p.name}
              title={`${p.name}: ${format(p.value)}${unit ? ` ${unit}` : ""} (${share.toFixed(1)}%)`}
              className={
                "relative min-w-0 overflow-visible " + (tall ? "rounded-[4px]" : "rounded-full")
              }
              style={{ width: `${share}%`, background: p.color, transformOrigin: "left" }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: i * 0.06 }}
            >
              {tall && share >= 11 ? (
                <span
                  className="absolute inset-y-0 left-2 flex items-center text-[0.78rem] font-semibold t-num"
                  style={{ color: p.ink ?? "#ffffff" }}
                >
                  {Math.round(share)}%
                </span>
              ) : null}
            </motion.div>
          );
        })}
      </div>
      {legend ? (
        <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 t-micro text-[var(--fg-2)]">
          {parts.map((p) => (
            <span key={p.name} className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[2px]" style={{ background: p.color }} />
              {p.name}
              <span className="t-num text-[var(--fg)]">
                {format(p.value)}
                {unit ? ` ${unit}` : ""}
              </span>
            </span>
          ))}
        </figcaption>
      ) : null}
    </figure>
  );
}

/* ---------- Meter: a single ratio against its limit ---------- */

export function Meter({
  value,
  max = 100,
  color = "var(--color-pet)",
  label,
  className = "",
}: {
  value: number;
  max?: number;
  color?: string;
  /** read by assistive tech, e.g. "Line 3 utilisation 91%" */
  label: string;
  className?: string;
}) {
  const share = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={`relative h-2 w-full overflow-hidden rounded-full ${className}`}
      style={{ background: `color-mix(in oklab, ${color} 20%, var(--surface))` }}
    >
      <motion.span
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ width: `${share}%`, background: color, transformOrigin: "left" }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-30px" }}
        transition={{ duration: 0.7, ease: EASE_OUT }}
      />
    </div>
  );
}

/* ---------- Sparkline: a trend with no axis, beside a figure ---------- */

export function Sparkline({
  values,
  color = "var(--fg-3)",
  width = 96,
  height = 28,
  label,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
  label: string;
}) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const pts = values.map((v, i) => {
    const px = (i / (values.length - 1)) * (width - 8) + 4;
    const py = height - 4 - ((v - lo) / span) * (height - 8);
    return [px, py] as const;
  });
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  const [ex, ey] = pts[pts.length - 1];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <path d={d} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={ex} cy={ey} r={3} fill="var(--accent-fill)" stroke="var(--surface)" strokeWidth={1.5} />
    </svg>
  );
}
