"use client";

/**
 * Data and widgets behind the reports console: the catalogue, the sample
 * register, the drill-down, the schedule form and the story steps.
 */

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AGEING,
  CONTRACT_TOTAL,
  DAY,
  DAY_LABELS,
  DISPATCH,
  DISPATCH_DAILY,
  DISPATCHES,
  FG,
  LINES,
  MAINT_MONTH,
  PLANT,
  PROD_DAILY,
  RAW,
} from "@/content/sample";
import { ROLES } from "@/content/roles";
import { ColumnChart, SERIES, Sparkline, num } from "@/components/charts";
import { LINE_COLOR, StackedColumns, type Alarm } from "@/components/console/charts";
import { Money, ToConfirm } from "@/components/page/AppFrame";
import { StepCard } from "@/components/page/Storyboard";
import { EASE_OUT } from "@/lib/motion";
import { Icon, type IconName } from "@/components/ui/Icon";

/* ------------------------------------------------------------ the catalogue */

export type RunStatus = "sent" | "failed" | "waiting";

export type Report = {
  id: string;
  name: string;
  icon: IconName;
  holds: string;
  /** label, value, and whether the value is money */
  preview: [string, string, boolean?][];
  covers: string;
  owner: string;
  schedule: string;
  lastRun: string;
  /** minutes since midnight of the last run, for sorting */
  lastAt: number;
  status: RunStatus;
  format: string;
};

/** Owners, schedules and runs are sample data. */
export const REPORTS: Report[] = [
  {
    id: "mis",
    name: "Daily management MIS",
    icon: "chart",
    holds: "The executive summary for one day",
    preview: [
      ["Net production", `${PLANT.net} MT`],
      ["Dispatch", `${DISPATCH.mt} MT`],
      ["Free stock", `${FG.free} MT`],
    ],
    covers: "3.6:1",
    owner: "Director or CEO",
    schedule: "Every day, 07:00",
    lastRun: "26 Nov, 07:00",
    lastAt: 26 * 1440 + 420,
    status: "sent",
    format: "PDF by email",
  },
  {
    id: "prod",
    name: "Daily and monthly production",
    icon: "factory",
    holds: "Production by line and grade",
    preview: [
      ["Previous day", `${PLANT.net} MT`],
      ["Month to date", `${num(PLANT.mtd)} MT`],
      ["Grade 1", `${PLANT.g1} MT`],
    ],
    covers: "3.6:2",
    owner: "Plant head",
    schedule: "Every day, 07:00",
    lastRun: "26 Nov, 07:00",
    lastAt: 26 * 1440 + 420,
    status: "sent",
    format: "PDF by email",
  },
  {
    id: "yield",
    name: "Yield and efficiency",
    icon: "trend",
    holds: "Yield, loss and capacity used by line",
    preview: [
      ["Yield", `${PLANT.yield}%`],
      ["Capacity used", `${PLANT.util}%`],
      ["Loss", `${PLANT.loss} MT`],
    ],
    covers: "3.6:3",
    owner: "Plant head",
    schedule: "Every Monday, 08:00",
    lastRun: "23 Nov, 08:00",
    lastAt: 23 * 1440 + 480,
    status: "sent",
    format: "PDF by email",
  },
  {
    id: "sales",
    name: "Sales performance",
    icon: "rupee",
    holds: "Sales by customer and product",
    preview: [
      ["Month to date", "4,750 MT"],
      ["Customers", "5 and spot buyers"],
      ["Average price", "₹93.00 per kg", true],
    ],
    covers: "3.6:4",
    owner: "Sales or product manager",
    schedule: "Every Monday, 08:00",
    lastRun: "23 Nov, 08:00",
    lastAt: 23 * 1440 + 480,
    status: "sent",
    format: "CSV by email",
  },
  {
    id: "contract",
    name: "Contract position",
    icon: "file",
    holds: "Contracted, lifted and outstanding by customer",
    preview: [
      ["Contracted", `${num(CONTRACT_TOTAL.contracted)} MT`],
      ["Lifted", `${num(CONTRACT_TOTAL.lifted)} MT`],
      ["Outstanding", `${num(CONTRACT_TOTAL.outstanding)} MT`],
    ],
    covers: "3.6:4",
    owner: "Sales or product manager",
    schedule: "First of the month, 08:00",
    lastRun: "1 Nov, 08:00",
    lastAt: 1 * 1440 + 480,
    status: "sent",
    format: "CSV by email",
  },
  {
    id: "dispatch",
    name: "Dispatch and logistics",
    icon: "truck",
    holds: "Dispatches with truck, freight and invoice",
    preview: [
      ["Sample day", `${DISPATCH.mt} MT`],
      ["Trucks", `${DISPATCH.trucks}`],
      ["Freight", "₹2,000 per MT", true],
    ],
    covers: "3.6:5",
    owner: "Sales or product manager",
    schedule: "Every day, 11:00",
    lastRun: "25 Nov, 11:00",
    lastAt: 25 * 1440 + 660,
    status: "waiting",
    format: "CSV by email",
  },
  {
    id: "ageing",
    name: "Stock ageing",
    icon: "box",
    holds: "Lot-wise age and movement",
    preview: [
      ["Under 30 days", `${AGEING[0].value} MT`],
      ["Over 90 days", `${AGEING[3].value + AGEING[4].value} MT`],
      ["On hold", `${FG.hold} MT`],
    ],
    covers: "3.6:6",
    owner: "Plant head",
    schedule: "Every day, 07:30",
    lastRun: "26 Nov, 07:30",
    lastAt: 26 * 1440 + 450,
    status: "failed",
    format: "PDF by email",
  },
  {
    id: "raw",
    name: "Raw material coverage",
    icon: "layers",
    holds: "Stock, daily use and days of cover",
    preview: RAW.map((r) => [r.name, `${r.days} days`] as [string, string]),
    covers: "3.6:7",
    owner: "Plant head",
    schedule: "Every day, 07:00",
    lastRun: "26 Nov, 07:00",
    lastAt: 26 * 1440 + 420,
    status: "sent",
    format: "PDF by email",
  },
  {
    id: "breakdown",
    name: "Breakdown log",
    icon: "wrench",
    holds: "Every breakdown with all its times",
    preview: [
      ["Resolved this month", `${MAINT_MONTH.resolved}`],
      ["Total downtime", MAINT_MONTH.totalDowntime],
      ["Average", MAINT_MONTH.avgDowntime],
    ],
    covers: "",
    owner: "Department HOD or maintenance",
    schedule: "Every day, 06:30",
    lastRun: "26 Nov, 06:30",
    lastAt: 26 * 1440 + 390,
    status: "sent",
    format: "CSV by email",
  },
  {
    id: "response",
    name: "Department response",
    icon: "users",
    holds: "Response performance by department",
    preview: [
      ["On time", `${MAINT_MONTH.compliance}%`],
      ["Late", `${MAINT_MONTH.late}`],
      ["Limit", "15 minutes"],
    ],
    covers: "",
    owner: "Department HOD or maintenance",
    schedule: "Every Monday, 08:00",
    lastRun: "23 Nov, 08:00",
    lastAt: 23 * 1440 + 480,
    status: "sent",
    format: "PDF by email",
  },
];

