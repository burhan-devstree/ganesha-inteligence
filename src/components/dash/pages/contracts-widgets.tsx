"use client";

/** The availability check, customer panel, what-if and small widgets for the contracts console. */

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CONTRACTS, DAY, DISPATCHES, FREE_BY_GRADE, PRICE, freeFor, type GradeName } from "@/content/sample";
import { Meter, num } from "@/components/charts";
import { Money } from "@/components/page/AppFrame";
import { EASE_OUT } from "@/lib/motion";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { StatusChip } from "@/components/ui/StatusChip";
import { useState } from "react";
import { AnimatedNumber, HATCH_GREY, HATCH_RED, TryThis } from "./contracts-sales-kit";

export const MONTHS = [DAY.month, DAY.nextMonth, DAY.monthAfter] as const;

/** Contract numbers and terms behind each customer. Sample, consistent with CONTRACTS. */
export const CONTRACT_INFO: Record<string, { no: string; product: string; price: number; period: string }> = {
  "Customer A": { no: "SC-26-0147", product: "Bottle grade, food", price: 93.5, period: "Jul 2026 to Jan 2027" },
  "Customer B": { no: "SC-26-0152", product: "Bottle grade, non-food", price: 91.5, period: "Aug 2026 to Jan 2027" },
  "Customer C": { no: "SC-26-0139", product: "Sheet grade", price: 91.0, period: "Jun 2026 to Dec 2026" },
  "Customer D": { no: "SC-26-0161", product: "Filament grade", price: 92.5, period: "Oct 2026 to Mar 2027" },
  "Customer E": { no: "SC-26-0144", product: "Fibre grade", price: 86.0, period: "Jul 2026 to Dec 2026" },
};

export type Month = 0 | 1 | 2;

/** Outstanding quantity per customer, by the month it falls due. Sums to DUE_BY_MONTH and CONTRACTS. */
export const DUE_SPLIT: Record<string, [number, number, number]> = {
  "Customer A": [200, 800, 400],
  "Customer B": [150, 550, 300],
  "Customer C": [200, 500, 200],
  "Customer D": [100, 600, 400],
  "Customer E": [50, 150, 0],
};

export const gradeOf = (customer: string): GradeName => (CONTRACT_INFO[customer]?.product === "Fibre grade" ? "Grade 2" : "Grade 1");

/* --------------------------------------------------------- the calculator */

