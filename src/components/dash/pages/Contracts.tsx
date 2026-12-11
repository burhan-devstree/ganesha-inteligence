"use client";

import { useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import {
  CONTRACTS,
  CONTRACT_TOTAL,
  FG,
  FG_BY_GRADE,
  FREE_BY_GRADE,
  FREE_BY_MONTH,
  PRICE,
  PRICE_CONTRACT,
  PRICE_MONTHS,
  PRICE_SPOT,
  freeFor,
  type GradeName,
} from "@/content/sample";
import { LineChart, Meter, SERIES, num } from "@/components/charts";
import { Money, ToConfirm, useSeesValues } from "@/components/page/AppFrame";
import { StepCard, Storyboard } from "@/components/page/Storyboard";
import { ConsolePage, DataTable, KpiTile, ToolbarGroup, Widget, WidgetGrid, type Column } from "@/components/console/Widget";
import { AlarmList, StackedColumns, Waterfall, type Alarm } from "@/components/console/charts";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { StatusChip } from "@/components/ui/StatusChip";
import { AnimatedNumber } from "./contracts-sales-kit";
import { FilterChip } from "./interactive";
import {
  CONTRACT_INFO,
  Calculator,
  CustomerPanel,
  DUE_SPLIT,
  LiftBullet,
  MONTHS,
  PACE_PCT,
  WhatIf,
  gradeOf,
  type Month,
} from "./contracts-widgets";

/* ------------------------------------------------------------- storyboard */

const STEPS = [
  {
    title: "Contracts come in from the ERP",
    body: "Customer, product, grade, quantity, price and period, for every open contract.",
    covers: ["3.3:1", "3.3:2"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Open contracts, from Dynamics 365</p>
        <ul className="mt-4 divide-y divide-line-2 border-y border-line-2">
          {CONTRACTS.map((c) => (
            <li key={c.customer} className="flex items-center justify-between py-3">
              <span className="text-ink">{c.customer}</span>
              <span className="font-semibold text-ink t-num">{num(c.contracted)} MT</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between font-semibold text-ink">
          <span>Total contracted</span>
          <span className="t-num">{num(CONTRACT_TOTAL.contracted)} MT</span>
        </p>
      </StepCard>
    ),
  },
  {
    title: "Each dispatch is matched to its contract",
    body: "What has left the plant against a contract is its lifted quantity. Contracted minus lifted is what is still outstanding.",
    covers: ["3.3:3", "3.3:4"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Customer A, contract SC-26-0147</p>
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          {[
            ["Contracted", "4,000"],
            ["Lifted", "2,600"],
            ["Outstanding", "1,400"],
          ].map(([a, b]) => (
            <div key={a} className="rounded-[14px] border border-line-2 p-4">
              <p className="t-small text-ink-3">{a}</p>
              <p className="mt-1 text-[1.6rem] font-semibold text-ink">{b}</p>
              <p className="t-micro text-ink-3">MT</p>
            </div>
          ))}
        </div>
        <Meter className="mt-6" value={2600} max={4000} label="65% of the contract lifted" />
        <p className="mt-2 t-small text-ink-2">65% lifted</p>
      </StepCard>
    ),
  },
  {
    title: "Work out what is free today",
    body: "Finished stock, less stock on hold, less what is due to customers this month.",
    covers: ["3.3:8"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Free stock today</p>
        <ul className="mt-5 space-y-3 text-[1.15rem]">
          {[
            ["Finished goods stock", "1,000 MT", ""],
            ["Stock on hold", "50 MT", "−"],
            ["Due to customers this month", "700 MT", "−"],
          ].map(([a, b, s]) => (
            <li key={a} className="flex justify-between border-b border-line-2 pb-3">
              <span className="text-ink-2">{a}</span>
              <span className="text-ink t-num">
                {s} {b}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-baseline justify-between">
          <span className="font-semibold text-ink">Free to sell</span>
          <span className="text-[2.6rem] leading-none font-semibold text-[var(--color-pet)]">250 MT</span>
        </p>
      </StepCard>
    ),
  },
  {
    title: "Look ahead, month by month",
    body: "Free stock carried forward, plus expected production, less contract quantity due. A negative result is a shortfall: an over-commitment warning.",
    covers: ["3.3:7"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Free to sell, before any new sale</p>
        <ul className="mt-5 space-y-3">
          {FREE_BY_MONTH.map((m) => (
            <li key={m.month} className="flex items-center justify-between rounded-[14px] border border-line-2 p-4">
              <span className="text-ink">{m.month}</span>
              <span className="text-[1.3rem] font-semibold text-ink t-num">{num(m.free)} MT</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center gap-2 rounded-[12px] bg-[#fdecec] p-3 text-critical-ink">
          <Icon name="alert" size={18} />
          <span className="font-medium">Grade 2 is over-committed by 30 MT this month</span>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Check before promising",
    body: "A salesperson types a grade, quantity and month. The platform answers available, or short by how much.",
    covers: ["3.3:18"],
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Request: 100 MT of Grade 2, this month</p>
        <ul className="mt-5 space-y-2.5 text-[1.05rem]">
          {[
            ["Grade 2 stock, less 20 MT on hold", "100"],
            ["Expected production, 5 days left", "+ 80"],
            ["Already due to customers", "− 130"],
            ["Free for this sale", "= 50"],
          ].map(([a, b]) => (
            <li key={a} className="flex justify-between border-b border-line-2 pb-2.5">
              <span className="text-ink-2">{a}</span>
              <span className="font-semibold text-ink t-num">{b} MT</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center gap-3 rounded-[14px] bg-[#fdecec] p-4">
          <Icon name="alert" size={22} className="text-critical-ink" />
          <div>
            <p className="font-semibold text-critical-ink">Short by 50 MT</p>
            <p className="t-small text-ink-2">Offer 50 MT now, or the full 100 MT in December.</p>
          </div>
        </div>
      </StepCard>
    ),
  },
  {
    title: "Compare contract and spot prices",
    body: "Contract prices are set against today's spot price. Only people allowed to see prices see them.",
    covers: ["3.3:15", "3.3:17"],
    visual: (
      <StepCard>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[14px] border border-line-2 p-4">
            <p className="t-small text-ink-3">Average contract price</p>
            <p className="mt-1 text-[1.8rem] font-semibold text-ink">₹92.00</p>
          </div>
          <div className="rounded-[14px] border border-line-2 p-4">
            <p className="t-small text-ink-3">Spot price</p>
            <p className="mt-1 text-[1.8rem] font-semibold text-ink">₹95.50</p>
          </div>
        </div>
        <p className="mt-4 text-ink-2">Contracts are 3.7% below spot.</p>
        <div className="mt-4 flex items-center gap-2 rounded-[12px] bg-paper p-3 text-ink-2">
          <Icon name="lock" size={17} />
          <span>A plant head sees the quantities, not the prices.</span>
        </div>
      </StepCard>
    ),
  },
];

/* ------------------------------------------------------------ fixed series */

/** Plant-wide position at each month end, MT. The last point is today. Sample. */
const LIFTED_HIST = [3900, 4700, 5400, 6100, 6800, CONTRACT_TOTAL.lifted];
const CONTRACTED_HIST = [10400, 10400, 11000, 12000, 12000, CONTRACT_TOTAL.contracted];

type Row = (typeof CONTRACTS)[number] & (typeof CONTRACT_INFO)[string] & { grade: GradeName; gap: number; due: [number, number, number] };
const ROWS: Row[] = CONTRACTS.map((c) => ({
  ...c,
  ...CONTRACT_INFO[c.customer],
  grade: gradeOf(c.customer),
  gap: Math.round((PRICE.spot - CONTRACT_INFO[c.customer].price) * 100) / 100,
  due: DUE_SPLIT[c.customer],
}));

/* -------------------------------------------------------------------- page */

export function Contracts() {
  const sees = useSeesValues();
  const [grade, setGrade] = useState<GradeName>("Grade 2");
  const [qty, setQty] = useState(100);
  const [month, setMonth] = useState<Month>(0);
  const [customer, setCustomer] = useState<string | null>(null);
  const [dueMonth, setDueMonth] = useState<number | null>(null);
  const calcRef = useRef<HTMLDivElement>(null);

  const checkFor = (c: string) => {
    setGrade(gradeOf(c));
    setQty(100);
    setMonth(0);
    calcRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const pickCustomer = (c: string | null) => setCustomer((p) => (p === c ? null : c));

  const cur = customer ? CONTRACTS.find((c) => c.customer === customer)! : CONTRACT_TOTAL;
  const share = cur.contracted / CONTRACT_TOTAL.contracted;
  const liftShare = cur.lifted / CONTRACT_TOTAL.lifted;
  const rows = dueMonth === null ? ROWS : ROWS.filter((r) => r.due[dueMonth] > 0);
  const filters = [customer, dueMonth !== null ? `due in ${MONTHS[dueMonth]}` : null].filter(Boolean) as string[];
  const clearAll = () => {
    setCustomer(null);
    setDueMonth(null);
  };
  const who = customer ?? "All customers";

  const alarms: Alarm[] = [
    ...ROWS.filter((r) => r.pct < PACE_PCT).map<Alarm>((r) => ({
      tone: "bad",
      title: `${r.customer} is behind schedule`,
      detail: `${r.pct}% lifted against ${PACE_PCT}% expected by now. ${num(r.outstanding)} MT still to deliver.`,
    })),
    { tone: "bad", title: "Grade 2 is over-committed by 30 MT this month", detail: "Due to customers is more than free Grade 2 stock.", href: "/dashboards/inventory" },
    {
      tone: "warn",
      title: "Contract prices sit below spot",
      detail: (
        <Money>
          Average contract ₹{num(PRICE.contract, 2)} against spot ₹{num(PRICE.spot, 2)} per kg, {num(PRICE.diffPct, 1)}% below.
        </Money>
      ),
    },
    { tone: "warn", title: "Customer C contract ends in December", detail: `${num(900)} MT still to deliver on SC-26-0139.` },
    ...ROWS.filter((r) => r.pct >= PACE_PCT).map<Alarm>((r) => ({ tone: "ok", title: `${r.customer} is on track`, detail: `${r.pct}% lifted.` })),
  ];

  const columns: Column<Row>[] = [
    { key: "no", label: "Contract", sort: (r) => r.no, render: (r) => <span className="font-semibold">{r.no}</span> },
    { key: "customer", label: "Customer", sort: (r) => r.customer },
    { key: "product", label: "Product", sort: (r) => r.product, render: (r) => `${r.product}, ${r.grade}` },
    { key: "period", label: "Period", className: "whitespace-nowrap" },
    { key: "contracted", label: "Contracted", align: "right", sort: (r) => r.contracted, render: (r) => num(r.contracted) },
    { key: "lifted", label: "Lifted", align: "right", sort: (r) => r.lifted, render: (r) => num(r.lifted) },
    { key: "outstanding", label: "Outstanding", align: "right", sort: (r) => r.outstanding, render: (r) => num(r.outstanding) },
    ...(dueMonth !== null
      ? [{ key: "due", label: `Due in ${MONTHS[dueMonth]}`, align: "right" as const, sort: (r: Row) => r.due[dueMonth], render: (r: Row) => <b>{num(r.due[dueMonth])}</b> }]
      : []),
    { key: "pct", label: "Lifted %", align: "right", sort: (r) => r.pct, render: (r) => `${r.pct}%` },
    { key: "price", label: "Price ₹/kg", align: "right", sort: (r) => r.price, render: (r) => <Money>₹{num(r.price, 2)}</Money> },
    { key: "gap", label: "Below spot", align: "right", sort: (r) => r.gap, render: (r) => <Money>₹{num(r.gap, 2)}</Money> },
    {
      key: "status",
      label: "Status",
      sort: (r) => r.pct,
      render: (r) => <StatusChip status={r.pct >= PACE_PCT ? "good" : "warn"}>{r.pct >= PACE_PCT ? "On track" : "Behind"}</StatusChip>,
    },
  ];

  return (
    <ConsolePage
      title="Contracts and free stock"
      line="Before promising a customer, sales can see exactly how much is free to sell. This is the screen that prevents over-selling and late deliveries."
      who="Sales and product managers, management and finance."
      when="Contracts, dispatches or stock change."
      why="Nobody promises stock that is already promised to someone else."
      tips={[
        "Ask for 100 MT of Grade 2 this month, then press Try December.",
        "Click a customer row or bar: the whole screen follows.",
        "Click a month column to see what falls due then.",
        "View as Plant head: prices lock, quantities stay.",
      ]}
      toolbar={
        <>
          <ToolbarGroup label="Month due">
            <Segmented
              label="Month due"
              size="sm"
              value={dueMonth === null ? "all" : String(dueMonth)}
              onChange={(v) => setDueMonth(v === "all" ? null : Number(v))}
              options={[{ value: "all", label: "All" }, ...MONTHS.map((m, i) => ({ value: String(i), label: m }))]}
            />
          </ToolbarGroup>
          <ToolbarGroup label="Customer">
            <select
              value={customer ?? ""}
              onChange={(e) => setCustomer(e.target.value || null)}
              aria-label="Customer"
              className="h-8 rounded-[8px] border border-line bg-card px-2 t-small font-medium text-ink"
            >
              <option value="">All customers</option>
              {CONTRACTS.map((c) => (
                <option key={c.customer}>{c.customer}</option>
              ))}
            </select>
          </ToolbarGroup>
          <FilterChip label={filters.length ? `Showing ${filters.join(", ")}` : "Showing every open contract"} onClear={filters.length ? clearAll : undefined} clearLabel="Clear filters" />
        </>
      }
      after={<Storyboard title="From contract to commitment" lede="How the screen above works it out." steps={STEPS} field="paper" />}
    >
      <WidgetGrid>
        {/* hero: the availability check */}
        <div ref={calcRef} className="scroll-mt-[calc(var(--nav-h)+var(--sub-h,0px)+72px)] md:col-span-2 lg:col-span-12">
          <Widget
            title="Can we sell it?"
            covers="3.3:7 3.3:18"
            info="Free for a sale = stock today, less stock on hold (or the free stock carried in from the month before), plus expected production, less what is already due to customers that month. If the request is more than that, the answer says how much is short and the first month that can take it in full."
          >
            <Calculator grade={grade} setGrade={setGrade} qty={qty} setQty={setQty} month={month} setMonth={setMonth} />
          </Widget>
        </div>

        {/* row 1: contract totals */}
        <div className="grid gap-[clamp(12px,1.2vw,18px)] sm:grid-cols-2 md:col-span-2 lg:col-span-12 lg:grid-cols-4">
          <KpiTile
            label={customer ? `Contracted, ${customer}` : "Contracted"}
            value={<AnimatedNumber value={cur.contracted} />}
            unit="MT"
            spark={CONTRACTED_HIST.map((v) => Math.round(v * share))}
            delta={{ text: customer ? CONTRACT_INFO[customer].period : "Five customers, open contracts", dir: "flat", tone: "neutral" }}
            covers="3.3:1"
          />
          <KpiTile
            label="Lifted"
            value={<AnimatedNumber value={cur.lifted} />}
            unit="MT"
            spark={LIFTED_HIST.map((v) => Math.round(v * liftShare))}
            delta={{ text: `Up ${num(Math.round((LIFTED_HIST[5] - LIFTED_HIST[4]) * liftShare))} MT this month`, dir: "up", tone: "good" }}
            covers="3.3:3"
          />
          <KpiTile
            label="Outstanding"
            value={<AnimatedNumber value={cur.outstanding} />}
            unit="MT"
            spark={CONTRACTED_HIST.map((v, i) => Math.round(v * share - LIFTED_HIST[i] * liftShare))}
            sparkColor={SERIES.grade2}
            delta={{ text: "Still to deliver", dir: "down", tone: "neutral" }}
            covers="3.3:4 3.3:6"
          />
          <KpiTile
            label="Fulfilled"
            value={<AnimatedNumber value={cur.pct} />}
            unit="%"
            status={cur.pct >= PACE_PCT ? { tone: "good", text: "On track" } : { tone: "warn", text: "Behind" }}
            target={{ pct: cur.pct, label: `${num(cur.lifted)} of ${num(cur.contracted)} MT lifted. On track from ${PACE_PCT}%.` }}
            covers="3.3:5"
          />
        </div>

        {/* row 2: position bridge and per-customer bullets */}
        <Widget
          className="lg:col-span-5"
          title={`Contract position, ${who.toLowerCase() === "all customers" ? "all customers" : who}`}
          sub="MT. From contracted, through lifted, to what is still to deliver."
          covers="3.3:1 3.3:3 3.3:4"
          info="Contracted quantity, less what has been dispatched against the contract (lifted), leaves the outstanding quantity still to deliver."
          csv={{ name: "contract-position", headers: ["Step", "MT"], rows: [["Contracted", cur.contracted], ["Lifted", -cur.lifted], ["Outstanding", cur.outstanding]] }}
        >
          <Waterfall
            key={customer ?? "all"}
            caption="Contract position"
            unit=" MT"
            height={330}
            format={(v) => num(v)}
            steps={[
              { label: "Contracted", value: cur.contracted, kind: "total" },
              { label: "Lifted", value: -cur.lifted, kind: "delta" },
              { label: "Outstanding", value: cur.outstanding, kind: "total" },
            ]}
          />
        </Widget>

        <Widget
          className="lg:col-span-7"
          title="Lifted against contracted, by customer"
          sub={`Click a customer to follow it across the screen. The tick marks ${PACE_PCT}%, on track by now.`}
          covers="3.3:2 3.3:3 3.3:5"
          info={`Each bar is a customer's lifted quantity as a share of its contract. A customer that has lifted less than ${PACE_PCT}% by now is behind schedule. The ${PACE_PCT}% line is assumed and set with you.`}
          actions={<ToConfirm>Rule to confirm</ToConfirm>}
          table={
            <DataTable
              caption="Lifted against contracted"
              rowKey={(r) => r.customer}
              columns={[
                { key: "customer", label: "Customer" },
                { key: "contracted", label: "Contracted", align: "right", render: (r) => num(r.contracted) },
                { key: "lifted", label: "Lifted", align: "right", render: (r) => num(r.lifted) },
                { key: "pct", label: "Lifted %", align: "right", render: (r) => `${r.pct}%` },
              ]}
              rows={[...CONTRACTS]}
            />
          }
          csv={{ name: "lifted-by-customer", headers: ["Customer", "Contracted MT", "Lifted MT", "Outstanding MT", "Lifted %"], rows: CONTRACTS.map((c) => [c.customer, c.contracted, c.lifted, c.outstanding, c.pct]) }}
        >
          <div className="space-y-1">
            {CONTRACTS.map((c) => (
              <LiftBullet
                key={c.customer}
                customer={c.customer}
                lifted={c.lifted}
                contracted={c.contracted}
                selected={customer === c.customer}
                dim={!!customer && customer !== c.customer}
                onPick={() => pickCustomer(c.customer)}
              />
            ))}
          </div>
        </Widget>

        {/* row 3: month by month, and the customer */}
        <Widget
          className="md:col-span-2 lg:col-span-7"
          title="Due by month, and what is left free"
          sub="MT. Each column is what there will be that month: promised by grade, and free to sell. Click a month."
          covers="3.3:6 3.3:7 3.3:8"
          info="For each month: free stock carried in plus expected production is what there will be. Contract quantity due is taken out by grade; what is left is free to sell and carries into the next month. Free today is stock less holds less what is due this month."
          table={
            <DataTable
              caption="Free to sell, month by month"
              rowKey={(r) => r.month}
              columns={[
                { key: "month", label: "Month" },
                { key: "opening", label: "Opening", align: "right", render: (r) => num(r.opening) },
                { key: "production", label: "+ Production", align: "right", render: (r) => num(r.production) },
                { key: "due", label: "− Due", align: "right", render: (r) => num(r.due) },
                { key: "free", label: "Free to sell", align: "right", render: (r) => <b>{num(r.free)}</b> },
                { key: "g2", label: "Of which Grade 2", align: "right", render: (r) => num(r.g2) },
              ]}
              rows={FREE_BY_MONTH.map((m, i) => ({ ...m, g2: freeFor("Grade 2", i as Month) }))}
            />
          }
          csv={{
            name: "free-by-month",
            headers: ["Month", "Opening MT", "Production MT", "Due MT", "Free MT", "Grade 1 due MT", "Grade 2 due MT"],
            rows: FREE_BY_MONTH.map((m, i) => [m.month, m.opening, m.production, m.due, m.free, FREE_BY_GRADE["Grade 1"].due[i], FREE_BY_GRADE["Grade 2"].due[i]]),
          }}
        >
          <StackedColumns
            caption="Due by month by grade, and free to sell"
            labels={MONTHS.map((m, i) => (i === 0 ? `${m}, 5 days left` : m))}
            unit=" MT"
            format={(v) => num(v)}
            height={240}
            tickEvery={1}
            selected={dueMonth}
            onSelect={setDueMonth}
            series={[
              { name: "Grade 1 due", color: SERIES.grade1, values: [...FREE_BY_GRADE["Grade 1"].due] },
              { name: "Grade 2 due", color: SERIES.grade2, values: [...FREE_BY_GRADE["Grade 2"].due] },
              { name: "Free to sell", color: "#a9b8b1", values: FREE_BY_MONTH.map((m) => m.free) },
            ]}
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2" data-covers="3.3:8">
            {FG_BY_GRADE.map((g) => {
              const shortG = g.free < 0;
              return (
                <div key={g.grade} className={"rounded-[12px] border p-3 " + (shortG ? "border-critical bg-[#fdecec]" : "border-line-2")}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="t-small font-semibold text-ink">{g.grade}, free today</p>
                    <StatusChip status={shortG ? "critical" : "good"}>{shortG ? "Over-committed" : "Free to sell"}</StatusChip>
                  </div>
                  <p className={"mt-1 text-[1.35rem] font-semibold t-num " + (shortG ? "text-critical-ink" : "text-ink")}>
                    {shortG ? `Short by ${num(-g.free)} MT` : `${num(g.free)} MT`}
                  </p>
                  <p className="t-micro text-ink-2">
                    {num(g.stock)} stock, {num(g.hold)} on hold, {num(g.due)} due this month.
                  </p>
                </div>
              );
            })}
          </div>
          <p className="mt-3 t-small text-ink-2 t-num">
            Plant-wide today: {num(FG.total)} stock − {num(FG.hold)} on hold − {num(FG.committed)} due = <b className="text-ink">{num(FG.free)} MT free</b>.
          </p>
        </Widget>

        <Widget
          className="md:col-span-2 lg:col-span-5"
          title={customer ? `Customer, ${customer}` : "Customer"}
          sub={customer ? "Contract, deliveries, price and today's trucks" : "Pick a customer to open its contract"}
          info="One customer's contract: how much is lifted, what is still due each month, the contract price against spot, and the trucks and invoices of the sample day."
        >
          {customer ? (
            <AnimatePresence mode="wait" initial={false}>
              <CustomerPanel key={customer} customer={customer} onCheck={checkFor} />
            </AnimatePresence>
          ) : (
            <ul className="grid gap-2">
              {CONTRACTS.map((c) => (
                <li key={c.customer}>
                  <button
                    type="button"
                    onClick={() => setCustomer(c.customer)}
                    className="flex min-h-11 w-full flex-wrap items-center justify-between gap-2 rounded-[10px] border border-line-2 px-3 py-2 text-left hover:border-ink-3"
                  >
                    <span className="font-medium text-ink">Open {c.customer}</span>
                    <span className="t-small text-ink-2 t-num">
                      {num(c.outstanding)} MT to deliver
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Widget>

        {/* row 4: what if */}
        <Widget
          className="md:col-span-2 lg:col-span-12"
          title="What if we sign a new contract?"
          sub="Add a contract and see free stock for each month change before anyone signs"
          covers="3.3:7"
          info="The new contract's monthly quantity is taken from free stock in each delivery month, and the reduction carries into later months. Any month that goes below zero would be over-committed."
          actions={<ToConfirm>Rule to confirm</ToConfirm>}
        >
          <WhatIf />
        </Widget>

        {/* row 5: prices and alarms */}
        <Widget
          className="md:col-span-2 lg:col-span-8"
          title="Contract price against spot"
          sub="Average contract price and spot price, last twelve months, ₹ per kg. Hover for any month."
          covers="3.3:13 3.3:14 3.3:15 3.3:16 3.3:17"
          info="The average contract price is weighted by contracted quantity. Spot is the market price on the day. Only roles allowed to see prices see them; the server leaves them out for everyone else."
          actions={<ToConfirm>Spot source to confirm</ToConfirm>}
          table={
            sees ? (
              <DataTable
                caption="Prices by month"
                rowKey={(r) => r.m}
                columns={[
                  { key: "m", label: "Month" },
                  { key: "c", label: "Contract ₹/kg", align: "right", render: (r) => num(r.c, 2) },
                  { key: "s", label: "Spot ₹/kg", align: "right", render: (r) => num(r.s, 2) },
                ]}
                rows={PRICE_MONTHS.map((m, i) => ({ m, c: PRICE_CONTRACT[i], s: PRICE_SPOT[i] }))}
              />
            ) : undefined
          }
          csv={sees ? { name: "contract-spot-price", headers: ["Month", "Contract", "Spot"], rows: PRICE_MONTHS.map((m, i) => [m, PRICE_CONTRACT[i], PRICE_SPOT[i]]) } : undefined}
        >
          {sees ? (
            <>
              <div className="mb-4 grid gap-3 sm:grid-cols-3">
                {[
                  ["Average contract price", `₹${num(PRICE.contract, 2)}`, "per kg"],
                  ["Spot price today", `₹${num(PRICE.spot, 2)}`, "per kg"],
                  ["Difference", `−₹${num(-PRICE.diff, 2)}`, `${num(PRICE.diffPct, 1)}% below spot`],
                ].map(([a, b, u]) => (
                  <div key={a} className="rounded-[12px] bg-paper px-3 py-2.5">
                    <p className="t-micro text-ink-3">{a}</p>
                    <p className="font-[family-name:var(--font-heading)] text-[1.35rem] font-bold text-ink t-num">
                      <Money>{b}</Money> <span className="t-micro font-medium text-ink-3">{u}</span>
                    </p>
                  </div>
                ))}
              </div>
              <LineChart
                ariaLabel="Average contract price and spot price by month"
                unit="₹/kg"
                height={320}
                min={84}
                format={(v) => num(v, 2)}
                labels={PRICE_MONTHS}
                tickEvery={2}
                series={[
                  { name: "Contract", color: "var(--color-pet)", values: PRICE_CONTRACT },
                  { name: "Spot", color: "#257de0", values: PRICE_SPOT, dashed: true },
                ]}
              />
            </>
          ) : (
            <div className="grid min-h-[200px] place-items-center rounded-[14px] border border-dashed border-line p-8 text-center">
              <div>
                <Icon name="lock" size={26} className="mx-auto text-ink-3" />
                <p className="mt-3 font-semibold text-ink">Prices are hidden for this role</p>
                <p className="mt-1 max-w-[42ch] text-ink-2">
                  Contract and spot prices open only to management, finance and authorised sales users. The server leaves them out; hiding is not done on
                  screen alone.
                </p>
              </div>
            </div>
          )}
        </Widget>

        <Widget
          className="md:col-span-2 lg:col-span-4"
          title="Needs attention"
          sub="Contracts behind schedule, over-commitment and price gap"
          info={`A contract is behind schedule when less than ${PACE_PCT}% is lifted by now. Over-commitment comes from the free stock check; the price gap from the average contract price against spot.`}
        >
          <AlarmList items={alarms} />
        </Widget>

        {/* row 6: every contract */}
        <Widget
          className="md:col-span-2 lg:col-span-12"
          title="Open contracts"
          sub={`${rows.length} of ${ROWS.length} contracts. Click a row to follow that customer across the screen.`}
          covers="3.3:2 3.3:3 3.3:4 3.3:5"
          info="Every open contract from the ERP, with what is lifted and outstanding. Search, sort any column, or download. Prices show only for roles allowed to see them."
          csv={{
            name: "open-contracts",
            headers: ["Contract", "Customer", "Product", "Grade", "Period", "Contracted MT", "Lifted MT", "Outstanding MT", "Lifted %", ...(sees ? ["Price per kg", "Below spot per kg"] : [])],
            rows: rows.map((r) => [r.no, r.customer, r.product, r.grade, r.period, r.contracted, r.lifted, r.outstanding, r.pct, ...(sees ? [r.price, r.gap] : [])]),
          }}
        >
          <DataTable
            caption="Open contracts"
            columns={columns}
            rows={rows}
            rowKey={(r) => r.customer}
            search={(r) => `${r.no} ${r.customer} ${r.product} ${r.grade}`}
            onRowClick={(r) => pickCustomer(r.customer)}
            selectedKey={customer}
          />
        </Widget>
      </WidgetGrid>
    </ConsolePage>
  );
}
