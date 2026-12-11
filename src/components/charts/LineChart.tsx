"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { EASE_OUT } from "@/lib/motion";
import { axisLabel, niceScale } from "./format";

export type LineSeries = {
  name: string;
  color: string;
  values: number[];
  /** a 10% wash under the line */
  area?: boolean;
  /** a comparison series, e.g. a prior period: drawn dashed */
  dashed?: boolean;
};

/**
 * One y axis, 2px lines, end dots with a surface ring, and a crosshair that
 * reads every series at the hovered point. Two or more series get a legend.
 */
export function LineChart({
  series,
  labels,
  height = 200,
  unit = "",
  format = axisLabel,
  ariaLabel,
  min = 0,
  tickEvery,
}: {
  series: LineSeries[];
  labels: string[];
  height?: number;
  unit?: string;
  format?: (v: number) => string;
  ariaLabel: string;
  /** y axis start. Keep 0 unless the measure is a rate or a price band. */
  min?: number;
  /** show every nth x label */
  tickEvery?: number;
}) {
  const plot = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const all = series.flatMap((s) => s.values);
  const peak = Math.max(...all);
  const scale = niceScale((peak - min) * 1.06, 4);
  const top = min + scale.top;
  const x = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => 100 - ((v - min) / (top - min)) * 100;
  const every = tickEvery ?? Math.max(1, Math.ceil(n / 7));

  const path = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(3)} ${y(v).toFixed(3)}`).join(" ");

  const onMove = (clientX: number) => {
    const el = plot.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    setHover(Math.round(t * (n - 1)));
  };

  return (
    <figure className="w-full" aria-label={ariaLabel}>
      {series.length > 1 ? (
        <figcaption className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 t-micro text-[var(--fg-2)]">
          {series.map((s) => (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <span
                className="h-0.5 w-4 rounded-full"
                style={{
                  background: s.dashed
                    ? `repeating-linear-gradient(90deg, ${s.color} 0 5px, transparent 5px 8px)`
                    : s.color,
                }}
              />
              {s.name}
            </span>
          ))}
        </figcaption>
      ) : null}

      <div className="flex gap-2">
        <div
          className="relative shrink-0 t-micro t-num text-[var(--fg-3)]"
          style={{ height, width: "2.8em" }}
          aria-hidden
        >
          {scale.values.map((v) => (
            <span
              key={v}
              className="absolute right-0 leading-none"
              style={{ top: `calc(${y(min + v)}% - 0.5em)` }}
            >
              {format(min + v)}
            </span>
          ))}
        </div>

        <div
          ref={plot}
          className="relative min-w-0 flex-1 touch-pan-y outline-none"
          style={{ height }}
          tabIndex={0}
          role="application"
          aria-label={`${ariaLabel}. Use left and right arrow keys to read values.`}
          onMouseMove={(e) => onMove(e.clientX)}
          onMouseLeave={() => setHover(null)}
          onTouchStart={(e) => onMove(e.touches[0].clientX)}
          onTouchMove={(e) => onMove(e.touches[0].clientX)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setHover((h) => Math.min(n - 1, (h ?? -1) + 1));
            if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? n) - 1));
            if (e.key === "Escape") setHover(null);
          }}
        >
          {scale.values.map((v) => (
            <div
              key={v}
              aria-hidden
              className="absolute inset-x-0 border-t border-[var(--rule)]"
              style={{ top: `${y(min + v)}%`, opacity: v === 0 ? 1 : 0.55 }}
            />
          ))}

          <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            {series.map((s) =>
              s.area ? (
                <path
                  key={`${s.name}-area`}
                  d={`${path(s.values)} L100 100 L0 100 Z`}
                  fill={s.color}
                  opacity={0.1}
                />
              ) : null,
            )}
            {series.map((s) => (
              <motion.path
                key={s.name}
                d={path(s.values)}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={s.dashed ? "5 4" : undefined}
                vectorEffect="non-scaling-stroke"
                initial={s.dashed ? { opacity: 0 } : { pathLength: 0 }}
                whileInView={s.dashed ? { opacity: 1 } : { pathLength: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 1.1, ease: EASE_OUT }}
              />
            ))}
          </svg>

          {/* end dots */}
          {series.map((s) =>
            s.dashed ? null : (
              <span
                key={`${s.name}-end`}
                aria-hidden
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--surface)]"
                style={{
                  left: `${x(n - 1)}%`,
                  top: `${y(s.values[n - 1])}%`,
                  background: s.color,
                }}
              />
            ),
          )}

          {hover !== null ? (
            <>
              <span
                aria-hidden
                className="absolute inset-y-0 w-px bg-[var(--fg-3)]"
                style={{ left: `${x(hover)}%` }}
              />
              {series.map((s) => (
                <span
                  key={`${s.name}-pt`}
                  aria-hidden
                  className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--surface)]"
                  style={{ left: `${x(hover)}%`, top: `${y(s.values[hover])}%`, background: s.color }}
                />
              ))}
              <div
                role="tooltip"
                className="pointer-events-none absolute top-1 z-10 w-max max-w-[240px] rounded-lg bg-[var(--fg)] px-2.5 py-1.5 text-[0.78rem] leading-snug text-[var(--bg)] shadow-[var(--shadow-lift)]"
                style={
                  x(hover) < 55
                    ? { left: `calc(${x(hover)}% + 10px)` }
                    : { right: `calc(${100 - x(hover)}% + 10px)` }
                }
              >
                <p className="font-semibold">{labels[hover]}</p>
                {series.map((s) => (
                  <p key={s.name} className="flex items-center gap-1.5 t-num">
                    <span className="size-2 rounded-full" style={{ background: s.color }} />
                    {series.length > 1 ? <span className="opacity-80">{s.name}</span> : null}
                    <span className="ml-auto pl-2 font-medium">
                      {format(s.values[hover])}
                      {unit ? ` ${unit}` : ""}
                    </span>
                  </p>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <div className="mt-1.5 flex gap-2" aria-hidden>
        <div style={{ width: "2.8em" }} className="shrink-0" />
        <div className="relative h-4 min-w-0 flex-1">
          {labels.map((l, i) =>
            (i % every === 0 && (i === n - 1 || n - 1 - i >= every / 2 || every === 1)) || i === n - 1 ? (
              <span
                key={`${l}-${i}`}
                className={
                  "absolute t-micro whitespace-nowrap text-[var(--fg-3)] " +
                  (i === 0 ? "" : i === n - 1 ? "-translate-x-full" : "-translate-x-1/2")
                }
                style={{ left: `${x(i)}%` }}
              >
                {l}
              </span>
            ) : null,
          )}
        </div>
      </div>
    </figure>
  );
}