export const STATUS: Record<RunStatus, { icon: IconName; word: string; cls: string }> = {
  sent: { icon: "check", word: "Sent", cls: "text-[var(--color-good-ink)]" },
  failed: { icon: "alert", word: "Failed", cls: "text-[var(--color-critical-ink)]" },
  waiting: { icon: "clock", word: "Waiting", cls: "text-[var(--color-warn-ink)]" },
};

export function StatusWord({ status }: { status: RunStatus }) {
  const s = STATUS[status];
  return (
    <span className={"inline-flex items-center gap-1 font-semibold whitespace-nowrap " + s.cls}>
      <Icon name={s.icon} size={13} />
      {s.word}
    </span>
  );
}

/** This morning's scheduled runs. Sample data. */
export const RUNS: Alarm[] = [
  {
    tone: "bad",
    title: "Failed: Stock ageing",
    detail: "The Stores mailbox refused the file as too large. Sent again at 11:00 as a link",
    time: "07:30",
  },
  {
    tone: "warn",
    title: "Waiting: Dispatch and logistics",
    detail: "Runs once the day's invoices arrive from Dynamics 365",
    time: "11:00",
  },
  { tone: "ok", title: "Sent: Daily management MIS", detail: "To Director or CEO and CFO or finance", time: "07:00" },
  { tone: "ok", title: "Sent: Daily and monthly production", detail: "To Plant head and the production managers", time: "07:00" },
  { tone: "ok", title: "Sent: Raw material coverage", detail: "To Plant head", time: "07:00" },
  { tone: "ok", title: "Sent: Breakdown log", detail: "To the department heads", time: "06:30" },
];