export function Calculator({
  grade,
  setGrade,
  qty,
  setQty,
  month,
  setMonth,
}: {
  grade: GradeName;
  setGrade: (g: GradeName) => void;
  qty: number;
  setQty: (n: number) => void;
  month: Month;
  setMonth: (m: Month) => void;
}) {
  const reduce = useReducedMotion();
  const g = FREE_BY_GRADE[grade];
  const opening = month === 0 ? g.opening : freeFor(grade, (month - 1) as Month);
  const prod = g.production[month];
  const due = g.due[month];
  const free = freeFor(grade, month);
  const supply = opening + prod;
  const ok = qty <= free;
  const short = qty - Math.max(free, 0);
  const later = ([0, 1, 2] as const).find((x) => x > month && freeFor(grade, x) >= qty);
  const scale = Math.max(supply, qty, 1) * 1.04;
  const w = (v: number) => `${(Math.max(0, v) / scale) * 100}%`;
  const t = reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT };
  const sliderMax = Math.max(500, Math.ceil((supply * 1.2) / 100) * 100);
  const key = `${grade}-${qty}-${month}-${ok}`;

  return (
    <div>
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        {/* the question */}
        <div className="border-b border-line-2 pb-6 xl:border-r xl:border-b-0 xl:pr-8 xl:pb-0">
          <p className="max-w-[42ch] text-ink-2">
            Check a sale before promising it. The answer counts stock, expected production and what is
            already promised to customers.
          </p>
          <div className="mt-6 space-y-5">
            <div>
              <p className="mb-2 t-small font-medium text-ink-2">Grade</p>
              <Segmented
                label="Grade"
                value={grade}
                onChange={setGrade}
                options={[
                  { value: "Grade 1", label: "Grade 1" },
                  { value: "Grade 2", label: "Grade 2" },
                ]}
              />
            </div>
            <div>
              <label htmlFor="calc-qty" className="mb-2 block t-small font-medium text-ink-2">
                Quantity
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="calc-qty"
                  data-calc="qty"
                  type="number"
                  min={0}
                  step={10}
                  value={qty}
                  onChange={(e) => setQty(Math.max(0, Number(e.target.value) || 0))}
                  className="h-14 w-36 rounded-[12px] border border-line bg-card px-4 text-[1.4rem] font-semibold text-ink t-num focus-visible:outline-2 focus-visible:outline-[var(--color-pet)]"
                />
                <span className="text-ink-3">MT</span>
                <div className="flex flex-wrap gap-1.5">
                  {[50, 100, 250, 500].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQty(n)}
                      aria-pressed={qty === n}
                      className={
                        "min-h-9 rounded-full border px-3 t-small font-medium transition-colors " +
                        (qty === n ? "border-ink bg-ink text-white" : "border-line-2 text-ink-2 hover:border-ink-3")
                      }
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={sliderMax}
                step={10}
                value={Math.min(qty, sliderMax)}
                onChange={(e) => setQty(Number(e.target.value))}
                aria-label="Quantity in MT"
                className="mt-4 w-full accent-[var(--color-pet)]"
              />
            </div>
            <div>
              <p className="mb-2 t-small font-medium text-ink-2">Month</p>
              <Segmented
                label="Month"
                value={String(month) as "0" | "1" | "2"}
                onChange={(v) => setMonth(Number(v) as Month)}
                options={[
                  { value: "0", label: `${DAY.month}, 5 days left` },
                  { value: "1", label: DAY.nextMonth },
                  { value: "2", label: DAY.monthAfter },
                ]}
              />
            </div>
            <TryThis>Drag the quantity, or switch the month, and watch the bars.</TryThis>
          </div>
        </div>

        {/* the answer */}
        <div className="flex flex-col pt-6 xl:pt-0 xl:pl-8">
          <div className={"rounded-[18px] p-5 transition-colors duration-500 " + (ok ? "bg-pet-soft" : "bg-[#fdecec]")}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={key}
                data-calc="answer"
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                aria-live="polite"
                className="flex flex-wrap items-start gap-4"
              >
                <span className={"grid size-12 shrink-0 place-items-center rounded-full text-white " + (ok ? "bg-[var(--color-pet)]" : "bg-critical")}>
                  <Icon name={ok ? "check" : "alert"} size={24} strokeWidth={2.4} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={"font-[family-name:var(--font-heading)] text-[clamp(2rem,3.4vw,3rem)] leading-none font-semibold tracking-[-0.02em] " + (ok ? "text-ink" : "text-critical-ink")}>
                    {ok ? "Available" : `Short by ${num(short)} MT`}
                  </p>
                  <p className="mt-2 max-w-[48ch] text-ink-2">
                    {ok
                      ? `${num(free - qty)} MT of ${grade} still free in ${MONTHS[month]} after this sale.`
                      : free > 0
                        ? `Only ${num(free)} MT of ${grade} is free in ${MONTHS[month]}.`
                        : `${grade} is already over-committed by ${num(-free)} MT in ${MONTHS[month]}.`}
                  </p>
                  {!ok ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ink">
                        {free > 0 ? `Offer ${num(free)} MT now` : "Nothing can be offered this month"}
                        {later !== undefined ? `, or the full ${num(qty)} MT in ${MONTHS[later]}.` : "."}
                      </span>
                      {later !== undefined ? (
                        <button
                          type="button"
                          data-calc="later"
                          onClick={() => setMonth(later)}
                          className="inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-ink px-3.5 t-small font-semibold text-white"
                        >
                          Try {MONTHS[later]}
                          <Icon name="arrowRight" size={15} />
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* the stock picture */}
          <div className="mt-6 flex-1" role="img" aria-label={`${grade} in ${MONTHS[month]}: ${num(opening)} MT to start, ${num(prod)} MT expected production, ${num(due)} MT already promised, ${num(free)} MT free. Request ${num(qty)} MT.`}>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between t-small text-ink-2">
                  <span>What there will be</span>
                  <span className="t-num text-ink">{num(supply)} MT</span>
                </div>
                <div className="relative mt-2 h-6">
                  <motion.span
                    className="absolute top-0 -translate-x-1/2 rounded-full bg-ink px-2 py-0.5 t-micro whitespace-nowrap text-white"
                    initial={false}
                    animate={{ left: `clamp(48px, ${w(Math.max(free, 0))}, calc(100% - 48px))` }}
                    transition={t}
                  >
                    Free {free < 0 ? "−" : ""}{num(Math.abs(free))} MT
                  </motion.span>
                </div>
                <div className="relative mt-1 h-12 overflow-hidden rounded-[10px] bg-paper">
                  <motion.div className="absolute inset-y-0 left-0 bg-[var(--color-pet)]" initial={false} animate={{ width: w(opening) }} transition={t} />
                  <motion.div className="absolute inset-y-0 bg-[var(--color-mint)]" initial={false} animate={{ left: w(opening), width: w(prod) }} transition={t} />
                  <motion.div
                    className="absolute inset-y-0 border-l-2 border-ink"
                    style={{ background: HATCH_GREY }}
                    initial={false}
                    animate={{ left: w(Math.max(free, 0)), width: w(Math.min(due, supply)) }}
                    transition={t}
                  />
                  <motion.div
                    aria-hidden
                    className="absolute inset-y-0 w-0 border-l-2 border-dashed border-ink"
                    initial={false}
                    animate={{ left: w(Math.max(free, 0)) }}
                    transition={t}
                  />
                </div>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 t-small text-ink-2">
                  <li className="flex items-center gap-1.5">
                    <span className="size-3 rounded-[3px] bg-[var(--color-pet)]" /> {month === 0 ? "Stock today" : "Carried in"} <b className="t-num font-semibold text-ink">{num(opening)}</b>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="size-3 rounded-[3px] bg-[var(--color-mint)]" /> Expected production <b className="t-num font-semibold text-ink">+{num(prod)}</b>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="size-3 rounded-[3px]" style={{ background: HATCH_GREY }} /> Already promised <b className="t-num font-semibold text-ink">−{num(due)}</b>
                  </li>
                </ul>
              </div>

              <div>
                <div className="flex justify-between t-small text-ink-2">
                  <span>This request</span>
                  <span className="t-num text-ink">{num(qty)} MT</span>
                </div>
                <div className="relative mt-2 h-12 overflow-hidden rounded-[10px] bg-paper">
                  <motion.div className="absolute inset-y-0 left-0 bg-[var(--color-pet)]" initial={false} animate={{ width: w(Math.min(qty, Math.max(free, 0))) }} transition={t} />
                  <motion.div
                    className="absolute inset-y-0"
                    style={{ background: HATCH_RED }}
                    initial={false}
                    animate={{ left: w(Math.max(free, 0)), width: w(ok ? 0 : short) }}
                    transition={t}
                  />
                  <motion.div
                    aria-hidden
                    className="absolute inset-y-0 w-0 border-l-2 border-dashed border-ink"
                    initial={false}
                    animate={{ left: w(Math.max(free, 0)) }}
                    transition={t}
                  />
                </div>
                <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 t-small text-ink-2">
                  <li className="flex items-center gap-1.5">
                    <span className="size-3 rounded-[3px] bg-[var(--color-pet)]" /> Covered <b className="t-num font-semibold text-ink">{num(Math.min(qty, Math.max(free, 0)))}</b>
                  </li>
                  {!ok ? (
                    <li className="flex items-center gap-1.5">
                      <span className="size-3 rounded-[3px]" style={{ background: HATCH_RED }} /> Short <b className="t-num font-semibold text-ink">{num(short)}</b>
                    </li>
                  ) : null}
                </ul>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------- customer panel */

export function CustomerPanel({ customer, onCheck }: { customer: string; onCheck: (c: string) => void }) {
  const c = CONTRACTS.find((x) => x.customer === customer)!;
  const info = CONTRACT_INFO[customer];
  const rows = DISPATCHES.filter((d) => d.customer === customer);
  const split = DUE_SPLIT[customer];
  return (
    <motion.div
      key={customer}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="h-full"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="t-h3 text-ink">{customer}</p>
          <p className="t-small text-ink-2">
            {info.no}, {info.product}, {info.period}
          </p>
        </div>
        <StatusChip status={c.pct >= 60 ? "good" : "warn"}>{c.pct >= 60 ? "On track" : "Slow to lift"}</StatusChip>
      </div>

      <div className="mt-5">
        <div className="flex justify-between t-small text-ink-2">
          <span>
            Lifted <b className="t-num text-ink">{num(c.lifted)}</b> of {num(c.contracted)} MT
          </span>
          <span className="t-num">{c.pct}%</span>
        </div>
        <Meter className="mt-2" value={c.lifted} max={c.contracted} label={`${c.pct}% lifted`} />
      </div>

      <p className="mt-5 t-small text-ink-3">Still to deliver, by month due</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {split.map((v, i) => (
          <div key={i} className="rounded-[12px] bg-card p-3">
            <p className="t-micro text-ink-3">{MONTHS[i]}</p>
            <p className="font-semibold text-ink t-num">{num(v)} MT</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[12px] bg-card p-3">
          <p className="t-micro text-ink-3">Contract price</p>
          <p className="font-semibold text-ink">
            <Money>₹{num(info.price, 2)} per kg</Money>
          </p>
        </div>
        <div className="rounded-[12px] bg-card p-3">
          <p className="t-micro text-ink-3">Against spot today</p>
          <p className="font-semibold text-ink">
            <Money>
              ₹{num(PRICE.spot - info.price, 2)} below spot
            </Money>
          </p>
        </div>
      </div>

      <p className="mt-5 t-small text-ink-3">Trucks and invoices, {DAY.productionShort}</p>
      {rows.length ? (
        <ul className="mt-1 divide-y divide-line-2">
          {rows.map((d) => (
            <li key={d.no} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 t-small">
              <span className="flex items-center gap-1.5 text-ink">
                <Icon name="truck" size={14} className="text-ink-3" />
                {d.truck}, {d.mt} MT
              </span>
              <span className="text-ink-2">Invoice {d.invoice}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 t-small text-ink-2">No truck on this day.</p>
      )}

      <button
        type="button"
        onClick={() => onCheck(customer)}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-ink px-4 font-semibold text-white"
      >
        <Icon name="search" size={16} />
        Check a new order for {customer}
      </button>
    </motion.div>
  );
}

/* --------------------------------------------------------------- what if */

export function WhatIf() {
  const [customer, setCustomer] = useState("Customer D");
  const [grade, setGrade] = useState<GradeName>("Grade 2");
  const [mt, setMt] = useState(250);
  const [months, setMonths] = useState<[boolean, boolean, boolean]>([false, true, true]);

  const rows = ([0, 1, 2] as const).map((m) => {
    const before = freeFor(grade, m);
    let added = 0;
    for (let k = 0; k <= m; k++) if (months[k]) added += mt;
    return { m, before, after: before - added, here: months[m] ? mt : 0 };
  });
  const worst = Math.min(...rows.map((r) => r.after));
  const top = Math.max(...rows.map((r) => r.before), 1);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)]">
      <div className="space-y-5">
        <label className="block">
          <span className="mb-2 block t-small font-medium text-ink-2">Customer</span>
          <select
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            className="h-11 w-full rounded-[10px] border border-line bg-card px-3 font-medium text-ink"
          >
            {[...CONTRACTS.map((c) => c.customer), "A new customer"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <div>
          <p className="mb-2 t-small font-medium text-ink-2">Grade</p>
          <Segmented
            label="Grade for the new contract"
            value={grade}
            onChange={setGrade}
            options={[
              { value: "Grade 1", label: "Grade 1" },
              { value: "Grade 2", label: "Grade 2" },
            ]}
          />
        </div>
        <label className="block">
          <span className="mb-2 flex justify-between t-small font-medium text-ink-2">
            <span>Quantity each month</span>
            <span className="text-ink t-num">{num(mt)} MT</span>
          </span>
          <input
            type="range"
            min={0}
            max={grade === "Grade 2" ? 600 : 6000}
            step={grade === "Grade 2" ? 10 : 100}
            value={mt}
            onChange={(e) => setMt(Number(e.target.value))}
            aria-label="Quantity each month in MT"
            className="w-full accent-[var(--color-pet)]"
          />
        </label>
        <div>
          <p className="mb-2 t-small font-medium text-ink-2">Delivery months</p>
          <div className="flex flex-wrap gap-2">
            {MONTHS.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={months[i]}
                onClick={() => setMonths((p) => p.map((v, k) => (k === i ? !v : v)) as [boolean, boolean, boolean])}
                className={
                  "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 t-small font-medium transition-colors " +
                  (months[i] ? "border-ink bg-ink text-white" : "border-line-2 text-ink-2 hover:border-ink-3")
                }
              >
                <Icon name={months[i] ? "check" : "plus"} size={14} />
                {name}
              </button>
            ))}
          </div>
        </div>
        <TryThis>Drag the quantity down until the warning clears.</TryThis>
      </div>

      <div>
        <div className="grid gap-3 md:grid-cols-3">
          {rows.map((r) => {
            const bad = r.after < 0;
            return (
              <div key={r.m} className={"rounded-[16px] border p-4 transition-colors duration-300 " + (bad ? "border-critical bg-[#fdecec]" : "border-line-2 bg-card")}>
                <p className="t-small text-ink-3">{MONTHS[r.m]}</p>
                <p className={"mt-1 text-[1.7rem] leading-none font-semibold " + (bad ? "text-critical-ink" : "text-ink")}>
                  {bad ? "−" : ""}
                  <AnimatedNumber value={Math.abs(r.after)} /> <span className="text-[0.95rem] font-medium text-ink-3">MT free</span>
                </p>
                <p className="mt-1.5 t-small text-ink-2">
                  Was {num(r.before)}
                  {r.here ? `, this contract takes ${num(r.here)}` : ""}
                </p>
                <div className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-paper-2">
                  <div className="absolute inset-y-0 left-0 rounded-full bg-[rgb(16_35_31/0.18)]" style={{ width: `${(Math.max(r.before, 0) / top) * 100}%` }} />
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ background: bad ? "var(--color-critical)" : "var(--color-pet)" }}
                    initial={false}
                    animate={{ width: `${(Math.max(r.after, 0) / top) * 100}%` }}
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                  />
                </div>
                <div className="mt-3">
                  <StatusChip status={bad ? "critical" : "good"}>{bad ? `Over-committed by ${num(-r.after)} MT` : "Fits"}</StatusChip>
                </div>
              </div>
            );
          })}
        </div>
        <div className={"mt-4 flex items-start gap-3 rounded-[14px] p-4 " + (worst < 0 ? "bg-[#fdecec] text-critical-ink" : "bg-pet-soft text-ink")}>
          <Icon name={worst < 0 ? "alert" : "check"} size={20} className="mt-0.5 shrink-0" />
          <p>
            {worst < 0 ? (
              <>
                <span className="font-semibold">Do not sign as it stands.</span>{" "}
                <span className="text-ink-2">
                  {customer} would push {grade} into over-commitment. Lower the monthly quantity or move a month later.
                </span>
              </>
            ) : (
              <>
                <span className="font-semibold">Safe to sign.</span>{" "}
                <span className="text-ink-2">
                  {customer}&rsquo;s contract fits the {grade} plan in every month.
                </span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}


/* ------------------------------------------------------------ lift bullet */

/** Share of a contract that should be lifted by now for it to count as on track. Assumed. */
export const PACE_PCT = 60;

/** Lifted against contracted on one bar, with a tick where the customer should be by now. */
export function LiftBullet({
  customer,
  lifted,
  contracted,
  selected,
  dim,
  onPick,
}: {
  customer: string;
  lifted: number;
  contracted: number;
  selected: boolean;
  dim: boolean;
  onPick: () => void;
}) {
  const pct = Math.round((lifted / contracted) * 100);
  const ok = pct >= PACE_PCT;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      className={
        "block w-full rounded-[10px] px-2 py-2 text-left transition-[background-color,opacity] " +
        (selected ? "bg-[var(--color-pet-soft)] " : "hover:bg-paper ") +
        (dim ? "opacity-45" : "")
      }
    >
      <span className="flex flex-wrap items-baseline justify-between gap-x-3 t-small">
        <span className="font-medium text-ink">{customer}</span>
        <span className="text-ink t-num">
          <b>{num(lifted)}</b>
          <span className="text-ink-3"> of {num(contracted)} MT lifted, {pct}%</span>
        </span>
      </span>
      <span className="relative mt-1.5 block h-3 rounded-[4px] bg-paper-2">
        <motion.span
          className="absolute inset-y-0 left-0 rounded-[4px]"
          style={{ background: ok ? "var(--color-pet)" : "var(--color-warn)" }}
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        />
        <span className="absolute -inset-y-1 w-[2px] bg-ink" style={{ left: `${PACE_PCT}%` }} aria-hidden />
      </span>
      <span className={"mt-1 inline-flex items-center gap-1 t-micro font-semibold " + (ok ? "text-[var(--color-good-ink)]" : "text-[var(--color-warn-ink)]")}>
        <Icon name={ok ? "check" : "alert"} size={12} />
        {ok ? "On track" : "Behind schedule"}
        <span className="font-normal text-ink-3">with {num(contracted - lifted)} MT still to deliver</span>
      </span>
    </button>
  );
}
