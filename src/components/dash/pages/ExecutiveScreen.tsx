"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import {
  ATTENTION,
  CONTRACTS,
  CONTRACT_TOTAL,
  DAY,
  DAY_LABELS,
  DISPATCH,
  DISPATCH_DAILY,
  FG,
  LINES,
  MAINT_MONTH,
  PLANT,
  PRICE,
  PRICE_CONTRACT,
  PRICE_MONTHS,
  PRICE_SPOT,
  PROD_DAILY,
  RAW,
  RAW_TOTAL,
  RAW_WARN_DAYS,
  SALES,
  YIELD_DAILY,
} from "@/content/sample";
import { BarList, ColumnChart, LineChart, Meter, num } from "@/components/charts";
import { Money, useSeesValues } from "@/components/page/AppFrame";
import { ConsolePage, DataTable, KpiTile, ToolbarGroup, Widget, WidgetGrid, type Tone } from "@/components/console/Widget";
import { AlarmList, Gauge, Heatmap, LINE_COLOR, StackedColumns, type Alarm } from "@/components/console/charts";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { StatusChip } from "@/components/ui/StatusChip";
import { EASE_OUT } from "@/lib/motion";
import { ActiveChip, BY_DAY, DAILY_PLAN, DayStepper, sum, type Fig } from "./production-widgets";

/* ------------------------------------------------------------ helpers */

const N = DAY.dayOfMonth; // days in the month so far
const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** 1 November 2026 is a Sunday. Day is 1-based. */
const dayName = (d: number) => `${WEEKDAY[(d - 1) % 7]} ${d} Nov`;
const DISPATCH_CR = DISPATCH_DAILY.map((mt, i) => (i === N - 1 ? DISPATCH.valueCr : (mt * 1000 * SALES.avgPrice) / 1e7));
const PLAN_UTIL = (DAILY_PLAN / PLANT.capacity) * 100;
const YIELD_TARGET = 95;
const sumTo = (a: number[], d: number) => a.slice(0, d).reduce((x, y) => x + y, 0);