/** Scheduled runs per day this month: sent and failed. Sample data. */
export const RUNS_DAILY = DAY_LABELS.map((_, i) => 7 + ((i * 5) % 4));
export const EXPORTS_DAILY = DAY_LABELS.map((_, i) => [1, 2, 0, 3, 1, 2, 2, 1, 3, 0][i % 10] + (i % 7 === 6 ? 0 : 1));

/* ------------------------------------------------------------------ usage */

export const USAGE_ROLES = ["Director", "Finance", "Plant head", "Production", "Sales", "Maintenance"];
/** Opens of each report by each role this week, in catalogue order. Sample data. */
export const USAGE: number[][] = [
  [14, 9, 6, 2, 4, 0],
  [5, 2, 12, 15, 1, 1],
  [3, 1, 10, 11, 0, 2],
  [6, 8, 1, 0, 16, 0],
  [4, 7, 0, 0, 12, 0],
  [3, 5, 4, 1, 14, 0],
  [1, 6, 5, 2, 3, 0],
  [1, 2, 8, 6, 0, 0],
  [2, 0, 7, 4, 0, 13],
  [1, 0, 5, 1, 0, 9],
];
export const OPENS_DAILY = [38, 41, 35, 44, 40, 12, 9, 39, 43, 37, 45, 42, 14, 8, 40, 46, 41, 38, 47, 15, 10, 44, 48, 43, 46];

export const ACTIVITY: { time: string; who: string; what: string; how: string }[] = [
  { time: "10:44", who: "Plant head", what: "Yield and efficiency", how: "Opened" },
  { time: "10:41", who: "Sales or product manager", what: "Dispatch and sales register", how: "Downloaded CSV, 90 rows" },
  { time: "10:32", who: "CFO or finance", what: "Daily management MIS", how: "Opened" },
  { time: "10:18", who: "Plant head", what: "Dispatch and sales register", how: "Downloaded CSV without values" },
  { time: "09:55", who: "Director or CEO", what: "Contract position", how: "Opened" },
  { time: "09:20", who: "Department HOD or maintenance", what: "Breakdown log", how: "Opened" },
];

/* ------------------------------------------------------ the sample register */

const LINE_OF: Record<string, string> = {
  "Bottle grade, food": "Line 1",
  "Bottle grade, non-food": "Line 2",
  "Sheet grade": "Line 3",
  "Filament grade": "Line 4",
  "Fibre grade": "Line 5",
};

export type Row = {
  date: number;
  no: string;
  customer: string;
  product: string;
  grade: string;
  line: string;
  state: string;
  region: string;
  mt: number;
  price: number;
};

/**
 * Days 16 to 25: the sample day's nine trucks, scaled each day so the day's
 * total matches the month's daily dispatch figures.
 */
export const FIRST_DAY = 16;
export const REGISTER: Row[] = (() => {
  const rows: Row[] = [];
  for (let d = FIRST_DAY; d <= DAY.dayOfMonth; d++) {
    const total = DISPATCH_DAILY[d - 1];
    const k = total / DISPATCH.mt;
    let sum = 0;
    DISPATCHES.forEach((x, i) => {
      const last = i === DISPATCHES.length - 1;
      const mt = last ? Math.round((total - sum) * 10) / 10 : Math.round(x.mt * k * 10) / 10;
      sum += mt;
      rows.push({
        date: d,
        no: d === DAY.dayOfMonth ? x.no : `DSP-${String(d).padStart(2, "0")}11-${String(i + 1).padStart(2, "0")}`,
        customer: x.customer,
        product: x.product,
        grade: x.grade,
        line: LINE_OF[x.product],
        state: x.state,
        region: x.region,
        mt,
        price: x.price,
      });
    });
  }
  return rows;
})();

export const uniq = (k: keyof Row) => Array.from(new Set(REGISTER.map((r) => String(r[k])))).sort();

/* --------------------------------------------------------------- drill-down */

type Shift = "A" | "B" | "C";
const SHIFTS: { id: Shift; name: string; hours: string; share: number }[] = [
  { id: "A", name: "Shift A", hours: "06:00 to 14:00", share: 0.34 },
  { id: "B", name: "Shift B", hours: "14:00 to 22:00", share: 0.33 },
  { id: "C", name: "Shift C", hours: "22:00 to 06:00", share: 0.33 },
];

