"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, useReducedMotion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";

/** A number that glides to its new value when it changes. Jumps with reduced motion. */
export function AnimNum({ value, format }: { value: number; format: (v: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce) {
      from.current = value;
      return;
    }
    const c = animate(from.current, value, {
      duration: 0.65,
      ease: EASE_OUT,
      onUpdate: (v) => setShown(v),
    });
    from.current = value;
    return () => c.stop();
  }, [value, reduce]);
  return <span className="t-num">{format(reduce ? value : shown)}</span>;
}

/** A short "try this" prompt beside a control. */
export function Hint({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={"inline-flex items-center gap-1.5 t-small text-ink-3 " + className}>
      <Icon name="hand" size={15} className="shrink-0 text-[var(--color-pet)]" />
      <span>
        <span className="font-semibold text-ink-2">Try this:</span> {children}
      </span>
    </p>
  );
}

/** Up, down or level, always as icon plus words. */
export function Delta({ diff, unit, digits = 1, upIsGood = true }: { diff: number; unit: string; digits?: number; upIsGood?: boolean }) {
  const r = Math.round(diff * 10 ** digits) / 10 ** digits;
  if (r === 0)
    return (
      <span className="inline-flex items-center gap-1 t-small text-ink-3">
        <Icon name="dot" size={12} /> Level
      </span>
    );
  const up = r > 0;
  const good = up === upIsGood;
  return (
    <span className={"inline-flex items-center gap-1 t-small font-semibold " + (good ? "text-[var(--color-pet)]" : "text-warn-ink")}>
      <Icon name="arrowDown" size={13} className={up ? "rotate-180" : ""} />
      {up ? "Up" : "Down"} {Math.abs(r).toFixed(digits)}
      {unit}
    </span>
  );
}

/** A card that is also a button: picks what the rest of the screen shows. */
export function PickCard({
  label,
  value,
  unit,
  sub,
  pressed,
  onClick,
  big = false,
  covers,
  className = "",
  children,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  sub?: ReactNode;
  pressed: boolean;
  onClick: () => void;
  big?: boolean;
  covers?: string[];
  className?: string;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      data-covers={covers?.length ? covers.join(" ") : undefined}
      className={
        "group/pc relative block w-full rounded-[18px] border p-5 text-left transition-[border-color,box-shadow,background-color] duration-200 " +
        (pressed
          ? "border-ink bg-card shadow-[0_14px_30px_-20px_rgb(8_26_23/0.55)] "
          : "border-line-2 bg-card hover:border-ink-3 hover:shadow-[0_12px_28px_-22px_rgb(8_26_23/0.45)] ") +
        className
      }
    >
      <span className="flex items-start justify-between gap-3">
        <span className="t-small text-ink-2">{label}</span>
        <span
          className={
            "grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors " +
            (pressed ? "border-[var(--color-pet)] bg-[var(--color-pet)] text-white" : "border-line text-transparent group-hover/pc:border-ink-3")
          }
          aria-hidden
        >
          <Icon name="check" size={11} strokeWidth={3} />
        </span>
      </span>
      <span
        className={
          "mt-3 flex flex-wrap items-baseline gap-x-1.5 font-semibold text-ink " +
          (big ? "text-[clamp(2.4rem,3.4vw,3.5rem)] leading-none tracking-[-0.025em]" : "text-[clamp(1.6rem,1.9vw,2rem)] leading-none tracking-[-0.015em]")
        }
      >
        <span>{value}</span>
        {unit ? <span className="text-[1rem] font-medium tracking-normal text-ink-3">{unit}</span> : null}
      </span>
      {sub ? <span className="mt-2.5 block t-small text-ink-3">{sub}</span> : null}
      {children ? <span className="mt-3 block">{children}</span> : null}
    </button>
  );
}

