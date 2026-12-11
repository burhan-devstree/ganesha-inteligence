"use client";

/**
 * Chart types for the console, on top of the ones in components/charts.
 * Rules (dataviz skill): one axis, thin marks, a 2px surface gap between fills,
 * text in text colours never in series colours, a legend for two or more series,
 * status shown with an icon and a word, and a hover read-out on every mark.
 */

import Link from "next/link";
import { motion } from "motion/react";
import { type ReactNode, useRef, useState } from "react";
import { axisLabel, niceScale } from "@/components/charts/format";
import { Icon } from "@/components/ui/Icon";
import { EASE_OUT } from "@/lib/motion";

/**
 * One colour per production line, in fixed order. Validated with the dataviz
 * checker (adjacent pairs, light surface): CVD worst ΔE 20.8, normal-vision 25.6.
 * Orange and pink sit under 3:1 on white, so line charts always carry a legend,
 * direct labels or a table view.
 */
export const LINE_COLOR: Record<number, string> = {
  1: "#027a3a",
  2: "#257de0",
  3: "#f47230",
  4: "#6a4ce2",
  5: "#ee7fac",
};

/** Sequential ramp for heatmaps: one hue, light to dark. t from 0 to 1. */
export function seq(t: number) {
  const k = Math.max(0, Math.min(1, t));
  return `color-mix(in oklab, #024d25 ${Math.round(8 + k * 92)}%, #eef6ea)`;
}

/* --------------------------------------------------------------- tooltip */

export function Tip({ x, y, children, flip }: { x: number | string; y: number | string; children: ReactNode; flip?: boolean }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-20 min-w-[9rem] rounded-[10px] bg-[var(--color-ink)] px-3 py-2 t-micro text-white shadow-[0_8px_24px_rgb(0_0_0/0.25)]"
      style={{ left: x, top: y, transform: `translate(${flip ? "calc(-100% - 12px)" : "12px"}, -50%)` }}
    >
      {children}
    </div>
  );
}

/* --------------------------------------------------------------- legend */