type Entry = { id: string; shift: Shift; grade: string; mt: number };

/** Split a grade's quantity across the three shifts, in half tonnes, so the parts add up exactly. */
function split(total: number): number[] {
  const a = Math.round(total * SHIFTS[0].share * 2) / 2;
  const b = Math.round(total * SHIFTS[1].share * 2) / 2;
  return [a, b, Math.round((total - a - b) * 10) / 10];
}

/** Production entries behind each line's figure: Grade 1 and Grade 2 per shift. Sample data. */
export const ENTRIES: Record<number, Entry[]> = Object.fromEntries(
  LINES.map((l) => {
    const g1 = split(l.g1);
    const g2 = split(l.g2);
    const rows: Entry[] = [];
    SHIFTS.forEach((sh, i) => {
      rows.push({ id: `PE-L${l.id}-2511-${String(i * 2 + 1).padStart(2, "0")}`, shift: sh.id, grade: "Grade 1", mt: g1[i] });
      rows.push({ id: `PE-L${l.id}-2511-${String(i * 2 + 2).padStart(2, "0")}`, shift: sh.id, grade: "Grade 2", mt: g2[i] });
    });
    return [l.id, rows];
  }),
);

export const ALL_ENTRIES_CSV = {
  name: "production-entries-25-nov",
  headers: ["Line", "Entry", "Shift", "Grade", "MT"],
  rows: LINES.flatMap((l) => ENTRIES[l.id].map((e) => [l.name, e.id, `Shift ${e.shift}`, e.grade, e.mt])),
};

const r1 = (v: number) => Math.round(v * 10) / 10;