/** The current filter, said in words, with a way back. */
export function FilterChip({ label, onClear, clearLabel }: { label: ReactNode; onClear?: () => void; clearLabel: string }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-paper py-1 pr-1 pl-3.5 t-small text-ink">
      <Icon name="filter" size={14} className="text-ink-3" />
      <span>{label}</span>
      {onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-8 items-center gap-1 rounded-full bg-ink px-3 font-semibold text-paper hover:bg-[var(--color-bottle)]"
        >
          <Icon name="x" size={13} />
          {clearLabel}
        </button>
      ) : null}
    </span>
  );
}

/* ----------------------------------------------------------------- charts */

function niceRange(values: number[], extra: number[] = []) {
  const all = [...values, ...extra];
  let lo = Math.min(...all);
  let hi = Math.max(...all);
  const pad = (hi - lo || Math.abs(hi) || 1) * 0.15;
  lo -= pad;
  hi += pad;
  const step = Math.pow(10, Math.floor(Math.log10((hi - lo) / 4)));
  const nice = [1, 2, 2.5, 5, 10].map((m) => m * step).find((s) => (hi - lo) / s <= 5) ?? step * 10;
  lo = Math.floor(lo / nice) * nice;
  hi = Math.ceil(hi / nice) * nice;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + nice / 2; v += nice) ticks.push(Math.round(v * 1000) / 1000);
  return { lo, hi, ticks };
}

/**
 * A line over the days of the month, zoomed to the data. Each day is a button:
 * hover shows its value, click picks it. An optional dashed reference line.
 */
export function DayLine({
  values,
  labels,
  notes,
  format,
  unit,
  selected,
  onSelect,
  reference,
  ariaLabel,
  height = 230,
}: {
  values: number[];
  labels: string[];
  notes?: string[];
  format: (v: number) => string;
  unit: string;
  selected: number | null;
  onSelect: (i: number) => void;
  reference?: { value: number; label: string };
  ariaLabel: string;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const { lo, hi, ticks } = niceRange(values, reference ? [reference.value] : []);
  const n = values.length;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const y = (v: number) => 100 - ((v - lo) / (hi - lo)) * 100;
  const show = hover ?? selected;
  const path = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  return (
    <figure aria-label={ariaLabel} className="w-full">
      <div className="grid grid-cols-[3.2rem_minmax(0,1fr)] gap-x-2">
        <div className="relative" style={{ height }} aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2 t-micro text-ink-3 t-num" style={{ top: `${y(t)}%` }}>
              {format(t)}
            </span>
          ))}
        </div>
        <div className="relative" style={{ height }}>
          {ticks.map((t) => (
            <span key={t} aria-hidden className="absolute inset-x-0 border-t border-line-2" style={{ top: `${y(t)}%` }} />
          ))}
          {reference ? (
            <>
              <span aria-hidden className="absolute inset-x-0 border-t-2 border-dashed border-[#8a9b95]" style={{ top: `${y(reference.value)}%` }} />
              <span className="absolute right-1 -translate-y-[130%] rounded bg-card/80 px-1 t-micro text-ink-2" style={{ top: `${y(reference.value)}%` }}>
                {reference.label} {format(reference.value)} {unit}
              </span>
            </>
          ) : null}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <polygon points={`${x(0)},100 ${path} ${x(n - 1)},100`} fill="color-mix(in oklab, var(--color-pet) 10%, transparent)" />
            <polyline points={path} fill="none" stroke="var(--color-pet)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
          {values.map((v, i) => (
            <span
              key={i}
              aria-hidden
              className={
                "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card transition-[width,height] " +
                (selected === i ? "size-4 bg-ink" : hover === i ? "size-3.5 bg-[var(--color-pet)]" : "size-2.5 bg-[var(--color-pet)]")
              }
              style={{ left: `${x(i)}%`, top: `${y(v)}%` }}
            />
          ))}
          {show !== null ? (
            <>
              <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-ink/30" style={{ left: `${x(show)}%` }} />
              <span
                role="tooltip"
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-[10px] bg-ink px-3 py-2 whitespace-nowrap text-paper shadow-lg"
                style={{ left: `clamp(60px, ${x(show)}%, calc(100% - 60px))`, top: `${y(values[show])}%` }}
              >
                <span className="block t-micro text-[#b9cdc6]">{notes?.[show] ?? labels[show]}</span>
                <span className="font-semibold t-num">
                  {format(values[show])} {unit}
                </span>
              </span>
            </>
          ) : null}
          <div className="absolute inset-0 flex">
            {values.map((v, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={selected === i}
                aria-label={`${notes?.[i] ?? labels[i]}: ${format(v)} ${unit}`}
                onClick={() => onSelect(i)}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="h-full flex-1 cursor-pointer outline-none focus-visible:bg-ink/5"
              />
            ))}
          </div>
        </div>
        <span />
        <div className="relative mt-2 h-4" aria-hidden>
          {labels.map((l, i) =>
            i % 4 === 0 || i === n - 1 ? (
              <span key={i} className="absolute -translate-x-1/2 t-micro text-ink-3 t-num" style={{ left: `${x(i)}%` }}>
                {l}
              </span>
            ) : null,
          )}
        </div>
      </div>
    </figure>
  );
}

