"use client";

/**
 * Data and the hand-made widgets behind the dispatch console: the route view,
 * the trucks timeline, the sale chain and the story steps.
 */

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DAY, DISPATCH, DISPATCH_DAILY, DISPATCHES, type DispatchRow } from "@/content/sample";
import { BarList, num } from "@/components/charts";
import { LINE_COLOR } from "@/components/console/charts";
import { useSeesValues } from "@/components/page/AppFrame";
import { StepCard } from "@/components/page/Storyboard";
import { EASE_OUT, seeded } from "@/lib/motion";
import { Icon, type IconName } from "@/components/ui/Icon";

/* ------------------------------------------------------------------ data */

export const inrFull = (v: number) => `₹${new Intl.NumberFormat("en-IN").format(Math.round(v))}`;
export const cr = (v: number) => `₹${num(v / 1e7, 2)} Cr`;

/** Contract totals for the customers who have one. Customer A matches the flow doc. */
export const CONTRACT_SIZE: Record<string, number> = {
  "SC-26-0147": 4000,
  "SC-26-0152": 3000,
  "SC-26-0139": 2400,
  "SC-26-0144": 1000,
};

/**
 * Freight rate by transporter, rupees per MT. Sample data, chosen so the day's
 * freight adds up to the flow doc's ₹3,80,000 for 190 MT (₹2,000 per MT on average).
 */
export const FREIGHT_RATE: Record<string, number> = {
  "Western Roadlines": 1800,
  "Kutch Carriers": 1600,
  "Ganga Logistics": 2400,
  "Southern Freight": 2600,
};
export const FREIGHT_AVG = DISPATCH.freightPerMt;

/** Gate-out time of each truck on the sample day. Sample data. */
export const GATE_OUT: Record<string, string> = {
  "DSP-2511-01": "06:40",
  "DSP-2511-04": "07:55",
  "DSP-2511-06": "09:10",
  "DSP-2511-02": "10:30",
  "DSP-2511-08": "11:45",
  "DSP-2511-05": "13:20",
  "DSP-2511-07": "14:50",
  "DSP-2511-03": "16:30",
  "DSP-2511-09": "18:05",
};

/** Planned gate-out from the loading plan. Two trucks left late. Sample data. */
export const PLANNED: Record<string, string> = {
  "DSP-2511-01": "06:30",
  "DSP-2511-04": "08:00",
  "DSP-2511-06": "09:00",
  "DSP-2511-02": "10:30",
  "DSP-2511-08": "11:45",
  "DSP-2511-05": "13:15",
  "DSP-2511-07": "14:30",
  "DSP-2511-03": "15:30",
  "DSP-2511-09": "18:00",
};
/** a truck counts as late when it leaves this many minutes after its plan */
export const LATE_AFTER = 15;

export const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
export const lateBy = (d: DispatchRow) => minutes(GATE_OUT[d.no]) - minutes(PLANNED[d.no]);
export const isLate = (d: DispatchRow) => lateBy(d) > LATE_AFTER;

export const freightOf = (d: DispatchRow) => d.mt * FREIGHT_RATE[d.transporter];
export const valueOf = (d: DispatchRow) => d.mt * 1000 * d.price;
/** average price per kg on the sample day, used to estimate other days' value */
export const AVG_PRICE = DISPATCH.valueInr / DISPATCH.kg;
export const AVG_DAY = DISPATCH.mtdMt / DAY.dayOfMonth;
export const LAST = DISPATCH_DAILY.length - 1;

export const REGIONS = ["West", "North", "South"] as const;
export type Region = (typeof REGIONS)[number];
export const REGION_COLOR: Record<Region, string> = { West: LINE_COLOR[1], North: LINE_COLOR[2], South: LINE_COLOR[3] };
export const STATE_COLOR: Record<string, string> = {
  Maharashtra: LINE_COLOR[1],
  Gujarat: LINE_COLOR[4],
  "Uttar Pradesh": LINE_COLOR[2],
  "Tamil Nadu": LINE_COLOR[3],
};

const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Daily dispatch split by region, days 1 to 25. Each day adds up to the day's
 * dispatch; the sample day is the exact 120 / 40 / 30 MT of the nine trucks.
 */