export function Drill() {
  const reduce = useReducedMotion();
  const [level, setLevel] = useState(0);
  const [lineId, setLineId] = useState(3);
  const [shift, setShift] = useState<Shift | null>(null);
  const line = LINES.find((l) => l.id === lineId)!;
  const entries = ENTRIES[lineId];
  const shiftTotal = (id: Shift, grade?: string) => r1(entries.filter((e) => e.shift === id && (!grade || e.grade === grade)).reduce((s, e) => s + e.mt, 0));

  const crumbs = [
    { label: "Executive card", value: `${PLANT.net} MT` },
    { label: "Five lines", value: `${LINES.length} lines` },
    { label: line.name, value: `${num(line.net, 1)} MT` },
    {
      label: shift ? `${SHIFTS.find((x) => x.id === shift)!.name} entries` : "Production entries",
      value: shift ? `${num(shiftTotal(shift), 1)} MT` : `${entries.length} entries`,
    },
  ];

  const go = (to: number) => {
    setLevel(to);
    if (to < 3) setShift(null);
  };

  return (
    <div>
      <nav aria-label="Drill-down path" className="flex flex-wrap items-center gap-1.5 rounded-[12px] bg-paper p-1.5">
        <AnimatePresence initial={false}>
          {crumbs.slice(0, level + 1).map((c, i) => (
            <motion.span
              key={i}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="flex items-center gap-1.5"
            >
              {i > 0 ? <Icon name="chevronRight" size={15} className="text-ink-3" /> : null}
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === level ? "step" : undefined}
                className={"relative min-h-11 rounded-[10px] px-3 text-left transition-colors " + (i === level ? "bg-ink text-white" : "bg-card text-ink hover:bg-paper-2")}
              >
                <span className="block t-micro opacity-75">{c.label}</span>
                <span className="block font-semibold t-num">{c.value}</span>
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        {level > 0 ? (
          <button type="button" onClick={() => go(level - 1)} className="ml-auto inline-flex min-h-9 items-center gap-1 rounded-[8px] px-2.5 t-small font-semibold text-ink-2 hover:text-ink">
            <Icon name="arrowRight" size={14} className="rotate-180" />
            Go up one level
          </button>
        ) : null}
      </nav>

      <div className="mt-5 min-h-[320px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${level}-${lineId}`}
            initial={reduce ? false : { opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -28 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            {level === 0 ? (
              <div className="grid items-start gap-5 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="group w-full rounded-[18px] border-2 border-[var(--color-pet)] bg-card p-5 text-left shadow-[0_18px_40px_-28px_rgb(8_26_23/0.6)] transition-transform hover:-translate-y-0.5"
                >
                  <span className="flex items-start justify-between t-small text-ink-2">
                    Net production, previous day
                    <Icon name="arrowUpRight" size={18} className="text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
                  </span>
                  <span className="mt-3 block text-[2.8rem] leading-none font-semibold text-ink t-num">
                    {PLANT.net} <span className="text-[1rem] font-medium text-ink-3">MT</span>
                  </span>
                  <span className="mt-4 block max-w-full [&_svg]:h-auto [&_svg]:w-full">
                    <Sparkline values={PROD_DAILY} width={260} height={40} color="var(--color-pet)" label="Net production per day this month" />
                  </span>
                  <span className="mt-3 inline-flex items-center gap-2 t-small font-semibold text-[var(--color-pet)]">
                    Open the five lines behind it <Icon name="arrowRight" size={15} />
                  </span>
                </button>
                <div className="min-w-0">
                  <p className="mb-3 t-small font-semibold text-ink">Net production per day this month, MT. The last column is the card</p>
                  <StackedColumns
                    caption="Net production per day this month"
                    labels={DAY_LABELS}
                    unit=" MT"
                    height={190}
                    format={(x) => num(x, 1)}
                    tickEvery={3}
                    series={[{ name: "Net production", color: "var(--color-pet)", values: PROD_DAILY }]}
                    selected={PROD_DAILY.length - 1}
                  />
                  <p className="mt-3 flex items-start gap-2 t-small text-ink-3">
                    <Icon name="hand" size={15} className="mt-0.5 shrink-0" />
                    This is the card from the executive dashboard. Open it and keep going down until you reach the entries. Every level adds up to the one above.
                  </p>
                </div>
              </div>
            ) : level === 1 ? (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_220px]">
                <ColumnChart
                  ariaLabel="Net production by line, against installed capacity"
                  unit="MT"
                  height={240}
                  refName="Installed capacity"
                  format={(x) => num(x, 1)}
                  selected={null}
                  onSelect={(i) => {
                    setLineId(LINES[i].id);
                    go(2);
                  }}
                  data={LINES.map((l) => ({
                    label: l.name,
                    value: l.net,
                    ref: l.capacity,
                    note: `Yield ${l.yield}%. Pick to open`,
                    color: l.id === 3 ? "var(--color-ink-3)" : undefined,
                  }))}
                />
                <div className="space-y-3">
                  <p className="flex items-start gap-2 t-small text-ink-2">
                    <Icon name="hand" size={15} className="mt-0.5 shrink-0 text-ink-3" />
                    Pick any line to open it.
                  </p>
                  <p className="rounded-[12px] bg-paper p-3 t-small text-ink-2">
                    Line 3 is shaded: its yield of {LINES[2].yield}% is the lowest of the five. A good one to open.
                  </p>
                  <p className="t-small text-ink-3 t-num">
                    {LINES.map((l) => num(l.net, 1)).join(" + ")} = {num(PLANT.net, 1)} MT
                  </p>
                </div>
              </div>
            ) : level === 2 ? (
              <div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ["Net production", `${num(line.net, 1)} MT`],
                    ["Grade 1", `${num(line.g1, 1)} MT`],
                    ["Grade 2", `${num(line.g2, 1)} MT`],
                    ["Yield", `${line.yield}%`],
                  ].map(([a, b]) => (
                    <div key={a} className="rounded-[14px] border border-line-2 p-3.5">
                      <p className="t-small text-ink-3">{a}</p>
                      <p className="mt-1 text-[1.35rem] font-semibold text-ink t-num">{b}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_220px]">
                  <StackedColumns
                    caption={`${line.name} net production by shift and grade`}
                    labels={SHIFTS.map((s) => s.name)}
                    unit=" MT"
                    height={200}
                    format={(x) => num(x, 1)}
                    series={[
                      { name: "Grade 1", color: SERIES.grade1, values: SHIFTS.map((s) => shiftTotal(s.id, "Grade 1")) },
                      { name: "Grade 2", color: SERIES.grade2, values: SHIFTS.map((s) => shiftTotal(s.id, "Grade 2")) },
                    ]}
                    selected={null}
                    onSelect={(i) => {
                      if (i == null) return;
                      setShift(SHIFTS[i].id);
                      setLevel(3);
                    }}
                  />
                  <div className="space-y-3">
                    <p className="flex items-start gap-2 t-small text-ink-2">
                      <Icon name="hand" size={15} className="mt-0.5 shrink-0 text-ink-3" />
                      Pick a shift to see its entries.
                    </p>
                    <ul className="space-y-1 t-small text-ink-2">
                      {SHIFTS.map((s) => (
                        <li key={s.id} className="flex justify-between gap-2">
                          <span>
                            {s.name}, {s.hours}
                          </span>
                          <span className="text-ink t-num">{num(shiftTotal(s.id), 1)}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => {
                        setShift(null);
                        setLevel(3);
                      }}
                      className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-ink px-4 font-semibold text-paper"
                    >
                      Show all {entries.length} entries
                      <Icon name="arrowRight" size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Shift">
                  {[null, ...SHIFTS.map((x) => x.id)].map((id) => (
                    <button
                      key={id ?? "all"}
                      type="button"
                      onClick={() => setShift(id)}
                      aria-pressed={shift === id}
                      className={
                        "inline-flex min-h-9 items-center rounded-full border px-3.5 t-small font-medium transition-colors " +
                        (shift === id ? "border-ink bg-ink text-white" : "border-line-2 text-ink hover:border-ink-3")
                      }
                    >
                      {id ? `Show shift ${id}` : "Show all shifts"}
                    </button>
                  ))}
                </div>
                <div className="overflow-x-auto scroll-thin">
                  <table className="w-full min-w-[480px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-line t-small text-ink-3">
                        <th className="py-2 pr-3 font-medium">Entry</th>
                        <th className="py-2 pr-3 font-medium">Shift</th>
                        <th className="py-2 pr-3 font-medium">Grade</th>
                        <th className="py-2 text-right font-medium">MT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((e, i) => {
                        const dim = shift !== null && e.shift !== shift;
                        const sh = SHIFTS.find((x) => x.id === e.shift)!;
                        return (
                          <motion.tr
                            key={e.id}
                            initial={reduce ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: dim ? 0.3 : 1, y: 0 }}
                            transition={{ delay: reduce ? 0 : i * 0.05 }}
                            className="border-b border-line-2"
                          >
                            <td className="py-2.5 pr-3 font-medium text-ink">{e.id}</td>
                            <td className="py-2.5 pr-3 text-ink-2">
                              {sh.name}, {sh.hours}
                            </td>
                            <td className="py-2.5 pr-3 text-ink-2">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="size-2.5 rounded-[3px]" style={{ background: e.grade === "Grade 1" ? SERIES.grade1 : SERIES.grade2 }} />
                                {e.grade}
                              </span>
                            </td>
                            <td className="py-2.5 text-right text-ink t-num">{num(e.mt, 1)}</td>
                          </motion.tr>
                        );
                      })}
                      <tr>
                        <td colSpan={3} className="py-3 font-semibold text-ink">
                          {shift ? `Shift ${shift} total` : `Total, the same ${num(line.net, 1)} MT as the ${line.name} bar`}
                        </td>
                        <td className="py-3 text-right font-semibold text-ink t-num">
                          {num(shift ? shiftTotal(shift) : entries.reduce((s, e) => s + e.mt, 0), 1)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- schedule */

const selectCls =
  "h-10 w-full appearance-none rounded-[10px] border border-line bg-card pr-8 pl-3 t-small text-ink focus-visible:outline-2 focus-visible:outline-[var(--color-pet)]";

export function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block min-w-0">
      <span className="t-small text-ink-3">{label}</span>
      <span className="relative mt-1 block">
        <select value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Icon name="chevronDown" size={15} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-3" />
      </span>
    </label>
  );
}

export function Schedule({ report }: { report: string }) {
  const [time, setTime] = useState("07:00");
  const [often, setOften] = useState("Every day");
  const [to, setTo] = useState<string[]>(["leadership", "finance"]);
  const [done, setDone] = useState(false);
  const names = ROLES.filter((r) => to.includes(r.id)).map((r) => r.short);
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="How often"
          value={often}
          onChange={(v) => {
            setOften(v);
            setDone(false);
          }}
          options={["Every day", "Every Monday", "First of the month"].map((v) => ({ value: v, label: v }))}
        />
        <Select
          label="At"
          value={time}
          onChange={(v) => {
            setTime(v);
            setDone(false);
          }}
          options={["06:30", "07:00", "08:00", "09:00"].map((v) => ({ value: v, label: v }))}
        />
      </div>
      <fieldset className="mt-4">
        <legend className="t-small text-ink-3">Send to</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {ROLES.filter((r) => r.id !== "admin").map((r) => {
            const on = to.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setTo(on ? to.filter((x) => x !== r.id) : [...to, r.id]);
                  setDone(false);
                }}
                className={
                  "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-left t-small font-medium transition-colors " +
                  (on ? "border-[var(--color-pet)] bg-pet-soft text-ink" : "border-line-2 text-ink-2 hover:border-ink-3")
                }
              >
                <Icon name={on ? "check" : "plus"} size={13} className="shrink-0" />
                {r.short}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={to.length === 0}
          onClick={() => setDone(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-ink px-4 font-semibold text-paper disabled:opacity-40"
        >
          <Icon name="calendar" size={16} />
          Schedule this report
        </button>
        <ToConfirm>Email delivery to be confirmed</ToConfirm>
      </div>
      <AnimatePresence initial={false}>
        {done ? (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 flex items-start gap-2 overflow-hidden rounded-[12px] bg-pet-soft p-3 t-small text-ink"
            role="status"
          >
            <Icon name="check" size={16} className="mt-0.5 shrink-0 text-[var(--color-pet)]" />
            Scheduled: {report}, {often.toLowerCase()} at {time}, by email to {names.join(", ")}. Each person gets only what their role may see. First one goes out Fri 27
            Nov.
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** One preview figure; money only for roles that may see it. */
export function PreviewValue({ value, money }: { value: string; money?: boolean }): ReactNode {
  return money ? <Money>{value}</Money> : value;
}

export const LINE_SWATCH = (name: string) => LINE_COLOR[Number(name.replace("Line ", ""))] ?? "var(--color-pet)";

/* ------------------------------------------------------------ the story */

export const STEPS = [
  {
    title: "Pick a report",
    body: "Ten ready reports, from the daily MIS to the breakdown log.",
    covers: ["3.6:1", "3.6:2", "3.6:3", "3.6:4", "3.6:5", "3.6:6", "3.6:7"],
    visual: (
      <StepCard>
        <ul className="grid grid-cols-2 gap-2.5">
          {REPORTS.slice(0, 8).map((r) => (
            <li key={r.id} className="flex items-center gap-2.5 rounded-[12px] border border-line-2 p-3 text-ink">
              <Icon name={r.icon} size={17} className="shrink-0 text-[var(--color-pet)]" />
              <span className="t-small font-medium">{r.name}</span>
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
  {
    title: "Filter it",
    body: "By date range, line, product, grade, customer or geography.",
    covers: ["3.6:8", "3.6:9", "3.6:10", "3.6:11"],
    visual: (
      <StepCard>
        <div className="flex flex-wrap gap-2">
          {["16 to 25 Nov", "Line 1", "Bottle grade, food", "Grade 1", "Customer A", "West"].map((f) => (
            <span key={f} className="inline-flex items-center gap-1.5 rounded-full bg-pet-soft px-3.5 py-1.5 font-medium text-ink">
              <Icon name="filter" size={14} />
              {f}
            </span>
          ))}
        </div>
        <p className="mt-5 text-ink-2">The table below the filters updates as each one is set.</p>
      </StepCard>
    ),
  },
  {
    title: "Open the detail behind any number",
    body: "From a dashboard figure to the records it is made of. The summary and the detail always agree.",
    covers: ["3.6:12"],
    visual: (
      <StepCard>
        <ol className="space-y-2">
          {[
            ["Executive card", "231.5 MT"],
            ["Five lines", "54.0, 55.0, 42.0, 46.5, 34.0"],
            ["Line 3", "42.0 MT"],
            ["Production entries", "Six entries, 42.0 MT"],
          ].map(([a, b], i) => (
            <li key={a} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] border border-line-2 p-3" style={{ marginLeft: i * 20 }}>
              <span className="font-semibold text-ink">{a}</span>
              <span className="ml-auto t-small text-ink-3">{b}</span>
            </li>
          ))}
        </ol>
      </StepCard>
    ),
  },
  {
    title: "Take it away as a file",
    body: "Download what you filtered. Columns your role may not see are left out of the file, and every export is logged.",
    covers: ["3.6:13"],
    visual: (
      <StepCard>
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-pet-soft">
            <Icon name="download" size={24} className="text-[var(--color-pet)]" />
          </span>
          <div>
            <p className="font-semibold break-all text-ink">dispatch-register-16-25-nov.csv</p>
            <p className="t-small text-ink-3">Exported by Plant head, 10:47. Price and value columns left out.</p>
          </div>
        </div>
      </StepCard>
    ),
  },
];