/** A figure that rolls to its new value. */
function Rolling({ value, digits = 0 }: { value: number; digits?: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (reduce) {
      const id = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(id);
    }
    const c = animate(shown, value, { duration: 0.6, ease: EASE_OUT, onUpdate: setShown });
    return () => c.stop();
    // only re-run when the target changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);
  return <>{num(shown, digits)}</>;
}

/** Change against the day before, for a KPI tile: arrow and words, never colour alone. */
function change(now: number, before: number, opts: { pct?: boolean; unit?: string; digits?: number; higherIsBetter?: boolean } = {}) {
  const { pct = false, unit = "", digits = 1, higherIsBetter = true } = opts;
  const d = pct && Math.abs(before) > 0 ? ((now - before) / before) * 100 : now - before;
  if (Math.abs(d) < 0.05) return { text: "Same as the day before", dir: "flat" as const, tone: "neutral" as Tone };
  const up = d > 0;
  return {
    text: `${up ? "Up" : "Down"} ${num(Math.abs(d), digits)}${pct ? "%" : unit} on the day before`,
    dir: up ? ("up" as const) : ("down" as const),
    tone: (up === higherIsBetter ? "good" : "warn") as Tone,
  };
}
const note = (text: ReactNode) => ({ text, dir: "flat" as const, tone: "neutral" as Tone });

/* ------------------------------------------------------------ day picker */

function DayStrip({ day, setDay }: { day: number; setDay: (d: number) => void }) {
  const max = Math.max(...PROD_DAILY);
  return (
    <div>
      <div className="flex h-20 items-end gap-[3px]" role="radiogroup" aria-label="Production day">
        {PROD_DAILY.map((v, i) => {
          const d = i + 1;
          const on = d === day;
          return (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`${dayName(d)}, ${num(v, 1)} MT`}
              title={`${dayName(d)}, ${num(v, 1)} MT`}
              onClick={() => setDay(d)}
              className="group relative flex h-full min-w-0 flex-1 items-end"
            >
              <span
                className={"block w-full rounded-t-[3px] transition-colors duration-200 " + (on ? "bg-[var(--color-pet)]" : "bg-[#c6dccd] group-hover:bg-[#8fbfa0]")}
                style={{ height: `${(v / max) * 100}%` }}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between t-micro text-ink-3 t-num">
        <span>1 Nov</span>
        <span className="font-semibold text-ink">{dayName(day)}</span>
        <span>{N} Nov</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ detail panel */

type CardId = "prod" | "yield" | "util" | "dispatch" | "value" | "fg" | "raw" | "contracts" | "free" | "price";

function Fact({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="rounded-[12px] bg-paper p-3.5">
      <p className="t-small text-ink-3">{k}</p>
      <p className="mt-1 text-[1.15rem] font-semibold text-ink t-num">{v}</p>
    </div>
  );
}

function detailOf(id: CardId, day: number, setDay: (d: number) => void, sees: boolean): { title: string; href: string; link: string; body: ReactNode } {
  const i = day - 1;
  const best = PROD_DAILY.indexOf(Math.max(...PROD_DAILY));
  const worst = PROD_DAILY.indexOf(Math.min(...PROD_DAILY));
  const lines = BY_DAY[i];
  switch (id) {
    case "prod":
      return {
        title: "Net production through the month",
        href: "/dashboards/production",
        link: "Open production and yield",
        body: (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
            <ColumnChart
              ariaLabel="Net production per day"
              data={PROD_DAILY.map((v, k) => ({ label: String(k + 1), value: v }))}
              unit="MT"
              height={220}
              showValues={false}
              target={{ value: PLANT.capacity, label: "Installed capacity" }}
              selected={i}
              onSelect={(k) => setDay(k + 1)}
            />
            <div className="grid content-start gap-3">
              <Fact k="Best day" v={`${dayName(best + 1)}, ${num(PROD_DAILY[best], 1)} MT`} />
              <Fact k="Lowest day" v={`${dayName(worst + 1)}, ${num(PROD_DAILY[worst], 1)} MT`} />
              <Fact k="Daily average" v={`${num(PLANT.mtd / N, 1)} MT`} />
            </div>
          </div>
        ),
      };
    case "yield":
      return {
        title: `Yield by line, ${dayName(day)}`,
        href: "/dashboards/production",
        link: "Open production and yield",
        body: (
          <div className="grid gap-6 lg:grid-cols-2">
            <BarList
              ariaLabel="Yield by line"
              data={LINES.map((l, k) => ({ label: l.name, value: lines[k].yield })).sort((a, b) => a.value - b.value)}
              unit="%"
              format={(v) => num(v, 1)}
              max={100}
            />
            <LineChart
              ariaLabel="Plant yield per day"
              labels={DAY_LABELS}
              unit="%"
              min={92}
              height={180}
              format={(v) => num(v, 1)}
              series={[{ name: "Plant yield", color: "var(--color-pet)", values: YIELD_DAILY }]}
            />
          </div>
        ),
      };
    case "util":
      return {
        title: `How much of each line's capacity was used, ${dayName(day)}`,
        href: "/dashboards/production",
        link: "Open production and yield",
        body: (
          <BarList
            ariaLabel="Production against capacity by line"
            data={LINES.map((l, k) => ({ label: l.name, value: lines[k].net, ref: l.capacity, sub: `${num(lines[k].util, 1)}%` }))}
            unit="MT"
            format={(v) => num(v, 1)}
            refName="Installed capacity"
          />
        ),
      };
    case "dispatch":
      return {
        title: "Dispatched per day",
        href: "/dashboards/dispatch",
        link: "Open dispatch and logistics",
        body: (
          <ColumnChart
            ariaLabel="Dispatch per day"
            data={DISPATCH_DAILY.map((v, k) => ({ label: String(k + 1), value: v }))}
            unit="MT"
            height={220}
            showValues={false}
            selected={i}
            onSelect={(k) => setDay(k + 1)}
          />
        ),
      };
    case "value":
      return {
        title: "Dispatch value per day",
        href: "/dashboards/dispatch",
        link: "Open dispatch and logistics",
        body: sees ? (
          <ColumnChart
            ariaLabel="Dispatch value per day in crore"
            data={DISPATCH_CR.map((v, k) => ({ label: String(k + 1), value: v }))}
            unit="Cr"
            format={(v) => num(v, 2)}
            height={220}
            showValues={false}
            selected={i}
            onSelect={(k) => setDay(k + 1)}
          />
        ) : (
          <p className="flex items-center gap-2 text-ink-2">
            <Icon name="lock" size={16} /> Values are hidden for this role.
          </p>
        ),
      };
    case "fg":
      return {
        title: "Where the 1,000 MT of finished goods stands",
        href: "/dashboards/inventory",
        link: "Open inventory",
        body: (
          <BarList
            ariaLabel="Finished goods split"
            data={[
              { label: "Due on contracts", value: FG.committed },
              { label: "Free to sell", value: FG.free },
              { label: "On hold", value: FG.hold },
            ]}
            unit="MT"
            labelWidth="11em"
          />
        ),
      };
    case "raw":
      return {
        title: "Days of cover, by material",
        href: "/dashboards/inventory",
        link: "Open inventory",
        body: (
          <ul className="grid gap-4 sm:grid-cols-3">
            {RAW.map((r) => (
              <li key={r.name} className="rounded-[14px] border border-line-2 p-4">
                <p className="flex items-center justify-between font-semibold text-ink">
                  {r.name}
                  {r.low ? (
                    <StatusChip status="warn" icon="alert">
                      Low
                    </StatusChip>
                  ) : null}
                </p>
                <p className="mt-2 text-[1.6rem] font-semibold text-ink t-num">
                  {r.days} <span className="text-[0.95rem] font-medium text-ink-3">days</span>
                </p>
                <Meter value={r.days} max={20} label={`${r.name}, ${r.days} days of cover`} color={r.low ? "var(--color-warn)" : "var(--color-pet)"} className="mt-3" />
                <p className="mt-2 t-small text-ink-3">
                  {num(r.stock)} MT, using {num(r.perDay, 1)} MT a day. Warning below {RAW_WARN_DAYS} days.
                </p>
              </li>
            ))}
          </ul>
        ),
      };
    case "contracts":
      return {
        title: "Lifted against contracted, by customer",
        href: "/dashboards/contracts",
        link: "Open contracts and free stock",
        body: (
          <BarList
            ariaLabel="Lifted against contracted by customer"
            data={CONTRACTS.map((c) => ({ label: c.customer, value: c.lifted, ref: c.contracted, sub: `${c.pct}%` }))}
            unit="MT"
            refName="Contracted"
          />
        ),
      };
    case "free":
      return {
        title: "Free stock: what is left to sell",
        href: "/dashboards/contracts",
        link: "Check a sale on the contracts page",
        body: (
          <div className="flex flex-wrap items-center gap-3 text-[1.1rem] text-ink t-num">
            {(
              [
                ["Stock", FG.total],
                ["On hold", -FG.hold],
                ["Due this month", -FG.dueThisMonth],
              ] as const
            ).map(([k, v]) => (
              <span key={k} className="rounded-[12px] bg-paper px-4 py-3">
                <span className="block t-small text-ink-3">{k}</span>
                <span className="font-semibold">{v < 0 ? `− ${num(-v)}` : num(v)} MT</span>
              </span>
            ))}
            <Icon name="arrowRight" size={18} className="text-ink-3" />
            <span className="rounded-[12px] bg-[var(--color-pet)] px-4 py-3 text-white">
              <span className="block t-small text-[#cdeed8]">Free to sell</span>
              <span className="font-semibold">{num(FG.free)} MT</span>
            </span>
          </div>
        ),
      };
    case "price":
      return {
        title: "Contract price against spot, last 12 months",
        href: "/dashboards/contracts",
        link: "Open contracts and pricing",
        body: sees ? (
          <LineChart
            ariaLabel="Contract and spot price per kg"
            labels={PRICE_MONTHS}
            unit="₹/kg"
            min={84}
            height={200}
            format={(v) => num(v, 1)}
            series={[
              { name: "Contract", color: "var(--color-pet)", values: PRICE_CONTRACT },
              { name: "Spot", color: "#8a6d00", values: PRICE_SPOT, dashed: true },
            ]}
          />
        ) : (
          <p className="flex items-center gap-2 text-ink-2">
            <Icon name="lock" size={16} /> Prices are hidden for this role.
          </p>
        ),
      };
  }
}

/* ------------------------------------------------------------ flow ribbon */

function FlowRibbon({ prod, dispatched, valueCr, isDay }: { prod: number; dispatched: number; valueCr: number; isDay: boolean }) {
  const reduce = useReducedMotion();
  const steps: { icon: IconName; k: string; v: ReactNode; href: string }[] = [
    { icon: "factory", k: "Made", v: <><Rolling value={prod} digits={isDay ? 1 : 0} /> MT</>, href: "/dashboards/production" },
    { icon: "box", k: "In stock", v: <>{num(FG.total)} MT</>, href: "/dashboards/inventory" },
    { icon: "truck", k: "Dispatched", v: <><Rolling value={dispatched} digits={0} /> MT</>, href: "/dashboards/dispatch" },
    { icon: "file", k: "Invoiced", v: <Money>₹<Rolling value={valueCr} digits={2} /> Cr</Money>, href: "/dashboards/sales" },
  ];
  return (
    <div className="relative rounded-[16px] bg-[var(--color-bottle)] p-[clamp(16px,1.6vw,22px)] text-[#eaf5ee] md:col-span-2 lg:col-span-12" data-covers="3:1">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-[family-name:var(--font-heading)] text-[1.02rem] font-semibold">From the line to the invoice</h3>
        <p className="t-micro text-[#9dbfb2]">{isDay ? "The day picked" : "Month to date"}. Open a step for its page.</p>
      </div>
      <ol className="relative mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <span aria-hidden className="pointer-events-none absolute top-1/2 right-[12%] left-[12%] hidden h-0.5 -translate-y-1/2 overflow-hidden bg-[rgb(255_255_255/0.12)] md:block">
          {reduce ? null : (
            <motion.span
              className="absolute inset-y-0 w-24 bg-[linear-gradient(90deg,transparent,var(--color-mint),transparent)]"
              animate={{ left: ["-10%", "100%"] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
            />
          )}
        </span>
        {steps.map((s) => (
          <li key={s.k} className="relative">
            <Link
              href={s.href}
              className="flex h-full items-center gap-3 rounded-[14px] bg-[var(--color-bottle-2)] p-3.5 text-[#f2f8ee] no-underline ring-1 ring-[rgb(255_255_255/0.08)] transition-colors hover:bg-[var(--color-bottle-3)]"
            >
              <Icon name={s.icon} size={20} className="shrink-0 text-mint" />
              <span>
                <span className="block t-small text-[#9dbfb2]">{s.k}</span>
                <span className="block text-[1.2rem] font-semibold t-num">{s.v}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------ lines */

function LineTiles({ lines }: { lines: (Fig & { id: number; name: string })[] }) {
  const [pick, setPick] = useState<number | null>(null);
  const low = Math.min(...lines.map((l) => l.yield));
  const l = pick ? lines.find((x) => x.id === pick) : null;
  return (
    <div>
      <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-5">
        {lines.map((x) => {
          const on = pick === x.id;
          return (
            <li key={x.id}>
              <button
                type="button"
                onClick={() => setPick(on ? null : x.id)}
                aria-expanded={on}
                className={"h-full w-full rounded-[14px] border p-3.5 text-left transition-colors " + (on ? "border-ink bg-paper" : "border-line-2 hover:border-ink-3")}
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                    <span className="size-2.5 rounded-[3px]" style={{ background: LINE_COLOR[x.id] }} />
                    {x.name}
                  </span>
                  {x.yield === low ? (
                    <StatusChip status="warn" icon="alert">
                      Lowest yield
                    </StatusChip>
                  ) : null}
                </span>
                <span className="mt-2 block text-[1.4rem] leading-none font-semibold text-ink t-num">
                  {num(x.net, 1)} <span className="text-[0.85rem] font-medium text-ink-3">MT</span>
                </span>
                <Meter value={x.util} max={100} label={`${x.name} capacity used ${x.util}%`} className="mt-3" />
                <span className="mt-2 flex flex-wrap justify-between gap-x-3 t-small text-ink-3 t-num">
                  <span>{num(x.util, 1)}% used</span>
                  <span>Yield {num(x.yield, 1)}%</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <AnimatePresence initial={false}>
        {l ? (
          <motion.div
            key={l.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="mt-3 grid gap-3 rounded-[14px] bg-paper p-3 sm:grid-cols-4">
              <Fact k={`${l.name}, material in`} v={`${num(l.input, 1)} MT`} />
              <Fact k="Grade 1" v={`${num(l.g1, 1)} MT`} />
              <Fact k="Grade 2 and reprocess" v={`${num(l.g2 + l.reprocess, 1)} MT`} />
              <Fact k="Lost" v={`${num(l.loss, 1)} MT`} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------ attention */

const WHY: Record<string, { why: string; act: string }> = {
  "/dashboards/inventory": { why: "Chips use is 66.5 MT a day against 399 MT in stock.", act: "Raise a purchase this week, or slow chip-heavy grades." },
  "/dashboards/contracts": { why: "Grade 2 due this month is more than Grade 2 stock and planned output.", act: "Move 30 MT of a Grade 2 order into December, or offer Grade 1." },
  "/dashboards/production": { why: "Line 3 lost 1.2 MT and sent 1.8 MT to reprocess yesterday.", act: "Check the screen pack and the dryer on Line 3." },
  "/breakdowns/control-room": { why: "Electrical arrived after the 15-minute limit 5 times this month.", act: "Review on-call cover for the B shift." },
};

function Attention() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="grid items-start gap-2 lg:grid-cols-2" data-covers="3.1:12 3.1:14">
      {ATTENTION.map((a, i) => {
        const on = open === i;
        const w = WHY[a.href];
        return (
          <li key={a.text} className="overflow-hidden rounded-[12px] border border-line-2">
            <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-start gap-3 p-3 text-left t-small text-ink">
              <Icon name="alert" size={17} className={"mt-0.5 shrink-0 " + (a.status === "critical" ? "text-critical-ink" : "text-warn-ink")} />
              <span className="flex-1">
                <span className="sr-only">{a.status === "critical" ? "Act now: " : "Watch: "}</span>
                {a.text}
              </span>
              <Icon name="chevronDown" size={16} className={"mt-0.5 shrink-0 text-ink-3 transition-transform " + (on ? "rotate-180" : "")} />
            </button>
            <AnimatePresence initial={false}>
              {on && w ? (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
                  <div className="space-y-1.5 border-t border-line-2 bg-paper px-3.5 py-3 t-small">
                    <p className="text-ink-2">
                      <span className="font-semibold text-ink">Why: </span>
                      {w.why}
                    </p>
                    <p className="text-ink-2">
                      <span className="font-semibold text-ink">Next: </span>
                      {w.act}
                    </p>
                    <Link href={a.href} className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-[var(--accent)] no-underline">
                      See the detail <Icon name="arrowRight" size={14} />
                    </Link>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </li>
        );
      })}
      <li>
        <Link href="/breakdowns/control-room" className="flex items-center gap-3 rounded-[12px] bg-paper p-3 t-small text-ink no-underline">
          <Icon name="wrench" size={17} className="shrink-0 text-ink-2" />
          <span className="flex-1">{MAINT_MONTH.active} breakdowns open right now</span>
          <Icon name="chevronRight" size={16} className="shrink-0 text-ink-3" />
        </Link>
      </li>
    </ul>
  );
}

/* ------------------------------------------------------------ the screen */

export type Period = "day" | "mtd";

export function ExecutiveScreen({ after }: { after?: ReactNode }) {
  const [period, setPeriod] = useState<Period>("day");
  const [compare, setCompare] = useState<"month" | "year">("month");
  const [day, setDay] = useState<number>(N);
  const [open, setOpen] = useState<CardId | null>(null);
  const sees = useSeesValues();
  const i = day - 1;
  const isDay = period === "day";
  const chips = RAW.find((r) => r.name === "Chips")!;

  const prod = isDay ? PROD_DAILY[i] : sumTo(PROD_DAILY, day);
  const yieldPct = YIELD_DAILY[i];
  const util = (PROD_DAILY[i] / PLANT.capacity) * 100;
  const utilShown = isDay ? util : (prod / (PLANT.capacity * day)) * 100;
  const dispatched = isDay ? DISPATCH_DAILY[i] : sumTo(DISPATCH_DAILY, day);
  const valueCr = isDay ? DISPATCH_CR[i] : sumTo(DISPATCH_CR, day);

  const lines = LINES.map((l, k) => ({ id: l.id, name: l.name, ...(isDay ? BY_DAY[i][k] : sum(BY_DAY.slice(0, day).map((d) => d[k]))) }));
  const lowLine = lines.reduce((a, b) => (b.yield < a.yield ? b : a));

  const brief = isDay
    ? `${dayName(day)}: ${num(prod, 1)} MT made, ${num(util, 0)}% of capacity, yield ${num(yieldPct, 1)}%. ${num(dispatched)} MT dispatched.`
    : `1 to ${day} Nov: ${num(prod)} MT made, ${num(dispatched)} MT dispatched. ${compare === "month" ? "Up 2.5% on the same days last month." : "Up 11.3% on the same period last year."}`;
  const compareNote = compare === "month" ? "Up 2.5% on the same days last month" : "Up 11.3% on the same period last year";

  const tile = (id: CardId) => ({ onClick: () => setOpen(open === id ? null : id), selected: open === id });

  const alarms: Alarm[] = [
    {
      tone: "bad",
      title: "Grade 2 over-committed by 30 MT",
      detail: "Due this month is more than Grade 2 stock and planned output.",
      href: "/dashboards/contracts",
    },
    {
      tone: chips.days < RAW_WARN_DAYS ? "warn" : "ok",
      title: `Chips at ${chips.days} days of cover`,
      detail: `Warning below ${RAW_WARN_DAYS} days. ${num(chips.stock)} MT in stock.`,
      href: "/dashboards/inventory",
    },
    {
      tone: lowLine.yield < 94 ? "warn" : "ok",
      title: `${lowLine.name} yield ${num(lowLine.yield, 1)}%, the lowest`,
      detail: isDay ? dayName(day) : `1 to ${day} Nov`,
      href: "/dashboards/production",
    },
    {
      tone: MAINT_MONTH.active > 0 ? "warn" : "ok",
      title: `${MAINT_MONTH.active} breakdowns open`,
      detail: `Electrical: 5 late responses this month.`,
      href: "/breakdowns/control-room",
    },
    {
      tone: yieldPct >= YIELD_TARGET ? "ok" : "warn",
      title: `Plant yield ${num(yieldPct, 1)}%`,
      detail: `${yieldPct >= YIELD_TARGET ? "At or above" : "Under"} the ${YIELD_TARGET}% mark, ${dayName(day)}.`,
      href: "/dashboards/production",
    },
    {
      tone: util >= PLAN_UTIL ? "ok" : "warn",
      title: `Capacity used ${num(util, 1)}%`,
      detail: `${util >= PLAN_UTIL ? "On or above" : "Under"} the daily plan of ${DAILY_PLAN} MT, ${dayName(day)}.`,
      href: "/dashboards/production",
    },
    {
      tone: "ok",
      title: `Free stock ${num(FG.free)} MT`,
      detail: "Stock less hold less due this month.",
      href: "/dashboards/contracts",
    },
  ];
  const order = { bad: 0, warn: 1, ok: 2 };
  alarms.sort((a, b) => order[a.tone] - order[b.tone]);

  const stack = LINES.map((l) => ({ name: l.name, color: LINE_COLOR[l.id], values: BY_DAY.map((d) => d[l.id - 1].net) }));
  const utilGrid = LINES.map((l) => BY_DAY.map((d) => d[l.id - 1].util));
  const d = open ? detailOf(open, day, setDay, sees) : null;

  return (
    <ConsolePage
      title="Executive daily MIS"
      line="The health of the PET Chips business on one screen, every morning. No more opening several ERP reports or waiting for a summary made by hand."
      who="Promoters, Directors, CEO, CFO and senior management."
      when="The production day closes, and again whenever fresh data arrives."
      why="One place to see production, stock, contracts, dispatch and breakdowns together."
      tips={[
        "Pick a day on the strip or the chart: every figure follows.",
        "Open a tile to see the detail behind it.",
        "Change View as to Plant head: money values lock.",
      ]}
      toolbar={
        <>
          <ToolbarGroup label="Period">
            <Segmented
              label="Period"
              size="sm"
              value={period}
              onChange={setPeriod}
              options={[
                { value: "day", label: "One day" },
                { value: "mtd", label: "Month to date" },
              ]}
            />
          </ToolbarGroup>
          {period === "mtd" ? (
            <ToolbarGroup label="Compare with">
              <Segmented
                label="Compare with"
                size="sm"
                value={compare}
                onChange={setCompare}
                options={[
                  { value: "month", label: "Last month" },
                  { value: "year", label: "Last year" },
                ]}
              />
            </ToolbarGroup>
          ) : null}
          <ToolbarGroup label={isDay ? "Day" : "Up to"}>
            <DayStepper day={i} setDay={(k) => setDay(k + 1)} max={N - 1} label={dayName(day)} />
          </ToolbarGroup>
          <span className="flex flex-wrap items-center gap-2 lg:ml-auto">
            {day !== N ? (
              <ActiveChip onClear={() => setDay(N)} clearLabel="Go back to the latest day">
                {dayName(day)}
              </ActiveChip>
            ) : (
              <span className="t-small text-ink-3">Latest day, {DAY.production}</span>
            )}
          </span>
        </>
      }
      after={after}
    >
      <WidgetGrid>
        {/* day picker and briefing */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Pick a production day"
          sub="Net production per day. Every figure on the page follows the day you pick."
          info="Each bar is one day's net production. Click any day from 1 to 25 November and the tiles, briefing, flow, lines and alarms all change to that day."
          covers="3.1:13"
        >
          <DayStrip day={day} setDay={setDay} />
        </Widget>
        <Widget
          className="md:col-span-2 lg:col-span-4"
          title="The morning briefing"
          sub={isDay ? dayName(day) : `Month to date, against ${compare === "month" ? "last month" : "last year"}`}
          info="One sentence that sums up the day, written from the same figures as the tiles. It is what the morning email opens with."
          covers="3:1 3.1:15"
        >
          <div aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={brief}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="text-[1.12rem] leading-snug text-ink"
              >
                {brief}
              </motion.p>
            </AnimatePresence>
          </div>
        </Widget>

        {/* ten tiles */}
        <div className="grid gap-[clamp(12px,1.2vw,18px)] sm:grid-cols-2 md:col-span-2 lg:col-span-12 lg:grid-cols-4">
          <KpiTile
            {...tile("prod")}
            className="sm:col-span-2"
            label={isDay ? "Net production" : "Net production, month to date"}
            value={<Rolling value={prod} digits={isDay ? 1 : 0} />}
            unit="MT"
            delta={isDay ? (i > 0 ? change(PROD_DAILY[i], PROD_DAILY[i - 1], { pct: true }) : note("First day of the month")) : { text: compareNote, dir: "up", tone: "good" }}
            spark={PROD_DAILY}
            status={isDay ? (prod >= DAILY_PLAN ? { tone: "good", text: "On plan" } : { tone: "warn", text: "Under plan" }) : undefined}
            covers="3.1:1 3.1:3 3.1:13"
          />
          <KpiTile
            {...tile("yield")}
            label="Yield"
            value={<Rolling value={yieldPct} digits={1} />}
            unit="%"
            delta={i > 0 ? change(yieldPct, YIELD_DAILY[i - 1], { unit: " points" }) : note("First day of the month")}
            status={yieldPct >= YIELD_TARGET ? { tone: "good", text: "Good" } : { tone: "warn", text: "Watch" }}
            spark={YIELD_DAILY}
            covers="3.1:2"
          />
          <KpiTile
            {...tile("util")}
            label="Capacity used"
            value={<Rolling value={utilShown} digits={1} />}
            unit="%"
            delta={isDay && i > 0 ? change(util, (PROD_DAILY[i - 1] / PLANT.capacity) * 100, { unit: " points" }) : note(`Plan ${num(PLAN_UTIL, 1)}%`)}
            target={{ pct: utilShown, label: `of ${PLANT.capacity} MT a day, five lines` }}
          />
          <KpiTile
            {...tile("dispatch")}
            label={isDay ? "Dispatched" : "Dispatched, month to date"}
            value={<Rolling value={dispatched} />}
            unit="MT"
            delta={isDay ? (day === N ? note(`${DISPATCH.trucks} trucks`) : i > 0 ? change(DISPATCH_DAILY[i], DISPATCH_DAILY[i - 1], { pct: true }) : note("First day of the month")) : note(`1 to ${day} Nov`)}
            spark={DISPATCH_DAILY}
            covers="3.1:4"
          />
          <KpiTile
            {...tile("value")}
            label={isDay ? "Dispatch value" : "Dispatch value, month to date"}
            value={
              <Money>
                ₹<Rolling value={valueCr} digits={2} /> Cr
              </Money>
            }
            delta={note(<Money>Average ₹{num(SALES.avgPrice, 2)} a kg</Money>)}
            covers="3.1:5"
          />
          <KpiTile
            {...tile("fg")}
            label="Finished goods stock"
            value={num(FG.total)}
            unit="MT"
            delta={note(`${FG.hold} MT on hold. As of today`)}
            covers="3.1:6 3.1:7"
          />
          <KpiTile
            {...tile("raw")}
            label="Raw material stock"
            value={num(RAW_TOTAL)}
            unit="MT"
            delta={note(`Chips at ${chips.days} days of cover`)}
            status={{ tone: "warn", text: "Chips low" }}
            covers="3.1:7"
          />
          <KpiTile
            {...tile("contracts")}
            label="Lifted and outstanding"
            value={`${num(CONTRACT_TOTAL.lifted)} / ${num(CONTRACT_TOTAL.outstanding)}`}
            unit="MT"
            target={{ pct: CONTRACT_TOTAL.pct, label: `${CONTRACT_TOTAL.pct}% of ${num(CONTRACT_TOTAL.contracted)} MT contracted` }}
            covers="3.1:8 3.1:9"
          />
          <KpiTile
            {...tile("free")}
            label="Free stock for sale"
            value={num(FG.free)}
            unit="MT"
            delta={note(`${num(FG.total)} stock − ${FG.hold} on hold − ${FG.dueThisMonth} due this month. Not yet promised to anyone`)}
            status={{ tone: "good", text: "Free to sell" }}
            covers="3.1:10"
          />
          <KpiTile
            {...tile("price")}
            className="sm:col-span-2"
            label="Contract vs spot price"
            value={
              <Money>
                ₹{num(PRICE.contract, 2)} vs ₹{num(PRICE.spot, 2)}
              </Money>
            }
            unit={sees ? "a kg" : undefined}
            delta={sees ? { text: `Contracts ${num(PRICE.diffPct, 1)}% below spot`, dir: "down", tone: "warn" } : note(<Money>Contracts below spot</Money>)}
            covers="3.1:11"
          />
        </div>

        {/* the detail behind the open tile */}
        <div className="md:col-span-2 lg:col-span-12">
          <AnimatePresence initial={false} mode="wait">
            {d ? (
              <motion.div key={open} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
                <Widget
                  title={d.title}
                  info="The detail behind the tile you opened. Click the tile again to close it, or follow the link for the full page."
                  actions={
                    <button type="button" onClick={() => setOpen(null)} className="rounded-[8px] px-2 py-1 t-small font-semibold text-ink-2 hover:bg-paper-2 hover:text-ink">
                      Close detail
                    </button>
                  }
                >
                  <Link href={d.href} className="mb-4 inline-flex min-h-9 items-center gap-1.5 t-small font-semibold text-[var(--accent)] no-underline">
                    {d.link}
                    <Icon name="arrowRight" size={15} />
                  </Link>
                  {d.body}
                </Widget>
              </motion.div>
            ) : (
              <p className="flex items-center justify-center gap-2 rounded-[14px] border border-dashed border-line p-3 t-small text-ink-3">
                <Icon name="hand" size={15} /> Open any tile to see the detail behind it, right here.
              </p>
            )}
          </AnimatePresence>
        </div>

        {/* plant trend */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Plant production by line, per day"
          sub={`MT. Dashed line: daily plan of ${DAILY_PLAN} MT. Click a day to pick it.`}
          info={`Each column is one day's net production, split by line. The dashed line is the month's plan of ${num(PLANT.monthPlan)} MT spread over ${DAY.daysInMonth} days. Switch lines on and off with the legend.`}
          table={
            <DataTable
              caption="Plant production by line, per day"
              rowKey={(r) => String(r.i)}
              maxHeight={280}
              rows={DAY_LABELS.map((_, k) => ({ i: k }))}
              columns={[
                { key: "i", label: "Day", render: (r) => dayName(r.i + 1), sort: (r) => r.i },
                ...stack.map((s) => ({ key: s.name, label: s.name, align: "right" as const, render: (r: { i: number }) => num(s.values[r.i], 1), sort: (r: { i: number }) => s.values[r.i] })),
                { key: "t", label: "Plant", align: "right" as const, render: (r: { i: number }) => num(PROD_DAILY[r.i], 1), sort: (r: { i: number }) => PROD_DAILY[r.i] },
              ]}
            />
          }
          csv={{
            name: "plant-production-by-line",
            headers: ["Day", ...stack.map((s) => `${s.name} (MT)`), "Plant (MT)"],
            rows: DAY_LABELS.map((_, k) => [dayName(k + 1), ...stack.map((s) => s.values[k]), PROD_DAILY[k]]),
          }}
        >
          <StackedColumns
            caption="Net production per day, by line, with the daily plan"
            labels={DAY_LABELS}
            series={stack}
            unit=" MT"
            height={250}
            target={{ value: DAILY_PLAN, label: `Daily plan ${DAILY_PLAN} MT` }}
            selected={i}
            onSelect={(k) => {
              if (k != null) setDay(k + 1);
            }}
            tickEvery={2}
          />
        </Widget>

        {/* gauges */}
        <Widget
          className="md:col-span-2 lg:col-span-4"
          title="Against the mark"
          sub={isDay ? dayName(day) : `1 to ${day} Nov`}
          info={`Capacity used is net production over installed capacity (${PLANT.capacity} MT a day); the tick is the daily plan, ${num(PLAN_UTIL, 1)}%. Yield is output over input; the tick is ${YIELD_TARGET}%.`}
        >
          <div className="grid grid-cols-2 gap-4">
            {(
              [
                ["Capacity used", utilShown, PLAN_UTIL],
                ["Yield", yieldPct, YIELD_TARGET],
              ] as const
            ).map(([label, v, t]) => {
              const ok = v >= t;
              return (
                <div key={label} className="flex flex-col items-center">
                  <Gauge value={v} target={t} label={label} tone={ok ? "var(--color-pet)" : "var(--color-warn)"} />
                  <p className={"mt-2 inline-flex items-center gap-1 t-micro font-semibold " + (ok ? "text-[var(--color-good-ink)]" : "text-[var(--color-warn-ink)]")}>
                    <Icon name={ok ? "check" : "alert"} size={12} />
                    {ok ? "On the mark" : `${num(t - v, 1)} points under`}
                  </p>
                </div>
              );
            })}
          </div>
          <ul className="mt-4 divide-y divide-line-2 border-t border-line-2 t-small">
            {[
              ["Daily plan", `${DAILY_PLAN} MT`],
              ["Made", `${num(isDay ? prod : prod / day, 1)} MT${isDay ? "" : " a day"}`],
              ["Lowest yield line", `${lowLine.name}, ${num(lowLine.yield, 1)}%`],
            ].map(([a, b]) => (
              <li key={a} className="flex justify-between gap-3 py-2">
                <span className="text-ink-2">{a}</span>
                <span className="font-semibold text-ink t-num">{b}</span>
              </li>
            ))}
          </ul>
        </Widget>

        <FlowRibbon prod={prod} dispatched={dispatched} valueCr={valueCr} isDay={isDay} />

        <div className="flex min-w-0 flex-col gap-[clamp(12px,1.2vw,18px)] md:col-span-2 lg:col-span-8">
          {/* five lines */}
          <Widget
            title="Five lines at a glance"
            sub={`${isDay ? dayName(day) : `1 to ${day} Nov`}. Open a line to see where its material went.`}
            info="Each line's net production, how much of its capacity it used and its yield. The lowest yield is marked."
            covers="3.1:1 3.1:2 3.1:3"
            csv={{
              name: "five-lines",
              headers: ["Line", "Net (MT)", "Capacity used %", "Yield %"],
              rows: lines.map((l) => [l.name, Math.round(l.net * 10) / 10, l.util, l.yield]),
            }}
          >
            <LineTiles lines={lines} />
          </Widget>
          {/* heatmap */}
          <Widget
            className="flex-1"
            title="Capacity used by line and day"
            sub="Per cent. Darker is fuller. Click a cell to pick that day."
            info="Each cell is one line on one day: net production over the line's installed capacity. Pale cells are days a line ran well under capacity."
            table={
              <DataTable
                caption="Capacity used by line and day"
                rowKey={(r) => String(r.i)}
                maxHeight={280}
                rows={DAY_LABELS.map((_, k) => ({ i: k }))}
                columns={[
                  { key: "i", label: "Day", render: (r) => dayName(r.i + 1), sort: (r) => r.i },
                  ...LINES.map((l) => ({ key: l.name, label: l.name, align: "right" as const, render: (r: { i: number }) => `${num(utilGrid[l.id - 1][r.i], 1)}%`, sort: (r: { i: number }) => utilGrid[l.id - 1][r.i] })),
                ]}
              />
            }
            csv={{
              name: "capacity-used-by-line-and-day",
              headers: ["Line", ...DAY_LABELS.map((_, k) => dayName(k + 1))],
              rows: LINES.map((l) => [l.name, ...utilGrid[l.id - 1]]),
            }}
          >
            <Heatmap
              caption="Capacity used by line and day"
              rows={LINES.map((l) => l.name)}
              cols={DAY_LABELS}
              values={utilGrid}
              format={(v) => num(v, 1)}
              unit="%"
              colEvery={2}
              selected={null}
              onSelect={(cell) => {
                if (cell) setDay(cell.c + 1);
              }}
            />
            <p className="mt-3 t-small text-ink-2">
              Day picked: <strong className="text-ink">{dayName(day)}</strong>, plant {num(util, 1)}% of capacity.
            </p>
          </Widget>
        </div>
        <div className="min-w-0 md:col-span-2 lg:col-span-4">
          {/* alarms */}
          <Widget
            className="h-full"
            title="Needs attention"
            sub="Checks run every morning. Open one for its page."
            info="Each check has a status: Act now, Watch or OK. The ones about the day follow the day you pick."
          >
            <AlarmList items={alarms} />
          </Widget>
        </div>

        {/* attention with reasons */}
        <Widget
          className="md:col-span-2 lg:col-span-12"
          title="Why, and what to do next"
          sub="Open an item for the reason and a next step"
          info="The same items as the alarms, each with the reason behind it, a suggested next step and a link to the page that shows the detail."
        >
          <Attention />
        </Widget>
      </WidgetGrid>
    </ConsolePage>
  );
}