export const REGION_DAILY: Record<Region, number[]> = (() => {
  const rnd = seeded(71);
  const out: Record<Region, number[]> = { West: [], North: [], South: [] };
  DISPATCH_DAILY.forEach((t, i) => {
    if (i === LAST) {
      out.West.push(120);
      out.North.push(40);
      out.South.push(30);
      return;
    }
    const w = r1(t * (120 / 190 + (rnd() - 0.5) * 0.14));
    const n = r1(t * (40 / 190 + (rnd() - 0.5) * 0.08));
    out.West.push(w);
    out.North.push(n);
    out.South.push(r1(t - w - n));
  });
  return out;
})();

/** Trucks per day: about 21 MT a truck; the sample day is the nine trucks. */
export const TRUCKS_DAILY = DISPATCH_DAILY.map((t, i) => (i === LAST ? DISPATCH.trucks : Math.round(t / 21)));
export const TRUCKS_MTD = TRUCKS_DAILY.reduce((a, b) => a + b, 0);
/** Freight per MT by day, around the ₹2,000 average; the sample day is exact. */
export const FREIGHT_PER_MT_DAILY = (() => {
  const rnd = seeded(83);
  return DISPATCH_DAILY.map((_, i) => (i === LAST ? FREIGHT_AVG : Math.round(1900 + rnd() * 220)));
})();
/** Share of trucks that left on time, by day. The sample day is 7 of 9. */
export const ON_TIME_DAILY = (() => {
  const rnd = seeded(97);
  return DISPATCH_DAILY.map((_, i) => (i === LAST ? r1((7 / 9) * 100) : r1(78 + rnd() * 20)));
})();
export const VALUE_DAILY = DISPATCH_DAILY.map((t, i) => (i === LAST ? DISPATCH.valueInr : t * 1000 * AVG_PRICE));

/* --------------------------------------------------------------- filters */

export type FilterKind = "state" | "region" | "customer" | "product" | "transporter";
export type Filters = Partial<Record<FilterKind, string>>;
export const FILTER_KINDS: FilterKind[] = ["state", "region", "customer", "product", "transporter"];
export const FILTER_NAME: Record<FilterKind, string> = {
  state: "State",
  region: "Region",
  customer: "Customer",
  product: "Product",
  transporter: "Transporter",
};

/** true when the row passes every filter, leaving out one kind if asked */
export const passes = (d: DispatchRow, f: Filters, except?: FilterKind) =>
  FILTER_KINDS.every((k) => k === except || !f[k] || d[k] === f[k]);

export function group(rows: DispatchRow[], key: (d: DispatchRow) => string, extra?: (d: DispatchRow) => string) {
  const m = new Map<string, { label: string; value: number; trucks: number; sub?: string }>();
  for (const d of rows) {
    const k = key(d);
    const g = m.get(k) ?? { label: k, value: 0, trucks: 0, sub: extra?.(d) };
    g.value += d.mt;
    g.trucks += 1;
    m.set(k, g);
  }
  return [...m.values()].sort((a, b) => b.value - a.value);
}

export const uniq = (key: FilterKind) => Array.from(new Set(DISPATCHES.map((d) => d[key]))).sort();

/* ------------------------------------------------------------ the story */

