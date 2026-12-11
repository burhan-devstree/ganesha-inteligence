"use client";

/** Data shapes and small widgets for the inventory console. */

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { AGEING, DAY, FG_BY_GRADE, LOTS, MOVEMENT, RAW, RAW_WARN_DAYS, type Lot } from "@/content/sample";
import { SERIES, num } from "@/components/charts";
import { Money } from "@/components/page/AppFrame";
import { Icon } from "@/components/ui/Icon";
import { StatusChip } from "@/components/ui/StatusChip";
import { seeded } from "@/lib/motion";

export type Grade = "Grade 1" | "Grade 2";
export type Status = "all" | "Committed" | "Free" | "On hold";

/** Band each lot falls into, by age in days. Bands assumed. */
export const bandOf = (age: number) => (age <= 30 ? 0 : age <= 60 ? 1 : age <= 90 ? 2 : age <= 180 ? 3 : 4);

/** Age bands split by grade. Each band adds up to AGEING; each grade to FG_BY_GRADE. */
export const AGE_BY_GRADE: Record<Grade, number[]> = {
  "Grade 1": [595, 185, 70, 30, 0],
  "Grade 2": [45, 25, 20, 15, 15],
};
/** Bands from this index on count as getting old (over 90 days). */
export const OLD_FROM = 3;
export const OLD_MT = AGEING.slice(OLD_FROM).reduce((a, b) => a + b.value, 0);

/** Finished goods closing stock, last eight weeks, MT. Sample. */
export const WEEKS = ["5 Oct", "12 Oct", "19 Oct", "26 Oct", "2 Nov", "9 Nov", "16 Nov", "23 Nov"];
export const STOCK_WEEKS = [1180, 1140, 1090, 1120, 1060, 1040, 1010, 1000];
export const NONMOVING_WEEKS = [72, 70, 66, 61, 58, 52, 48, 45];

/** Valuation rates, ₹ per kg, where the ERP holds cost. Sample. */
const RATE = { "Grade 1": 86.4, "Grade 2": 79.8 } as const;
export const VALUE_CR = FG_BY_GRADE.reduce((s, g) => s + (g.stock * 1000 * RATE[g.grade]) / 1e7, 0);

/** Today's movement of finished goods, MT: opening + made − dispatched ± adjustments = closing. */
export const FLOW: Record<"all" | Grade, { open: number; made: number; out: number; adjust: number; close: number }> = {
  all: { open: 958.5, made: 231.5, out: 190, adjust: 0, close: 1000 },
  "Grade 1": { open: 840, made: 215, out: 175, adjust: 0, close: 880 },
  "Grade 2": { open: 118.5, made: 16.5, out: 15, adjust: 0, close: 120 },
};

/** A short weekly trend that ends exactly on `end`. Deterministic. */
export function trend(seed: number, end: number, spread: number, n = 8) {
  const r = seeded(seed);
  const out = [end];
  for (let i = 1; i < n; i++) out.unshift(Math.max(0, Math.round(out[0] + (r() - 0.45) * 2 * spread)));
  return out;
}

