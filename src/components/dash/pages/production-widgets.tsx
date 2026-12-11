"use client";

/**
 * Line-by-day production figures, shared by the production page and the
 * executive page, plus a few small pieces both pages use in their toolbars.
 */

import type { ReactNode } from "react";
import { DAY, LINE3_DAILY, LINES, PLANT, PROD_DAILY, YIELD_DAILY } from "@/content/sample";
import { Icon } from "@/components/ui/Icon";
import { seeded } from "@/lib/motion";

export type Fig = { net: number; g1: number; g2: number; reprocess: number; loss: number; input: number; cap: number; util: number; yield: number };
export type Metric = "net" | "util" | "yield" | "loss" | "g2share";

export const DAYS = DAY.dayOfMonth;
export const r1 = (v: number) => Math.round(v * 10) / 10;

/** Grade mix history, plant, last six months (% Grade 1, Grade 2, reprocess). Sample. */
export const MIX_MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
export const MIX_G1 = [88.1, 88.6, 89.0, 89.4, 89.9, 90.3];
export const MIX_G2 = [8.4, 8.1, 7.8, 7.5, 7.2, 6.9];
export const MIX_RP = [3.5, 3.3, 3.2, 3.1, 2.9, 2.8];

/** Line 3 yield by day, days 1 to 25. Sample. */
const LINE3_YIELD = [
  93.8, 93.4, 94.0, 93.1, 93.6, 93.9, 92.8, 93.5, 94.1, 93.0, 93.7, 93.2, 93.9, 93.4, 92.9, 93.8, 93.6, 93.1, 94.0, 93.3,
  93.5, 92.7, 93.4, 93.6, 93.3,
];

/**
 * Every line, every day of the month so far. The last day is the sample day
 * exactly; Line 3 follows its own sample series; the other lines share the rest
 * of each day's plant total, so each day's lines add up to PROD_DAILY.
 * Deterministic, so server and browser agree.
 */
export const BY_DAY: Fig[][] = (() => {
  const rnd = seeded(707);
  return Array.from({ length: DAYS }, (_, d) => {
    if (d === DAYS - 1) return LINES.map((l) => ({ ...l, cap: l.capacity }));
    const total = PROD_DAILY[d];
    const l3 = LINE3_DAILY[d];
    const others = LINES.filter((l) => l.id !== 3);
    const w = others.map((l) => l.net * (1 + (rnd() - 0.5) * 0.09));
    const ws = w.reduce((a, b) => a + b, 0);
    const nets = others.map((_, i) => r1(((total - l3) * w[i]) / ws));
    nets[0] = r1(total - l3 - nets.slice(1).reduce((a, b) => a + b, 0));
    return LINES.map((l) => {
      const net = l.id === 3 ? l3 : nets[others.findIndex((o) => o.id === l.id)];
      const y = l.id === 3 ? LINE3_YIELD[d] : Math.min(98.6, r1(l.yield + (YIELD_DAILY[d] - PLANT.yield) + (rnd() - 0.5) * 0.7));
      const g2 = r1(net * (l.g2 / l.net) * (1 + (rnd() - 0.5) * 0.4));
      const input = r1((net / y) * 100);
      const rest = Math.max(0.2, input - net);
      const reprocess = r1(rest * (l.reprocess / (l.reprocess + l.loss)));
      return {
        net,
        g1: r1(net - g2),
        g2,
        reprocess,
        loss: r1(rest - reprocess),
        input,
        cap: l.capacity,
        util: r1((net / l.capacity) * 100),
        yield: y,
      };
    });
  });
})();

/** Sum a set of line figures into one, recomputing the ratios. */
export function sum(figs: Fig[]): Fig {
  const s = figs.reduce(
    (a, f) => ({
      net: a.net + f.net,
      g1: a.g1 + f.g1,
      g2: a.g2 + f.g2,
      reprocess: a.reprocess + f.reprocess,
      loss: a.loss + f.loss,
      input: a.input + f.input,
      cap: a.cap + f.cap,
    }),
    { net: 0, g1: 0, g2: 0, reprocess: 0, loss: 0, input: 0, cap: 0 },
  );
  return { ...s, util: r1((s.net / s.cap) * 100), yield: r1((s.net / s.input) * 100) };
}

export const METRICS: { id: Metric; label: string; unit: string; upIsGood: boolean }[] = [
  { id: "net", label: "Net production", unit: "MT", upIsGood: true },
  { id: "util", label: "Utilisation", unit: "%", upIsGood: true },
  { id: "yield", label: "Yield", unit: "%", upIsGood: true },
  { id: "loss", label: "Loss", unit: "MT", upIsGood: false },
  { id: "g2share", label: "Grade 2 share", unit: "%", upIsGood: false },
];

export const metricOf = (f: Fig, m: Metric) =>
  m === "net" ? f.net : m === "util" ? f.util : m === "yield" ? f.yield : m === "loss" ? f.loss : r1((f.g2 / f.net) * 100);

/** "Wed 25 Nov" for day index d (0-based) of November 2026 (the 1st was a Sunday). Built by hand so server and browser agree. */
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const dayName = (d: number) => `${WEEKDAYS[d % 7]} ${d + 1} Nov`;

/** Daily plan: the month's plan spread over the days of the month. */
export const DAILY_PLAN = Math.round(PLANT.monthPlan / DAY.daysInMonth);

/* ---------------------------------------------------------------- toolbar */

/** An active filter in the toolbar, with a button that clears it. */
export function ActiveChip({ children, onClear, clearLabel }: { children: ReactNode; onClear: () => void; clearLabel: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-paper py-0.5 pr-0.5 pl-2.5 t-small text-ink">
      <Icon name="filter" size={13} className="shrink-0 text-ink-3" />
      <span>{children}</span>
      <button
        type="button"
        onClick={onClear}
        aria-label={clearLabel}
        title={clearLabel}
        className="grid size-7 place-items-center rounded-full text-ink-3 hover:bg-card hover:text-ink"
      >
        <Icon name="x" size={13} />
      </button>
    </span>
  );
}

/** Previous day, the day's name, next day. */
export function DayStepper({ day, setDay, max, label }: { day: number; setDay: (d: number) => void; max: number; label: ReactNode }) {
  const btn = "grid size-8 shrink-0 place-items-center rounded-[8px] border border-line bg-card text-ink disabled:opacity-35";
  return (
    <span className="inline-flex items-center gap-1.5">
      <button type="button" aria-label="Previous day" disabled={day <= 0} onClick={() => setDay(Math.max(0, day - 1))} className={btn}>
        <Icon name="chevronRight" size={15} className="rotate-180" />
      </button>
      <span className="min-w-[6.5rem] text-center t-small font-semibold text-ink t-num" aria-live="polite">
        {label}
      </span>
      <button type="button" aria-label="Next day" disabled={day >= max} onClick={() => setDay(Math.min(max, day + 1))} className={btn}>
        <Icon name="chevronRight" size={15} />
      </button>
    </span>
  );
}