export const STEPS = [
  {
    title: "Store each dispatch",
    body: "Every truck is recorded with its customer, product, grade, lot, quantity, truck number, transporter and freight.",
    covers: ["3.4:8", "3.4:9"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Dispatch DSP-2511-01</p>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4">
          {[
            ["Customer", "Customer A"],
            ["Product", "Bottle grade, food"],
            ["Quantity", "25 MT"],
            ["Truck", "MH 04 KT 2231"],
            ["Transporter", "Western Roadlines"],
            ["Freight", "₹45,000"],
          ].map(([a, b]) => (
            <div key={a}>
              <dt className="t-small text-ink-3">{a}</dt>
              <dd className="mt-0.5 font-semibold text-ink">{b}</dd>
            </div>
          ))}
        </dl>
      </StepCard>
    ),
  },
  {
    title: "Link its invoice",
    body: "The invoice from Dynamics 365 is attached to the dispatch, which gives its value.",
    covers: ["3.4:7"],
    visual: (
      <StepCard>
        <div className="flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-xl bg-pet-soft">
            <Icon name="truck" size={22} className="text-[var(--color-pet)]" />
          </span>
          <Icon name="arrowRight" size={20} className="text-ink-3" />
          <span className="grid size-12 place-items-center rounded-xl bg-pet-soft">
            <Icon name="file" size={22} className="text-[var(--color-pet)]" />
          </span>
          <div className="ml-2">
            <p className="font-semibold text-ink">INV-25-11-0481</p>
            <p className="t-small text-ink-3">25 MT at ₹96.00 per kg = ₹24,00,000</p>
          </div>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Group it every way",
    body: "Dispatches add up by day, month, customer, product, grade, state and region.",
    covers: ["3.4:1", "3.4:4"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Sample day, by region</p>
        <div className="mt-4">
          <BarList
            ariaLabel="Dispatch by region on the sample day"
            unit="MT"
            data={group(DISPATCHES, (d) => d.region).map((r) => ({ label: r.label, value: r.value }))}
          />
        </div>
      </StepCard>
    ),
  },
  {
    title: "Show it in the unit you think in",
    body: "Quantities in kilograms or tonnes. Values in rupees or crores. One switch each.",
    covers: ["3.4:5", "3.4:6"],
    visual: (
      <StepCard>
        <div className="grid grid-cols-2 gap-4">
          {[
            ["190 MT", "190,000 kg"],
            ["₹1.77 Cr", "₹1,76,70,000"],
          ].map(([a, b]) => (
            <div key={a} className="rounded-[14px] border border-line-2 p-5">
              <p className="text-[1.8rem] leading-none font-semibold text-ink t-num">{a}</p>
              <p className="mt-2 text-ink-3">is the same as {b}</p>
            </div>
          ))}
        </div>
      </StepCard>
    ),
  },
  {
    title: "Join contract, order, dispatch and invoice",
    body: "One chain from the contract to the invoice, so a sale can be followed from start to finish on one screen.",
    covers: ["3.4:11"],
    visual: (
      <StepCard>
        <ol className="space-y-2">
          {[
            ["file", "Contract SC-26-0147", "Customer A, 4,000 MT"],
            ["layers", "Sales order SO-11-2204", "Bottle grade, food"],
            ["truck", "Dispatch DSP-2511-01", "25 MT, MH 04 KT 2231"],
            ["rupee", "Invoice INV-25-11-0481", "₹24,00,000"],
          ].map(([icon, a, b], i) => (
            <li key={a} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] border border-line-2 p-3" style={{ marginLeft: i * 18 }}>
              <Icon name={icon as IconName} size={18} className="text-[var(--color-pet)]" />
              <span className="font-semibold text-ink">{a}</span>
              <span className="ml-auto t-small text-ink-3">{b}</span>
            </li>
          ))}
        </ol>
      </StepCard>
    ),
  },
];

/* ------------------------------------------------------- follow a sale */