/** Legend whose entries switch a series on and off. */
export function LegendToggles({
  items,
  hidden,
  onToggle,
}: {
  items: { name: string; color: string; dashed?: boolean }[];
  hidden: Set<string>;
  onToggle: (name: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Show or hide series">
      {items.map((s) => {
        const off = hidden.has(s.name);
        return (
          <button
            key={s.name}
            type="button"
            aria-pressed={!off}
            onClick={() => onToggle(s.name)}
            className={
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 t-micro font-medium transition-opacity " +
              (off ? "border-line text-ink-3 opacity-60" : "border-line bg-card text-ink")
            }
          >
            <span
              className="h-2.5 w-2.5 rounded-[3px]"
              style={{ background: off ? "transparent" : s.color, outline: `1.5px solid ${s.color}` }}
            />
            {s.name}
          </button>
        );
      })}
    </div>
  );
}

export function useHidden(initial: string[] = []) {
  const [hidden, setHidden] = useState<Set<string>>(() => new Set(initial));
  const toggle = (name: string) =>
    setHidden((h) => {
      const n = new Set(h);
      if (n.has(name)) n.delete(name);
      else n.add(name);
      return n;
    });
  return [hidden, toggle] as const;
}

/* ----------------------------------------------------------------- donut */

export type Slice = { name: string; value: number; color: string };

export function Donut({
  parts,
  unit = "",
  format = (v: number) => axisLabel(v),
  centerLabel,
  size = 180,
  selected,
  onSelect,
}: {
  parts: Slice[];
  unit?: string;
  format?: (v: number) => string;
  /** shown in the middle under the total */
  centerLabel: string;
  size?: number;
  selected?: string | null;
  onSelect?: (name: string | null) => void;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const r = 42;
  const c = 2 * Math.PI * r;
  const gap = parts.length > 1 ? 1.2 : 0; // surface gap, in circumference units
  const starts = parts.reduce<number[]>((a, p, i) => [...a, i ? a[i - 1] + (parts[i - 1].value / total) * c : 0], []);
  const focus = hover ?? selected ?? null;
  const fp = parts.find((p) => p.name === focus);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={`${centerLabel}: ${parts.map((p) => `${p.name} ${format(p.value)}${unit}`).join(", ")}`}>
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-line-2)" strokeWidth="13" />
          {parts.map((p, i) => {
            const len = (p.value / total) * c;
            const dash = Math.max(0, len - gap);
            const off = -starts[i];
            const dim = focus && focus !== p.name;
            return (
              <motion.circle
                key={p.name}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke={p.color}
                strokeWidth={focus === p.name ? 15 : 13}
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={off}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: dim ? 0.3 : 1 }}
                animate={{ opacity: dim ? 0.3 : 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                onMouseEnter={() => setHover(p.name)}
                onMouseLeave={() => setHover(null)}
                onClick={onSelect ? () => onSelect(selected === p.name ? null : p.name) : undefined}
                className={onSelect ? "cursor-pointer" : ""}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-[family-name:var(--font-heading)] text-[1.35rem] leading-none font-bold text-ink t-num">
              {format(fp ? fp.value : total)}
              <span className="ml-0.5 text-[0.55em] font-medium text-ink-3">{unit}</span>
            </p>
            <p className="mt-1 max-w-[9ch] t-micro leading-tight text-ink-3">{fp ? fp.name : centerLabel}</p>
          </div>
        </div>
      </div>
      <ul className="min-w-[10rem] flex-1 space-y-1">
        {parts.map((p) => {
          const on = selected === p.name;
          const row = (
            <>
              <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: p.color }} />
              <span className="min-w-0 flex-1 text-left text-ink">{p.name}</span>
              <span className="text-ink t-num">
                {format(p.value)}
                {unit}
              </span>
              <span className="w-12 text-right text-ink-3 t-num">{((p.value / total) * 100).toFixed(1)}%</span>
            </>
          );
          return (
            <li key={p.name}>
              {onSelect ? (
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => onSelect(on ? null : p.name)}
                  onMouseEnter={() => setHover(p.name)}
                  onMouseLeave={() => setHover(null)}
                  className={"flex w-full items-center gap-2 rounded-[8px] px-2 py-1 t-small " + (on ? "bg-[var(--color-pet-soft)]" : "hover:bg-paper")}
                >
                  {row}
                </button>
              ) : (
                <span className="flex items-center gap-2 px-2 py-1 t-small">{row}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ----------------------------------------------------------------- gauge */

/** A half-circle meter with an optional target tick. */
export function Gauge({
  value,
  max = 100,
  target,
  unit = "%",
  label,
  format = (v: number) => v.toFixed(1),
  tone = "var(--color-pet)",
  targetWord = "target",
}: {
  value: number;
  max?: number;
  target?: number;
  unit?: string;
  label: string;
  format?: (v: number) => string;
  tone?: string;
  /** how the tick is named, e.g. "warning at" */
  targetWord?: string;
}) {
  const t = Math.max(0, Math.min(1, value / max));
  const arc = (from: number, to: number) => {
    const a0 = Math.PI * (1 - from);
    const a1 = Math.PI * (1 - to);
    const p = (a: number) => [50 + 40 * Math.cos(a), 50 - 40 * Math.sin(a)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    // a gauge never spans more than half a circle, so the small-arc flag is always 0
    return `M${x0} ${y0} A40 40 0 0 1 ${x1} ${y1}`;
  };
  const tt = target != null ? Math.max(0, Math.min(1, target / max)) : null;
  const ta = tt != null ? Math.PI * (1 - tt) : 0;
  return (
    <figure className="w-full max-w-[240px]" aria-label={`${label}: ${format(value)}${unit}${target != null ? `, ${targetWord} ${format(target)}${unit}` : ""}`}>
      <svg viewBox="0 0 100 58" className="w-full">
        <path d={arc(0, 0.9999)} fill="none" stroke="var(--color-line-2)" strokeWidth="9" strokeLinecap="round" />
        <motion.path
          d={arc(0, Math.max(0.001, t))}
          fill="none"
          stroke={tone}
          strokeWidth="9"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        />
        {tt != null ? (
          <line
            x1={50 + 33 * Math.cos(ta)}
            y1={50 - 33 * Math.sin(ta)}
            x2={50 + 47 * Math.cos(ta)}
            y2={50 - 47 * Math.sin(ta)}
            stroke="var(--color-ink)"
            strokeWidth="1.6"
          />
        ) : null}
      </svg>
      <figcaption className="-mt-[22%] text-center">
        <span className="block font-[family-name:var(--font-heading)] text-[1.6rem] leading-none font-bold text-ink t-num">
          {format(value)}
          <span className="ml-0.5 text-[0.5em] font-medium text-ink-3">{unit}</span>
        </span>
        <span className="mt-1 block t-micro text-ink-3">
          {label}
          {target != null ? `, ${targetWord} ${format(target)}${unit}` : ""}
        </span>
      </figcaption>
    </figure>
  );
}

/* --------------------------------------------------------------- heatmap */

export function Heatmap({
  rows,
  cols,
  values,
  format = (v: number) => axisLabel(v),
  unit = "",
  low,
  high,
  colEvery = 1,
  selected,
  onSelect,
  caption,
  invert = false,
}: {
  rows: string[];
  cols: string[];
  /** values[row][col] */
  values: number[][];
  format?: (v: number) => string;
  unit?: string;
  /** scale ends; default to the data's range */
  low?: number;
  high?: number;
  colEvery?: number;
  selected?: { r: number; c: number } | null;
  onSelect?: (cell: { r: number; c: number } | null) => void;
  caption: string;
  /** darker means worse instead of more */
  invert?: boolean;
}) {
  const flat = values.flat();
  const lo = low ?? Math.min(...flat);
  const hi = high ?? Math.max(...flat);
  const [hover, setHover] = useState<{ r: number; c: number; x: number; y: number; flip: boolean } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const tOf = (v: number) => {
    const t = (v - lo) / (hi - lo || 1);
    return invert ? 1 - t : t;
  };

  return (
    <div ref={box} className="relative min-w-0" onMouseLeave={() => setHover(null)}>
      <div className="overflow-x-auto scroll-thin">
        <table className="w-full border-separate border-spacing-[2px] t-micro" aria-label={caption}>
          <thead>
            <tr>
              <th />
              {cols.map((c, i) => (
                <th key={c} scope="col" className="px-0 pb-1 font-normal text-ink-3">
                  {i % colEvery === 0 ? c : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={r}>
                <th scope="row" className="pr-2 text-left font-medium whitespace-nowrap text-ink-2">
                  {r}
                </th>
                {cols.map((c, ci) => {
                  const v = values[ri][ci];
                  const sel = selected?.r === ri && selected?.c === ci;
                  return (
                    <td
                      key={c}
                      className="p-0"
                      onMouseEnter={(e) => {
                        const b = box.current!.getBoundingClientRect();
                        const t = (e.currentTarget as HTMLElement).getBoundingClientRect();
                        const x = t.left - b.left + t.width / 2;
                        setHover({ r: ri, c: ci, x, y: t.top - b.top + t.height / 2, flip: x > b.width * 0.6 });
                      }}
                    >
                      <button
                        type="button"
                        disabled={!onSelect}
                        aria-label={`${r}, ${c}: ${format(v)}${unit}`}
                        aria-pressed={onSelect ? sel : undefined}
                        onClick={() => onSelect?.(sel ? null : { r: ri, c: ci })}
                        className={"block h-7 w-full min-w-[14px] rounded-[3px] " + (sel ? "outline-2 outline-offset-1 outline-[var(--color-ink)]" : "") + (onSelect ? " cursor-pointer" : "")}
                        style={{ background: seq(tOf(v)) }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex items-center gap-2 t-micro text-ink-3">
        <span>
          {format(invert ? hi : lo)}
          {unit}
        </span>
        <span className="h-2 w-28 rounded-full" style={{ background: `linear-gradient(90deg, ${seq(0)}, ${seq(0.5)}, ${seq(1)})` }} />
        <span>
          {format(invert ? lo : hi)}
          {unit}
        </span>
        {invert ? <span>, darker is worse</span> : null}
      </div>
      {hover ? (
        <Tip x={hover.x} y={hover.y} flip={hover.flip}>
          <span className="block font-semibold">
            {rows[hover.r]}, {cols[hover.c]}
          </span>
          {format(values[hover.r][hover.c])}
          {unit}
        </Tip>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------- stacked columns */

export type StackSeries = { name: string; color: string; values: number[] };

export function StackedColumns({
  labels,
  series,
  unit = "",
  format = (v: number) => axisLabel(v),
  height = 220,
  target,
  selected,
  onSelect,
  tickEvery,
  caption,
}: {
  labels: string[];
  series: StackSeries[];
  unit?: string;
  format?: (v: number) => string;
  height?: number;
  /** a reference line, e.g. a daily plan */
  target?: { value: number; label: string };
  selected?: number | null;
  onSelect?: (i: number | null) => void;
  tickEvery?: number;
  caption: string;
}) {
  const [hidden, toggle] = useHidden();
  const live = series.filter((s) => !hidden.has(s.name));
  const totals = labels.map((_, i) => live.reduce((a, s) => a + s.values[i], 0));
  const scale = niceScale(Math.max(...totals, target?.value ?? 0) * 1.05, 4);
  const [hover, setHover] = useState<number | null>(null);
  const every = tickEvery ?? Math.max(1, Math.ceil(labels.length / 10));
  const focus = hover ?? selected ?? null;

  return (
    <figure aria-label={caption} className="min-w-0">
      {series.length > 1 ? (
        <div className="mb-3">
          <LegendToggles items={series} hidden={hidden} onToggle={toggle} />
        </div>
      ) : null}
      <div className="relative flex gap-2" style={{ height }}>
        <div className="flex w-9 shrink-0 flex-col-reverse justify-between pb-5 text-right t-micro text-ink-3">
          {scale.values.map((v) => (
            <span key={v} className="leading-none">
              {format(v)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="absolute inset-x-0 top-0 bottom-5">
            {scale.values.map((v) => (
              <span key={v} className="absolute inset-x-0 h-px bg-line-2" style={{ bottom: `${(v / scale.top) * 100}%` }} />
            ))}
            {target ? (
              <span className="absolute inset-x-0 z-[2] border-t-2 border-dashed border-ink-2" style={{ bottom: `${(target.value / scale.top) * 100}%` }}>
                <span className="absolute -top-5 right-0 rounded bg-card/90 px-1 t-micro text-ink-2">{target.label}</span>
              </span>
            ) : null}
            <div className="absolute inset-0 flex items-end gap-[2px]">
              {labels.map((l, i) => {
                const dim = focus != null && focus !== i;
                return (
                  <button
                    key={l + i}
                    type="button"
                    disabled={!onSelect}
                    aria-label={`${l}: ${live.map((s) => `${s.name} ${format(s.values[i])}${unit}`).join(", ")}`}
                    aria-pressed={onSelect ? selected === i : undefined}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    onClick={() => onSelect?.(selected === i ? null : i)}
                    className={"relative flex h-full min-w-0 flex-1 flex-col-reverse transition-opacity " + (dim ? "opacity-40" : "") + (onSelect ? " cursor-pointer" : " cursor-default")}
                  >
                    {live.map((s, si) => (
                      <motion.span
                        key={s.name}
                        className={"block w-full " + (si === live.length - 1 ? "rounded-t-[3px]" : "") + (si > 0 ? " border-b-2 border-card" : "")}
                        style={{ background: s.color }}
                        initial={{ height: 0 }}
                        whileInView={{ height: `${(s.values[i] / scale.top) * 100}%` }}
                        animate={{ height: `${(s.values[i] / scale.top) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, ease: EASE_OUT, delay: Math.min(i * 0.015, 0.4) }}
                      />
                    ))}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex gap-[2px] t-micro text-ink-3">
            {labels.map((l, i) => (
              <span key={l + i} className="min-w-0 flex-1 text-center whitespace-nowrap">
                {i % every === 0 ? l : ""}
              </span>
            ))}
          </div>
          {hover != null ? (
            <Tip x={`${((hover + 0.5) / labels.length) * 100}%`} y={40} flip={(hover + 0.5) / labels.length > 0.6}>
              <span className="block font-semibold">{labels[hover]}</span>
              {live.map((s) => (
                <span key={s.name} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-[2px]" style={{ background: s.color }} />
                    {s.name}
                  </span>
                  <span className="t-num">
                    {format(s.values[hover])}
                    {unit}
                  </span>
                </span>
              ))}
              {live.length > 1 ? (
                <span className="mt-1 flex justify-between gap-3 border-t border-white/20 pt-1 font-semibold">
                  <span>Total</span>
                  <span className="t-num">
                    {format(totals[hover])}
                    {unit}
                  </span>
                </span>
              ) : null}
            </Tip>
          ) : null}
        </div>
      </div>
    </figure>
  );
}

/* ---------------------------------------------------------------- bullet */

/** Actual against a target on one bar. Good when the actual reaches the target. */
export function Bullet({
  label,
  value,
  target,
  max,
  unit = "",
  format = (v: number) => axisLabel(v),
  note,
  higherIsBetter = true,
  judge = true,
}: {
  label: ReactNode;
  value: number;
  target: number;
  max?: number;
  unit?: string;
  format?: (v: number) => string;
  note?: ReactNode;
  higherIsBetter?: boolean;
  /** false: the target is a reference (e.g. capacity), not a pass mark; no warn colour or status */
  judge?: boolean;
}) {
  const top = max ?? Math.max(value, target) * 1.15;
  const ok = !judge || (higherIsBetter ? value >= target : value <= target);
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3 t-small">
        <span className="min-w-0 text-ink">{label}</span>
        <span className="shrink-0 text-ink t-num">
          <b>
            {format(value)}
            {unit}
          </b>
          <span className="text-ink-3">
            {" "}
            of {format(target)}
            {unit}
          </span>
        </span>
      </div>
      <div className="relative mt-1.5 h-3 rounded-[4px] bg-paper-2">
        <motion.span
          className="absolute inset-y-0 left-0 rounded-[4px]"
          style={{ background: ok ? "var(--color-pet)" : "var(--color-warn)" }}
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.min(100, (value / top) * 100)}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        />
        <span className="absolute -inset-y-1 w-[2px] bg-ink" style={{ left: `${(target / top) * 100}%` }} aria-hidden />
      </div>
      {judge ? (
        <p className={"mt-1 inline-flex items-center gap-1 t-micro font-semibold " + (ok ? "text-[var(--color-good-ink)]" : "text-[var(--color-warn-ink)]")}>
          <Icon name={ok ? "check" : "alert"} size={12} />
          {note ?? (ok ? "On target" : "Below target")}
        </p>
      ) : note ? (
        <p className="mt-1 t-micro text-ink-3">{note}</p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------- waterfall */

export type Step = { label: string; value: number; kind: "total" | "delta" };

/** From an opening figure, through additions and removals, to a closing one. */
export function Waterfall({
  steps,
  unit = "",
  format = (v: number) => axisLabel(v),
  height = 220,
  caption,
}: {
  steps: Step[];
  unit?: string;
  format?: (v: number) => string;
  height?: number;
  caption: string;
}) {
  const bars = steps.reduce<(Step & { from: number; to: number })[]>((out, s) => {
    const run = out.length ? out[out.length - 1].to : 0;
    return [...out, s.kind === "total" ? { ...s, from: 0, to: s.value } : { ...s, from: run, to: run + s.value }];
  }, []);
  const scale = niceScale(Math.max(...bars.map((b) => Math.max(b.from, b.to))) * 1.08, 4);
  const pct = (v: number) => (v / scale.top) * 100;
  return (
    <figure aria-label={caption} className="min-w-0">
      <div className="relative flex gap-2" style={{ height }}>
        <div className="flex w-10 shrink-0 flex-col-reverse justify-between pb-9 text-right t-micro text-ink-3">
          {scale.values.map((v) => (
            <span key={v} className="leading-none">
              {format(v)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="absolute inset-x-0 top-0 bottom-9">
            {scale.values.map((v) => (
              <span key={v} className="absolute inset-x-0 h-px bg-line-2" style={{ bottom: `${pct(v)}%` }} />
            ))}
            <div className="absolute inset-0 flex items-stretch gap-3">
              {bars.map((b, i) => {
                const lo = Math.min(b.from, b.to);
                const hi = Math.max(b.from, b.to);
                const color = b.kind === "total" ? "var(--color-ink-2)" : b.value >= 0 ? "var(--color-pet)" : "var(--color-flake)";
                return (
                  <div key={b.label} className="relative min-w-0 flex-1" title={`${b.label}: ${b.kind === "delta" && b.value > 0 ? "+" : ""}${format(b.value)}${unit}`}>
                    <motion.span
                      className="absolute inset-x-[8%] rounded-[3px]"
                      style={{ background: color, bottom: `${pct(lo)}%` }}
                      initial={{ height: 0 }}
                      whileInView={{ height: `${pct(hi) - pct(lo)}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, ease: EASE_OUT, delay: i * 0.12 }}
                    />
                    <span className="absolute inset-x-0 text-center t-micro font-semibold text-ink t-num" style={{ bottom: `calc(${pct(hi)}% + 4px)` }}>
                      {b.kind === "delta" && b.value > 0 ? "+" : ""}
                      {format(b.value)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex h-9 gap-3 t-micro leading-tight text-ink-2">
            {bars.map((b) => (
              <span key={b.label} className="min-w-0 flex-1 pt-1 text-center break-words hyphens-auto">
                {b.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 t-micro text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--color-ink-2)]" />
          Total
        </span>
        {bars.some((b) => b.kind === "delta" && b.value >= 0) ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--color-pet)]" />
            Added
          </span>
        ) : null}
        {bars.some((b) => b.kind === "delta" && b.value < 0) ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--color-flake)]" />
            Taken out
          </span>
        ) : null}
        {unit ? <span>All in {unit.trim()}</span> : null}
      </p>
    </figure>
  );
}

/* --------------------------------------------------------------- alarms */

export type Alarm = { tone: "ok" | "warn" | "bad"; title: ReactNode; detail?: ReactNode; time?: string; href?: string };

const ALARM = {
  ok: { icon: "check" as const, word: "OK", cls: "text-[var(--color-good-ink)] bg-[var(--color-good)]/12" },
  warn: { icon: "alert" as const, word: "Watch", cls: "text-[var(--color-warn-ink)] bg-[var(--color-warn)]/20" },
  bad: { icon: "alert" as const, word: "Act now", cls: "text-[var(--color-critical-ink)] bg-[var(--color-critical)]/12" },
};

/** A list of checks, each with a status word, like an alarm list. */
export function AlarmList({ items }: { items: Alarm[] }) {
  return (
    <ul className="divide-y divide-line-2">
      {items.map((a, i) => {
        const s = ALARM[a.tone];
        const inner = (
          <>
            <span className={"inline-flex w-[5.6rem] shrink-0 items-center gap-1 rounded-full px-2 py-0.5 t-micro font-semibold " + s.cls}>
              <Icon name={s.icon} size={12} />
              {s.word}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block t-small font-medium text-ink">{a.title}</span>
              {a.detail ? <span className="block t-micro text-ink-3">{a.detail}</span> : null}
            </span>
            {a.time ? <span className="shrink-0 t-micro text-ink-3 t-num">{a.time}</span> : null}
            {a.href ? <Icon name="chevronRight" size={14} className="shrink-0 text-ink-3" /> : null}
          </>
        );
        return (
          <li key={i}>
            {a.href ? (
              <Link href={a.href} className="flex items-center gap-3 py-2.5 no-underline hover:bg-paper">
                {inner}
              </Link>
            ) : (
              <span className="flex items-center gap-3 py-2.5">{inner}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
