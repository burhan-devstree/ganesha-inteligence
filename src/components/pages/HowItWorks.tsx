"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DAY } from "@/content/sample";
import { EASE_OUT } from "@/lib/motion";
import { AppFrame, ScreenSection, ToConfirm } from "@/components/page/AppFrame";
import { PageHero } from "@/components/page/PageHero";
import { StepCard, Storyboard, type Step } from "@/components/page/Storyboard";
import { Icon, type IconName } from "@/components/ui/Icon";
import { StatusChip } from "@/components/ui/StatusChip";

/* ------------------------------------------------ follow the data (F3) */

type Stage = 0 | 1 | 2 | 3 | 4 | 5;

/** One record's trip from the ERP to a dashboard figure, drawn as four stations. */
function Pipeline({ stage }: { stage: Stage }) {
  const stations: { icon: IconName; name: string }[] = [
    { icon: "database", name: "Dynamics 365" },
    { icon: "filter", name: "Check" },
    { icon: "layers", name: "Platform" },
    { icon: "chart", name: "Dashboard" },
  ];
  const at = Math.min(stage, 3);
  const bad = stage >= 4;
  return (
    <StepCard>
      <div className="grid grid-cols-4 gap-3">
        {stations.map((s, i) => (
          <div key={s.name} className="text-center">
            <span
              className={
                "mx-auto grid size-14 place-items-center rounded-2xl transition-colors duration-500 " +
                (i <= at && !bad ? "bg-[var(--color-pet)] text-white" : "bg-paper text-ink-3")
              }
            >
              <Icon name={s.icon} size={22} />
            </span>
            <p className="mt-2 t-small font-medium text-ink">{s.name}</p>
          </div>
        ))}
      </div>
      <div className="relative mt-8 h-24">
        <motion.div
          className="absolute top-0 w-[46%] rounded-[14px] border p-3.5 shadow-[0_10px_24px_-18px_rgb(8_26_23/0.6)]"
          animate={{
            left: bad ? "27%" : `${[0, 18, 36, 54][at]}%`,
            borderColor: bad ? "#dc3c3d" : "#c9d9d0",
            backgroundColor: bad ? "#fdeeee" : "#ffffff",
          }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        >
          <p className="t-micro text-ink-3">{bad ? "Production entry, line code missing" : "Production entry, Line 2"}</p>
          <p className="font-semibold text-ink">{bad ? "Set aside for review" : "Grade 1, 1.0 MT, 06:40"}</p>
        </motion.div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line-2 pt-5">
        <div>
          <p className="t-small text-ink-3">Line 2, net production today</p>
          <p className="mt-1 text-[2rem] leading-none font-semibold text-ink t-num">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={stage >= 3 ? "b" : "a"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="inline-block"
              >
                {stage >= 3 ? "55.0" : "54.0"}
              </motion.span>
            </AnimatePresence>{" "}
            <span className="text-[1rem] font-medium text-ink-3">MT</span>
          </p>
        </div>
        <div>
          <p className="t-small text-ink-3">Review list</p>
          <p className="mt-1 text-[2rem] leading-none font-semibold text-ink t-num">{bad ? 1 : 0}</p>
        </div>
      </div>
    </StepCard>
  );
}

const DATA_STEPS: Step[] = [
  {
    title: "Ask for what changed",
    body: "Every few minutes the platform asks Dynamics 365 for anything new or changed since its last visit.",
    visual: <Pipeline stage={0} />,
  },
  {
    title: "Check each record",
    body: "Is the product known? Is the quantity sensible? Is the date valid?",
    visual: <Pipeline stage={1} />,
  },
  {
    title: "Store it in one common format",
    body: "Good records are kept in the platform's own format, the same for every plant.",
    visual: <Pipeline stage={2} />,
  },
  {
    title: "Recalculate the figures",
    body: "The numbers that depend on it are worked out again. Line 2 moves from 54.0 to 55.0 MT.",
    visual: <Pipeline stage={3} />,
  },
  {
    title: "Set bad records aside",
    body: "A record that fails a check is not used. It waits in a review list with the reason, and is corrected in the ERP.",
    visual: <Pipeline stage={4} />,
  },
  {
    title: "Compare everything overnight",
    body: "Once a night, a full comparison with the ERP catches anything missed or cancelled during the day.",
    visual: (
      <StepCard>
        <p className="t-small text-ink-3">Nightly comparison</p>
        <ul className="mt-4 divide-y divide-line-2">
          {[
            ["Records compared", "48,213"],
            ["Missing in the platform", "2, added"],
            ["Cancelled in the ERP", "1, removed"],
            ["Totals agree", "Yes"],
          ].map(([a, b]) => (
            <li key={a} className="flex justify-between py-3">
              <span className="text-ink-2">{a}</span>
              <span className="font-semibold text-ink">{b}</span>
            </li>
          ))}
        </ul>
      </StepCard>
    ),
  },
];

/* ------------------------------------------- what comes in (clause 6) */

const ERP_AREAS: { id: string; what: string; used: { label: string; href: string }[] }[] = [
  { id: "6:1", what: "Products, grades and materials", used: [{ label: "Every dashboard", href: "/dashboards" }] },
  { id: "6:2", what: "Customers", used: [{ label: "Sales", href: "/dashboards/sales" }, { label: "Contracts", href: "/dashboards/contracts" }, { label: "Dispatch", href: "/dashboards/dispatch" }] },
  { id: "6:3", what: "Production records and material consumption", used: [{ label: "Production and yield", href: "/dashboards/production" }] },
  { id: "6:4", what: "Sales orders and contracts", used: [{ label: "Contracts and free stock", href: "/dashboards/contracts" }] },
  { id: "6:5", what: "Stock and lots", used: [{ label: "Inventory", href: "/dashboards/inventory" }] },
  { id: "6:6", what: "Warehouses", used: [{ label: "Inventory", href: "/dashboards/inventory" }] },
  { id: "6:7", what: "Dispatches and shipments", used: [{ label: "Dispatch", href: "/dashboards/dispatch" }] },
  { id: "6:8", what: "Invoices", used: [{ label: "Sales", href: "/dashboards/sales" }, { label: "Dispatch value", href: "/dashboards/dispatch" }] },
  { id: "6:9", what: "Prices", used: [{ label: "Contract and spot pricing", href: "/dashboards/contracts" }] },
  { id: "6:10", what: "Raw material stock", used: [{ label: "Raw material cover", href: "/dashboards/inventory" }] },
  { id: "6:11", what: "Freight and transport", used: [{ label: "Dispatch and logistics", href: "/dashboards/dispatch" }] },
];

const SIGNALS: { id: string; name: string }[] = [
  { id: "7:1", name: "Machine running or stopped" },
  { id: "7:2", name: "Line running or stopped" },
  { id: "7:3", name: "Output counts" },
  { id: "7:4", name: "Run time" },
  { id: "7:5", name: "Stoppages" },
  { id: "7:6", name: "Fault and breakdown signals" },
  { id: "7:7", name: "Sensor readings that are available" },
  { id: "7:8", name: "Downtime events" },
];

/* ------------------------------------------- machines (F4) */

type Machine = { name: string; status: "Running" | "Stopped" | "Fault"; since: string; history: string[] };

const MACHINES: Machine[] = [
  { name: "Line 1 Extruder", status: "Running", since: "06:00", history: ["06:00 started", "Running since"] },
  { name: "Line 2 Extruder", status: "Running", since: "06:00", history: ["06:00 started", "Running since"] },
  { name: "Line 3 Pelletiser", status: "Running", since: "07:42", history: ["06:00 started", "07:31 planned stop, screen change", "07:42 started again"] },
  { name: "Line 4 Crystalliser", status: "Running", since: "06:00", history: ["06:00 started", "Running since"] },
  { name: "Line 5 Extruder", status: "Fault", since: "10:02", history: ["06:00 started", "10:02 fault signal", "10:03 breakdown opened by the platform"] },
];

function MachineStrip() {
  const [open, setOpen] = useState<string>("Line 5 Extruder");
  const m = MACHINES.find((x) => x.name === open)!;
  return (
    <div className="grid gap-5 lg:grid-cols-12" data-covers="7:1 7:2 7:4 7:5 7:6 7:8">
      <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
        {MACHINES.map((x) => {
          const on = x.name === open;
          const fault = x.status === "Fault";
          return (
            <li key={x.name}>
              <button
                type="button"
                onClick={() => setOpen(x.name)}
                aria-pressed={on}
                className={
                  "flex w-full items-center justify-between gap-3 rounded-[16px] border p-4 text-left transition-colors " +
                  (on ? "border-ink bg-paper" : "border-line-2 hover:border-ink-3") +
                  (fault ? " ring-2 ring-[var(--color-critical)]/40" : "")
                }
              >
                <span>
                  <span className="block font-semibold text-ink">{x.name}</span>
                  <span className="t-small text-ink-3">Since {x.since}</span>
                </span>
                <StatusChip status={fault ? "critical" : "good"} icon={fault ? "alert" : "check"}>
                  {x.status}
                </StatusChip>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="rounded-[18px] border border-line-2 p-6 lg:col-span-5">
        <p className="t-small text-ink-3">Today, {m.name}</p>
        <ol className="mt-4 space-y-3">
          {m.history.map((h) => (
            <li key={h} className="flex items-start gap-3 text-ink">
              <Icon name="dot" size={16} className="mt-1 shrink-0 text-ink-3" />
              {h}
            </li>
          ))}
        </ol>
        {m.status === "Fault" ? (
          <Link
            href="/breakdowns"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[var(--color-pet)] px-4 font-semibold text-white no-underline"
          >
            Follow this breakdown
            <Icon name="arrowRight" size={16} />
          </Link>
        ) : null}
      </div>
    </div>
  );
}


/** A small picture for each machine step: a row of labelled boxes joined by arrows. */
function Chain({ items, back }: { items: { icon: IconName; label: string; note?: string; warn?: boolean }[]; back?: string }) {
  return (
    <StepCard>
      <div className="flex flex-wrap items-center gap-3">
        {items.map((it, i) => (
          <div key={it.label} className="flex items-center gap-3">
            <div
              className={
                "rounded-[16px] border p-4 text-center " +
                (it.warn ? "border-[var(--color-critical)] bg-[#fdeeee]" : "border-line-2 bg-paper")
              }
            >
              <Icon name={it.icon} size={22} className={"mx-auto " + (it.warn ? "text-[var(--color-critical-ink)]" : "text-[var(--color-pet)]")} />
              <p className="mt-2 font-semibold text-ink">{it.label}</p>
              {it.note ? <p className="t-small text-ink-3">{it.note}</p> : null}
            </div>
            {i < items.length - 1 ? <Icon name="arrowRight" size={18} className="text-ink-3" /> : null}
          </div>
        ))}
      </div>
      {back ? (
        <p className="mt-5 flex items-center gap-2 rounded-[12px] bg-paper px-4 py-3 t-small text-ink-2">
          <Icon name="x" size={15} /> {back}
        </p>
      ) : null}
    </StepCard>
  );
}

function Timeline() {
  return (
    <StepCard>
      <p className="t-small text-ink-3">Line 3 Pelletiser, today</p>
      <div className="mt-4 flex h-10 overflow-hidden rounded-[10px]">
        <div className="flex-[91] bg-[var(--color-pet)]" />
        <div className="flex-[11] bg-[repeating-linear-gradient(45deg,#c9d9d0_0_6px,#e5eee8_6px_12px)]" />
        <div className="flex-[188] bg-[var(--color-pet)]" />
      </div>
      <div className="mt-2 flex justify-between t-small text-ink-3 t-num">
        <span>06:00</span>
        <span>07:31 stop, 11 min</span>
        <span>10:45</span>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-[12px] bg-paper p-3">
          <dt className="t-small text-ink-3">Run time</dt>
          <dd className="text-[1.4rem] font-semibold text-ink t-num">4 h 34 min</dd>
        </div>
        <div className="rounded-[12px] bg-paper p-3">
          <dt className="t-small text-ink-3">Stopped</dt>
          <dd className="text-[1.4rem] font-semibold text-ink t-num">11 min</dd>
        </div>
      </dl>
    </StepCard>
  );
}

function Calendar() {
  return (
    <StepCard>
      <p className="t-small text-ink-3">Planned maintenance</p>
      <ul className="mt-4 space-y-2">
        {[
          ["Thu 26 Nov, 07:30", "Line 3 Pelletiser, screen change"],
          ["Sat 28 Nov, 14:00", "Line 1 Extruder, heater check"],
          ["Mon 30 Nov, 06:00", "Line 4 Crystalliser, cleaning"],
        ].map(([t, w]) => (
          <li key={t} className="flex items-start gap-3 rounded-[12px] bg-paper p-3">
            <Icon name="calendar" size={17} className="mt-0.5 text-ink-3" />
            <span>
              <span className="block font-semibold text-ink">{w}</span>
              <span className="t-small text-ink-3">{t}. No alarm raised.</span>
            </span>
          </li>
        ))}
      </ul>
    </StepCard>
  );
}

function PhoneReport() {
  return (
    <StepCard>
      <div className="mx-auto w-[min(260px,100%)] rounded-[28px] border-[6px] border-ink bg-card p-4">
        <p className="font-semibold text-ink">Report a breakdown</p>
        <div className="mt-3 space-y-2 t-small">
          <div className="rounded-[10px] border border-line-2 px-3 py-2 text-ink">Line 2 Extruder</div>
          <div className="rounded-[10px] border border-line-2 px-3 py-2 text-ink-2">Motor tripping</div>
          <div className="flex items-center gap-2 rounded-[10px] border border-dashed border-line px-3 py-2 text-ink-3">
            <Icon name="camera" size={15} /> Add a photo
          </div>
        </div>
        <div className="mt-3 rounded-[10px] bg-[var(--color-critical)] py-2.5 text-center t-small font-semibold text-white">
          Report breakdown
        </div>
      </div>
    </StepCard>
  );
}

const MACHINE_STEPS: Step[] = [
  {
    title: "A small gateway reads the machines",
    body: "A gateway computer inside the plant reads running, stopped and fault signals from the machines' controllers.",
    visual: <Chain items={[{ icon: "cpu", label: "Machine controller", note: "PLC or HMI" }, { icon: "signal", label: "Gateway", note: "inside the plant" }]} />,
  },
  {
    title: "Signals travel out, never in",
    body: "The gateway sends signals to the platform over a secure connection. If the network drops, it keeps them and sends them later. Nothing is ever sent back to a machine.",
    covers: ["7:11", "10:5"],
    visual: (
      <Chain
        items={[{ icon: "signal", label: "Gateway" }, { icon: "lock", label: "Secure link" }, { icon: "layers", label: "Platform" }]}
        back="Nothing is sent back to a machine."
      />
    ),
  },
  {
    title: "Start and stop times are recorded",
    body: "The platform keeps when each machine started and stopped, which gives run time and downtime.",
    visual: <Timeline />,
  },
  {
    title: "A lasting fault opens a breakdown",
    body: (
      <>
        If a fault stays on for about a minute and the stop was not planned, the platform opens a
        breakdown by itself. <ToConfirm />
      </>
    ),
    visual: (
      <Chain
        items={[
          { icon: "alert", label: "Fault on", note: "10:02", warn: true },
          { icon: "clock", label: "Still on", note: "about a minute" },
          { icon: "wrench", label: "Breakdown opened", note: "10:03" },
        ]}
      />
    ),
  },
  {
    title: "Planned stops are not breakdowns",
    body: "Scheduled maintenance is entered in a calendar, so it does not raise an alarm.",
    visual: <Calendar />,
  },
  {
    title: "People report the rest",
    body: "Where a machine has no signal, the shift reports the breakdown on a phone. Both routes lead to the same workflow.",
    visual: <PhoneReport />,
  },
];

/* ------------------------------------------ when things go wrong (F14) */

function SystemStatus() {
  return (
    <div className="grid gap-5 xl:grid-cols-12">
      <div className="space-y-3 xl:col-span-4">
        {[
          { name: "Dynamics 365", state: "Healthy", note: `Last update ${DAY.dataAsOf}`, ok: true },
          { name: "Machine gateway", state: "Online", note: "Signals every second", ok: true },
        ].map((c) => (
          <div key={c.name} className="flex items-center justify-between rounded-[16px] border border-line-2 p-5">
            <div>
              <p className="font-semibold text-ink">{c.name}</p>
              <p className="t-small text-ink-3">{c.note}</p>
            </div>
            <StatusChip status="good" icon="check">
              {c.state}
            </StatusChip>
          </div>
        ))}
        <div className="rounded-[16px] border border-dashed border-line p-5">
          <p className="t-small text-ink-3">What a business user sees</p>
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-paper px-3 py-1 t-small text-ink-2">
            <Icon name="clock" size={14} /> Data as of {DAY.dataAsOf}
          </p>
          <p className="mt-3 flex items-start gap-2 rounded-[12px] bg-[#fff6dd] p-3 t-small text-warn-ink">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
            Only when data is late: &ldquo;Sales data has not updated since 08:15.&rdquo;
          </p>
        </div>
      </div>
      <div className="rounded-[16px] border border-line-2 p-5 xl:col-span-4">
        <p className="font-semibold text-ink">Update history</p>
        <table className="mt-3 w-full t-small">
          <thead>
            <tr className="text-left text-ink-3">
              <th className="py-2 font-normal">Time</th>
              <th className="py-2 text-right font-normal">Read</th>
              <th className="py-2 text-right font-normal">Stored</th>
              <th className="py-2 text-right font-normal">Set aside</th>
            </tr>
          </thead>
          <tbody className="t-num">
            {[
              ["10:45", 214, 214, 0],
              ["10:30", 188, 187, 1],
              ["10:15", 203, 203, 0],
              ["10:00", 176, 176, 0],
              ["09:45", 221, 220, 1],
            ].map(([t, r, s, x]) => (
              <tr key={t as string} className="border-t border-line-2 text-ink">
                <td className="py-2.5">{t}</td>
                <td className="py-2.5 text-right">{r}</td>
                <td className="py-2.5 text-right">{s}</td>
                <td className="py-2.5 text-right">{x}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 xl:col-span-4">
        <div className="rounded-[16px] border border-line-2 p-5">
          <p className="font-semibold text-ink">Review list</p>
          <ul className="mt-3 space-y-2 t-small">
            <li className="flex justify-between gap-3 text-ink">
              <span>Production entry PE-10-3318</span>
              <span className="text-ink-3">Unknown line code</span>
            </li>
            <li className="flex justify-between gap-3 text-ink">
              <span>Invoice INV-25-11-0477</span>
              <span className="text-ink-3">Customer not found</span>
            </li>
          </ul>
        </div>
        <div className="rounded-[16px] border border-line-2 p-5">
          <p className="font-semibold text-ink">Data checks</p>
          <p className="mt-3 flex items-start gap-2 t-small text-ink">
            <Icon name="alert" size={16} className="mt-0.5 shrink-0 text-warn-ink" />
            Line 2 yield above 100% on the 12th. Flagged for checking.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------- a day (section 5) */

const DAY_ROWS: { time: string; what: string; href: string }[] = [
  { time: "All day", what: "ERP data refreshes every 15 minutes. Machine signals flow in continuously.", href: "/how-it-works" },
  { time: "10:02", what: "Line 5 Extruder faults. A breakdown opens, departments are alerted, the clocks start.", href: "/breakdowns" },
  { time: "12:30", what: "Production approves the repair. 2 h 28 min of downtime is recorded.", href: "/breakdowns" },
  { time: "Day close", what: "Production, yield, dispatch and stock are finalised into the daily MIS.", href: "/dashboards" },
  { time: "Morning", what: "Management opens the executive dashboard, or reads the MIS email.", href: "/dashboards" },
  { time: "Morning", what: "Sales checks free quantity before promising a customer.", href: "/dashboards/contracts" },
  { time: "Morning", what: "The plant head reviews open breakdowns and late responses.", href: "/breakdowns/control-room" },
  { time: "Night", what: "A full comparison with the ERP catches anything missed. Backups are taken.", href: "/how-it-works" },
];

export function HowItWorks() {
  return (
    <>
      <PageHero
        title="How the data gets in"
        line="Two sources feed the platform: Microsoft Dynamics 365 and the machines on the line. Both are only read. Nothing is written back."
        who="Nobody has to do anything. It runs on its own, and the administrator watches over it."
        when="Every 15 minutes for ERP transactions, once a day for master lists, and continuously for machine signals."
        why="No one prepares reports by hand, and everyone works from the same figures."
      />

      <Storyboard
        title="Follow one record from the ERP to the screen"
        lede="A production entry for Line 2 is posted in Dynamics 365. Watch it travel, or pick a step."
        steps={DATA_STEPS}
      />

      <section data-field="paper-2" className="section-pad">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-h2 max-w-[14ch]">What comes in from Dynamics 365</h2>
            <p className="mt-5 max-w-[40ch] t-lede text-[var(--fg-2)]" data-covers="6:13">
              Dynamics 365 stays your ERP. The platform is a layer on top of it that reads and never
              writes.
            </p>
            <p className="mt-5 max-w-[40ch] text-[var(--fg-2)]" data-covers="6:12">
              How it connects depends on your Dynamics 365 setup: its APIs, data entities, reporting
              and access rights. That is settled in the technical assessment.
            </p>
          </div>
          <ul className="border-t border-[var(--rule)] lg:col-span-8">
            {ERP_AREAS.map((a) => (
              <li
                key={a.id}
                data-covers={a.id}
                className="grid items-center gap-x-6 gap-y-2 border-b border-[var(--rule)] py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
              >
                <span className="flex items-center gap-3 text-[1.1rem] text-[var(--fg)]">
                  <Icon name="database" size={18} className="shrink-0 text-[var(--accent-fill)]" />
                  {a.what}
                </span>
                <span className="flex flex-wrap gap-2">
                  {a.used.map((u) => (
                    <Link
                      key={u.label}
                      href={u.href}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--rule)] bg-card px-3 t-small font-medium text-ink no-underline transition-colors hover:border-ink-3"
                    >
                      {u.label}
                      <Icon name="arrowUpRight" size={14} className="text-ink-3" />
                    </Link>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Storyboard title="Listening to the machines" lede="Where machines can share signals, downtime is counted from the real moment of failure." steps={MACHINE_STEPS} />

      <ScreenSection
        title="The machine status strip"
        lede="Pick a machine to see its day. The Line 5 extruder has just faulted."
        tips={["Select any machine for its run and stop history.", "Follow the Line 5 fault into the breakdown story."]}
      >
        <AppFrame title="Machines, Plant 1" icon="cpu" roleSwitch={false}>
          <MachineStrip />
          <div className="mt-8 grid gap-6 border-t border-line-2 pt-8 lg:grid-cols-2">
            <div data-covers="7:3 7:7">
              <p className="font-semibold text-ink">Signals the platform can use</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {SIGNALS.map((s) => (
                  <li key={s.id} data-covers={s.id} className="flex items-center gap-2.5 rounded-[12px] bg-paper px-3.5 py-2.5 t-small text-ink">
                    <Icon name="signal" size={16} className="shrink-0 text-[var(--color-pet)]" />
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <p data-covers="7:9" className="flex items-start gap-3 text-ink-2">
                <Icon name="filter" size={18} className="mt-1 shrink-0 text-ink-3" />
                In Phase 1, only the signals needed for the PET Chips figures and the breakdown workflow are collected.
              </p>
              <p data-covers="7:10" className="flex items-start gap-3 text-ink-2">
                <Icon name="search" size={18} className="mt-1 shrink-0 text-ink-3" />
                Which signals each machine can share is confirmed after a site visit: HMI and PLC makes,
                protocols, network and data interfaces. Manual reporting always works.
              </p>
              <p data-covers="7:11" className="flex items-start gap-3 text-ink-2">
                <Icon name="shield" size={18} className="mt-1 shrink-0 text-ink-3" />
                Read only. Machine control logic is never changed.
              </p>
            </div>
          </div>
        </AppFrame>
      </ScreenSection>

      <ScreenSection
        title="When something goes wrong"
        lede="If data stops flowing or looks wrong, the platform says so, instead of quietly showing old numbers."
        field="paper"
        tips={["Failed updates retry on their own.", "Bad records wait in a review list.", "If the gateway goes quiet, breakdowns are reported by hand."]}
      >
        <AppFrame title="System status" icon="settings" roleSwitch={false}>
          <SystemStatus />
        </AppFrame>
      </ScreenSection>

      <section data-field="bottle" className="section-pad">
        <div className="wrap">
          <h2 className="t-h2 max-w-[16ch]">A day on the platform</h2>
          <ol className="mt-[clamp(40px,5vw,72px)] border-t border-[var(--rule)]">
            {DAY_ROWS.map((r, i) => (
              <li key={i} className="border-b border-[var(--rule)]">
                <Link href={r.href} className="group grid min-h-20 items-center gap-x-8 gap-y-1 py-5 no-underline sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
                  <span className="font-semibold text-mint t-num">{r.time}</span>
                  <span className="text-[1.12rem] text-[var(--fg)]">{r.what}</span>
                  <Icon name="arrowRight" size={18} className="hidden text-[var(--fg-3)] transition-transform group-hover:translate-x-1 sm:block" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