export function Chain({ row }: { row: DispatchRow }) {
  const sees = useSeesValues();
  const reduce = useReducedMotion();
  const late = lateBy(row);
  const links: { icon: IconName; title: string; id: string; detail: string; missing?: boolean }[] = [
    row.contract
      ? {
          icon: "file",
          title: "Contract",
          id: row.contract,
          detail: `${row.customer}, ${num(CONTRACT_SIZE[row.contract] ?? 0)} MT contracted`,
        }
      : { icon: "file", title: "Contract", id: "None", detail: "Spot sale: sold at the day's price, not against a contract", missing: true },
    { icon: "layers", title: "Sales order", id: row.order, detail: `${row.product}, ${row.grade}` },
    {
      icon: "truck",
      title: "Dispatch",
      id: row.no,
      detail: `${row.mt} MT on ${row.truck}, out at ${GATE_OUT[row.no]}${late > LATE_AFTER ? ` (${late} min late)` : ""}, ${row.transporter}`,
    },
    {
      icon: "rupee",
      title: "Invoice",
      id: row.invoice,
      detail: sees ? `${inrFull(valueOf(row))} at ₹${num(row.price, 2)} per kg` : "Value hidden for this role",
    },
  ];
  return (
    <ol className="relative">
      {links.map((l, i) => (
        <motion.li
          key={l.title}
          initial={reduce ? false : { opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT, delay: i * 0.12 }}
          className="relative flex gap-4 pb-5 last:pb-0"
        >
          {i < links.length - 1 ? (
            <motion.span
              aria-hidden
              initial={reduce ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.35, delay: i * 0.12 + 0.2 }}
              className="absolute top-11 bottom-0 left-[21px] w-0.5 origin-top bg-line"
            />
          ) : null}
          <span
            className={
              "relative grid size-11 shrink-0 place-items-center rounded-full border-2 " +
              (l.missing ? "border-dashed border-ink-3 bg-card text-ink-3" : "border-[var(--color-pet)] bg-pet-soft text-[var(--color-pet)]")
            }
          >
            <Icon name={l.icon} size={19} />
          </span>
          <div className="min-w-0 pt-0.5">
            <p className="t-small text-ink-3">{l.title}</p>
            <p className="font-semibold text-ink">{l.id}</p>
            <p className="t-small text-ink-2">{l.detail}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

/* ---------------------------------------------------- trucks timeline */

const DAY_START = 6 * 60;
const DAY_END = 20 * 60;

export function TruckTimeline({
  rows,
  picked,
  onPick,
  q,
}: {
  rows: DispatchRow[];
  picked: string;
  onPick: (no: string) => void;
  q: (mt: number) => string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const ordered = [...DISPATCHES].sort((a, b) => minutes(GATE_OUT[a.no]) - minutes(GATE_OUT[b.no]));
  const pos = (t: string) => ((minutes(t) - DAY_START) / (DAY_END - DAY_START)) * 100;
  const show = hover ?? picked;
  const info = DISPATCHES.find((d) => d.no === show)!;
  const hours = [6, 8, 10, 12, 14, 16, 18, 20];
  const visible = new Set(rows.map((r) => r.no));
  const late = lateBy(info);

  return (
    <div>
      <div className="-mx-2 overflow-x-auto px-6 scroll-thin" data-lenis-prevent>
        <div className="relative h-28 min-w-[600px]">
          <div className="absolute inset-x-0 top-14 h-1.5 rounded-full bg-line-2" />
          {hours.map((h) => (
            <span
              key={h}
              className="absolute top-[4.75rem] -translate-x-1/2 t-micro text-ink-3 t-num"
              style={{ left: `${((h * 60 - DAY_START) / (DAY_END - DAY_START)) * 100}%` }}
            >
              {String(h).padStart(2, "0")}:00
            </span>
          ))}
          {ordered.map((d, i) => {
            const on = d.no === picked;
            const out = !visible.has(d.no);
            const size = 18 + d.mt * 0.8;
            const lt = isLate(d);
            return (
              <motion.button
                key={d.no}
                type="button"
                aria-label={`${d.no}, ${d.customer}, ${d.mt} MT, out at ${GATE_OUT[d.no]}${lt ? ", late" : ""}`}
                aria-pressed={on}
                onClick={() => onPick(d.no)}
                onMouseEnter={() => setHover(d.no)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(d.no)}
                onBlur={() => setHover(null)}
                initial={reduce ? false : { opacity: 0, y: -12 }}
                animate={{ opacity: out ? 0.25 : 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT, delay: reduce ? 0 : i * 0.06 }}
                className={
                  "absolute top-[3.6rem] grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 transition-colors " +
                  (on
                    ? "z-10 border-ink bg-ink text-white"
                    : lt
                      ? "border-[var(--color-warn-ink)] bg-card text-[var(--color-warn-ink)] hover:bg-paper"
                      : "border-[var(--color-pet)] bg-card text-[var(--color-pet)] hover:bg-pet-soft")
                }
                style={{ left: `${pos(GATE_OUT[d.no])}%`, width: size, height: size }}
              >
                <Icon name="truck" size={Math.round(size * 0.5)} />
                {lt ? (
                  <span className="absolute -top-2 -right-2 grid size-4 place-items-center rounded-full bg-[var(--color-warn)] text-ink">
                    <Icon name="clock" size={10} />
                  </span>
                ) : null}
              </motion.button>
            );
          })}
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={show}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-1 rounded-[12px] bg-paper px-4 py-3 t-small text-ink"
        >
          <span className="font-semibold t-num">{GATE_OUT[info.no]}</span> {info.truck}, {info.transporter}. {q(info.mt)} of{" "}
          {info.product.toLowerCase()} for {info.customer}, to {info.state}.{" "}
          {late > LATE_AFTER ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-warn-ink)]">
              <Icon name="clock" size={13} />
              Late by {late} min, planned {PLANNED[info.no]}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-good-ink)]">
              <Icon name="check" size={13} />
              On time
            </span>
          )}
        </motion.p>
      </AnimatePresence>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 t-micro text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full border-2 border-[var(--color-pet)]" />
          Left on time
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full border-2 border-[var(--color-warn-ink)]" />
          Left more than {LATE_AFTER} min after plan
        </span>
        <span>Bigger marker, bigger load</span>
      </p>
    </div>
  );
}