/**
 * One row per item, a dot on a zoomed scale. Good for figures that sit close
 * together, such as yields. Rows are buttons when onSelect is given.
 */
export function DotRows({
  rows,
  format,
  unit,
  selected,
  onSelect,
  reference,
  ariaLabel,
}: {
  rows: { label: string; value: number; flag?: string }[];
  format: (v: number) => string;
  unit: string;
  selected: string | null;
  onSelect: (label: string) => void;
  reference?: { value: number; label: string };
  ariaLabel: string;
}) {
  const { lo, hi, ticks } = niceRange(
    rows.map((r) => r.value),
    reference ? [reference.value] : [],
  );
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  return (
    <div role="group" aria-label={ariaLabel}>
      <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_4.5rem] gap-x-3">
        <span />
        <div className="relative h-5" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute -translate-x-1/2 t-micro text-ink-3 t-num" style={{ left: `${x(t)}%` }}>
              {format(t)}
            </span>
          ))}
        </div>
        <span />
      </div>
      <ul className="relative">
        {rows.map((r) => {
          const on = selected === r.label;
          return (
            <li key={r.label}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onSelect(r.label)}
                className={
                  "grid w-full grid-cols-[4.5rem_minmax(0,1fr)_4.5rem] items-center gap-x-3 rounded-[10px] py-2.5 text-left transition-[background-color,opacity] hover:bg-paper " +
                  (on ? "bg-paper " : "") +
                  (selected && !on ? "opacity-40" : "")
                }
              >
                <span className="pl-1 font-semibold text-ink">{r.label}</span>
                <span className="relative block h-6">
                  {ticks.map((t) => (
                    <span key={t} aria-hidden className="absolute inset-y-0 border-l border-line-2" style={{ left: `${x(t)}%` }} />
                  ))}
                  {reference ? (
                    <span aria-hidden className="absolute inset-y-0 border-l-2 border-dashed border-[#8a9b95]" style={{ left: `${x(reference.value)}%` }} />
                  ) : null}
                  <span aria-hidden className="absolute top-1/2 h-0.5 bg-line" style={{ left: 0, width: `${x(r.value)}%` }} />
                  <span
                    aria-hidden
                    className={"absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card " + (r.flag ? "bg-[var(--color-warn)]" : "bg-[var(--color-pet)]")}
                    style={{ left: `${x(r.value)}%` }}
                  />
                </span>
                <span className="text-right t-small font-semibold text-ink t-num">
                  {format(r.value)}
                  {unit}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {reference ? (
        <p className="mt-2 flex items-center gap-2 t-micro text-ink-2">
          <span className="w-4 border-t-2 border-dashed border-[#8a9b95]" />
          {reference.label} {format(reference.value)}
          {unit}
        </p>
      ) : null}
    </div>
  );
}