/** Daily use per material, days 1 to 25, ending on the sample averages. */
function dailyUse(seed: number, avg: number, spread: number) {
  const r = seeded(seed);
  return Array.from({ length: DAY.dayOfMonth }, (_, i) =>
    i === DAY.dayOfMonth - 1 ? avg : Math.round((avg + (r() - 0.5) * 2 * spread) * 10) / 10,
  );
}
export const RAW_USE: Record<string, number[]> = {
  Flakes: dailyUse(61, 170.0, 12),
  Chips: dailyUse(62, 66.5, 6),
  Additives: dailyUse(63, 6.2, 0.6),
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** The date n days after Thu 26 Nov 2026, as "Wed 2 Dec". Built by hand so server and browser agree. */
export function dateAfter(n: number) {
  const idx = 25 + Math.floor(n); // 1 Nov 2026 is index 0, a Sunday
  const d = idx + 1;
  return `${WEEKDAYS[idx % 7]} ${d > 30 ? d - 30 : d} ${d > 30 ? "Dec" : "Nov"}`;
}

/** Raw material with a what-if rise in daily use applied. */
export function rawWith(rise: number) {
  const factor = 1 + rise / 100;
  return RAW.map((r) => {
    const perDay = r.perDay * factor;
    const cover = r.stock / perDay;
    return { name: r.name, stock: r.stock, perDay, cover, low: cover < RAW_WARN_DAYS };
  });
}

export function movementOf(l: Lot) {
  const b = bandOf(l.age);
  return b >= OLD_FROM ? MOVEMENT[2].name : b === 2 ? MOVEMENT[1].name : MOVEMENT[0].name;
}

export function LotStatus({ lot }: { lot: Lot }) {
  return lot.status === "On hold" ? (
    <StatusChip status="warn" icon="pause">
      On hold
    </StatusChip>
  ) : lot.status === "Committed" ? (
    <StatusChip status="info" icon="lock">
      Committed
    </StatusChip>
  ) : (
    <StatusChip status="good">Free</StatusChip>
  );
}

/** Committed, on hold and free as one bar; each part is a button. A shortfall runs past the stock mark. */
export function Split({
  stock,
  hold,
  due,
  status,
  onPick,
}: {
  stock: number;
  hold: number;
  due: number;
  status: Status;
  onPick: (s: Status) => void;
}) {
  const free = stock - hold - due;
  const total = Math.max(stock, hold + due);
  const parts: { s: Status; name: string; value: number; color: string; ink: string }[] = [
    { s: "Committed", name: "Committed", value: due, color: SERIES.grade2, ink: "#fff" },
    { s: "On hold", name: "On hold", value: hold, color: SERIES.reprocessed, ink: "#10231f" },
    ...(free > 0 ? [{ s: "Free" as Status, name: "Free to sell", value: free, color: SERIES.grade1, ink: "#fff" }] : []),
  ];
  return (
    <div>
      <div className="relative flex h-14 gap-[2px]">
        {parts.map((p) => {
          const on = status === p.s;
          return (
            <button
              key={p.s}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(on ? "all" : p.s)}
              title={`${p.name}: ${num(p.value)} MT`}
              aria-label={`${p.name}, ${num(p.value)} MT`}
              className={
                "relative min-w-[3rem] rounded-[8px] px-2 text-left transition-[opacity,box-shadow] " +
                (status !== "all" && !on ? "opacity-35 " : "") +
                (on ? "ring-2 ring-ink ring-offset-2 ring-offset-card" : "hover:opacity-90")
              }
              style={{ width: `${(p.value / total) * 100}%`, background: p.color, color: p.ink }}
            >
              {p.value / total > 0.22 ? <span className="hidden t-micro sm:block">{p.name}</span> : null}
              <span className="block font-semibold whitespace-nowrap t-num">{num(p.value)}</span>
            </button>
          );
        })}
        {free < 0 ? (
          <span
            className="grid min-w-[3.5rem] place-items-center rounded-[8px] border-2 border-dashed border-critical-ink bg-[repeating-linear-gradient(45deg,#fdeeee_0_6px,#fbdcdc_6px_12px)] px-1 text-center t-micro font-semibold text-critical-ink"
            style={{ width: `${(-free / total) * 100}%` }}
          >
            Short {num(-free)}
          </span>
        ) : null}
        {free < 0 ? <span aria-hidden className="absolute -inset-y-2 border-l-2 border-ink" style={{ left: `${(stock / total) * 100}%` }} /> : null}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 t-micro text-ink-2">
        {parts.map((p) => (
          <li key={p.s} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: p.color }} />
            {p.name}
          </li>
        ))}
      </ul>
      {free < 0 ? (
        <p className="mt-3 flex items-start gap-2 t-small font-semibold text-critical-ink">
          <Icon name="alert" size={15} className="mt-0.5 shrink-0" />
          Due this month is {num(-free)} MT more than the stock that can be sold. The line marks the stock.
        </p>
      ) : (
        <p className="mt-3 t-small text-ink-3 t-num">
          {num(stock)} stock − {num(hold)} on hold − {num(due)} due = {num(free)} MT free
        </p>
      )}
    </div>
  );
}

/** One lot, opened from the lot table. */
export function LotDetail({
  lot,
  onLine,
  onBand,
  onClose,
}: {
  lot: Lot | null;
  onLine: (line: string) => void;
  onBand: (band: number) => void;
  onClose: () => void;
}) {
  if (!lot)
    return (
      <p className="flex items-start gap-2 rounded-[12px] bg-paper p-4 t-small text-ink-2">
        <Icon name="hand" size={15} className="mt-0.5 shrink-0 text-[var(--color-pet)]" />
        Click a row in the lot table to open that lot here.
      </p>
    );
  const band = bandOf(lot.age);
  const rows: [string, ReactNode][] = [
    ["Grade", lot.grade],
    ["Made on", lot.line],
    ["Age", `${lot.age} days, band ${AGEING[band].band}`],
    ["Movement", movementOf(lot)],
    ["Quantity", `${num(lot.qty, 1)} MT`],
    ["Value", <Money key="v">₹{num((lot.qty * 1000 * (lot.grade === "Grade 1" ? 86.4 : 79.8)) / 1e5, 2)} lakh</Money>],
  ];
  return (
    <motion.div key={lot.lot} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="font-[family-name:var(--font-heading)] text-[1.25rem] font-semibold text-ink t-num">{lot.lot}</p>
        <LotStatus lot={lot} />
      </div>
      {lot.note ? (
        <p className="mt-2 flex items-start gap-2 rounded-[10px] bg-[var(--color-warn)]/15 px-3 py-2 t-small text-ink">
          <Icon name="alert" size={15} className="mt-0.5 shrink-0 text-warn-ink" />
          {lot.note}
        </p>
      ) : null}
      <dl className="mt-3 divide-y divide-line-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 py-2 t-small">
            <dt className="text-ink-3">{k}</dt>
            <dd className="text-right text-ink t-num">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => onLine(lot.line)} className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border border-line px-3 t-small font-medium text-ink hover:border-ink-3">
          <Icon name="filter" size={14} />
          Show {lot.line} lots
        </button>
        <button type="button" onClick={() => onBand(band)} className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border border-line px-3 t-small font-medium text-ink hover:border-ink-3">
          <Icon name="filter" size={14} />
          Show {AGEING[band].band}
        </button>
        <button type="button" onClick={onClose} className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] px-3 t-small font-medium text-ink-2 hover:bg-paper">
          <Icon name="x" size={14} />
          Close lot
        </button>
      </div>
    </motion.div>
  );
}

export const LOT_COUNT = LOTS.length;