/* ---------------------------------------------------------- route view */

export function Routes({
  rows,
  filters,
  onToggle,
  q,
}: {
  rows: DispatchRow[];
  filters: Filters;
  onToggle: (kind: FilterKind, value: string) => void;
  q: (mt: number) => string;
}) {
  const reduce = useReducedMotion();
  const regions = group(DISPATCHES, (d) => d.region);
  const states = group(DISPATCHES, (d) => d.state, (d) => d.region);
  const live = new Set(rows.map((r) => r.state));
  const liveMt = (s: string) => rows.filter((r) => r.state === s).reduce((a, r) => a + r.mt, 0);
  const max = Math.max(...states.map((s) => s.value));
  const rowsY = states.map((_, i) => ((i + 0.5) / states.length) * 100);

  return (
    <div>
      <div className="grid items-stretch gap-4 sm:grid-cols-[130px_minmax(0,1fr)_minmax(0,220px)]">
        <div className="self-center rounded-[16px] bg-ink p-4 text-white">
          <Icon name="factory" size={22} className="text-mint" />
          <p className="mt-2 font-semibold">Plant 1</p>
          <p className="t-small text-[#bfd9cf] t-num">{q(rows.reduce((s, r) => s + r.mt, 0))} out</p>
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="hidden h-full min-h-48 w-full sm:block" aria-hidden>
          {states.map((s, i) => {
            const on = live.has(s.label);
            const d = `M0 50 C 45 50, 55 ${rowsY[i]}, 100 ${rowsY[i]}`;
            return (
              <g key={s.label}>
                <path d={d} fill="none" stroke="var(--color-line-2)" strokeWidth={1.2 + (s.value / max) * 3.5} vectorEffect="non-scaling-stroke" />
                <motion.path
                  d={d}
                  fill="none"
                  stroke="var(--color-pet)"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={1.2 + (s.value / max) * 3.5}
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1, opacity: on ? 1 : 0.15 }}
                  transition={{ duration: 1.1, ease: EASE_OUT, delay: reduce ? 0 : 0.15 * i }}
                />
                {on && !reduce ? (
                  <motion.circle
                    r={1.6}
                    fill="var(--color-mint)"
                    stroke="var(--color-bottle)"
                    strokeWidth={0.4}
                    initial={{ offsetDistance: "0%" }}
                    animate={{ offsetDistance: "100%" }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "linear", delay: i * 0.4 }}
                    style={{ offsetPath: `path("${d}")` }}
                  />
                ) : null}
              </g>
            );
          })}
        </svg>
        <ul className="grid gap-2">
          {states.map((s) => {
            const on = filters.state === s.label;
            const dim = !live.has(s.label);
            const mtLive = liveMt(s.label);
            const trucks = rows.filter((r) => r.state === s.label).length;
            return (
              <li key={s.label}>
                <button
                  type="button"
                  onClick={() => onToggle("state", s.label)}
                  aria-pressed={on}
                  className={
                    "flex w-full items-center justify-between gap-3 rounded-[12px] border px-3.5 py-2.5 text-left transition-[background-color,border-color,opacity] " +
                    (on ? "border-ink bg-ink text-white" : "border-line-2 bg-card text-ink hover:border-ink-3") +
                    (dim ? " opacity-40" : "")
                  }
                >
                  <span>
                    <span className="block font-semibold">{s.label}</span>
                    <span className={"t-micro " + (on ? "text-[#bfd9cf]" : "text-ink-3")}>
                      {s.sub}, {dim ? s.trucks : trucks} {(dim ? s.trucks : trucks) === 1 ? "truck" : "trucks"}
                    </span>
                  </span>
                  <span className="font-semibold t-num">{q(dim ? s.value : mtLive)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5 sm:justify-end">
        <span className="mr-1 t-small text-ink-3">Regions</span>
        {regions.map((r) => {
          const on = filters.region === r.label;
          return (
            <button
              key={r.label}
              type="button"
              onClick={() => onToggle("region", r.label)}
              aria-pressed={on}
              className={
                "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 t-small font-medium transition-colors " +
                (on ? "border-ink bg-ink text-white" : "border-line-2 text-ink hover:border-ink-3")
              }
            >
              <span className="size-2.5 rounded-[3px]" style={{ background: REGION_COLOR[r.label as Region] }} />
              Show {r.label} {q(r.value)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
